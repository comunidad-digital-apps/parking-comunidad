// Resend usage quota guard (GET /usage). No fallback to guessed limits:
// Free may count other projects, CC and inbound email on the same account.
// The Usage endpoint requires a FULL ACCESS key, not a sending-only key.
// No network or provider email is sent when this module denies capacity.
export type QuotaDecision={allowed:boolean;reason:string;retryAt:string};
type Window={used:number;limit:number|null;resets_at:string};
export type UsageSnapshot={object:string;emails:{daily:Window;monthly:Window}};
export type QuotaBudget={
  reserve:(recipientCount:number,priority:'operational'|'historical')=>Promise<QuotaDecision>;
};
function validWindow(value:unknown):value is Window{
  if(!value||typeof value!=='object')return false;
  const w=value as Record<string,unknown>;
  return Number.isSafeInteger(w.used)&&Number(w.used)>=0&&
    (w.limit===null||(Number.isSafeInteger(w.limit)&&Number(w.limit)>0))&&
    typeof w.resets_at==='string'&&Number.isFinite(Date.parse(w.resets_at));
}
function validateUsage(x:unknown,now:number):UsageSnapshot{
  if(!x||typeof x!=='object'||(x as any).object!=='usage')
    throw new Error('RESEND_USAGE_INVALID_RESPONSE');
  const data=x as UsageSnapshot;
  if(!validWindow(data.emails?.daily)||!validWindow(data.emails?.monthly))
    throw new Error('RESEND_USAGE_INVALID_QUOTA');
  // The documented Resend GET /usage contract has no generated_at field.
  // Validate live quota windows instead of requiring a nonexistent timestamp.
  if(Date.parse(data.emails.daily.resets_at)<=now||
      Date.parse(data.emails.monthly.resets_at)<=now)
    throw new Error('RESEND_USAGE_INVALID_RESET');
  return data;
}
export class ResendQuotaBudget implements QuotaBudget {
  private floors=new Map<string,{baseline:number;reserved:number}>();
  constructor(private readonly apiKey:string,
    private readonly reserveHistoricalRecipients=10,
    private readonly fetcher:typeof fetch=fetch,
    private readonly clock:()=>number=()=>Date.now()){}
  async reserve(recipientCount:number,priority:'operational'|'historical'):Promise<QuotaDecision>{
    const retryAt=new Date(this.clock()+15*60*1000).toISOString();
    if(!Number.isSafeInteger(recipientCount)||recipientCount<1||recipientCount>50)
      return {allowed:false,reason:'INVALID_RECIPIENT_COUNT',retryAt};
    if(!/^re_[A-Za-z0-9_-]{8,}$/.test(this.apiKey))
      return {allowed:false,reason:'RESEND_USAGE_KEY_MISSING',retryAt};
    try{
      const response=await this.fetcher('https://api.resend.com/usage',{
        method:'GET',headers:{authorization:'Bearer '+this.apiKey,
          'cache-control':'no-cache'},cache:'no-store',
        signal:AbortSignal.timeout(6000)
      });
      if(!response.ok)return {allowed:false,reason:'RESEND_USAGE_HTTP_'+response.status,retryAt};
      const snapshot=validateUsage(await response.json(),this.clock());
      const windows=[
        ['daily',snapshot.emails.daily],
        ['monthly',snapshot.emails.monthly]
      ] as const;
      for(const [kind,w] of windows){
        const id=kind+':'+w.resets_at;
        let floor=this.floors.get(id);
        if(!floor){floor={baseline:w.used,reserved:0};this.floors.set(id,floor);}
        const current=Math.max(w.used,floor.baseline+floor.reserved);
        const reserve=(priority==='historical'&&kind==='daily')
          ?this.reserveHistoricalRecipients:0;
        if(w.limit!==null&&current+recipientCount+reserve>w.limit){
          return {allowed:false,reason:'RESEND_'+kind.toUpperCase()+'_QUOTA',
            retryAt:w.resets_at};
        }
      }
      // Account for local sends not yet reflected by GET /usage. Be conservative
      // if Resend explicitly rejects a subsequent request.
      for(const [kind,w] of windows){
        const floor=this.floors.get(kind+':'+w.resets_at)!;
        floor.reserved+=recipientCount;
      }
      for(const key of this.floors.keys()){
        if(!windows.some(([kind,w])=>key===kind+':'+w.resets_at))
          this.floors.delete(key);
      }
      return {allowed:true,reason:'QUOTA_OK',retryAt};
    }catch{
      return {allowed:false,reason:'RESEND_USAGE_UNAVAILABLE',retryAt};
    }
  }
}
