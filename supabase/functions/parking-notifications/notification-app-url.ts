// Server-side canonical URL contract: caller supplies PARKING_APP_URL, never browser input.
export function canonicalNotificationAppUrl(value:string):string{
  let u:URL;
  try{u=new URL(value);}catch{throw new Error('Invalid production app URL');}
  if(u.protocol!=='https:'||!u.hostname.includes('.')||u.port||
    u.username||u.password||u.search||u.hash||
    !['/parking-comunidad','/parking-comunidad/','/parking-comunidad/index.html'].includes(u.pathname))
    throw new Error('Notification URL must be a valid configured production app');
  if(u.pathname==='/parking-comunidad')u.pathname='/parking-comunidad/';
  return u.toString();
}
export function safeNotificationLink(value:string|undefined,appUrl:string):string|null{
  if(!value)return null;
  try{
    const home=new URL(canonicalNotificationAppUrl(appUrl));
    const u=new URL(value);
    if(u.origin!==home.origin||u.username||u.password||u.hash||
       !['/parking-comunidad/','/parking-comunidad/index.html'].includes(u.pathname))return null;
    const keys=[...u.searchParams.keys()];
    if(keys.some(k=>!['openIncident','openRequest','viewPdf'].includes(k))||
       new Set(keys).size!==keys.length)return null;
    if(u.searchParams.has('openIncident')&&u.searchParams.has('openRequest'))return null;
    if(['openIncident','openRequest'].some(k=>u.searchParams.has(k)&&!u.searchParams.get(k)))return null;
    if(u.searchParams.has('viewPdf')&&
       (u.searchParams.get('viewPdf')!=='1'||!u.searchParams.has('openIncident')))return null;
    return u.toString();
  }catch{return null;}
}
