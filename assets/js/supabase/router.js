'use strict';

export function createRouter({
    runtime,
    authApi,
    profileApi,
    temporaryPeriodsApi,
    vehiclesApi,
    usersApi,
    auditApi,
    housingApi,
    requestsApi,
    evidenceApi,
    incidentsApi,
    controlApi,
    dashboardApi,
    ownerApi,
    searchApi,
    settingsApi,
    systemApi,
    adminUsersApi,
    adminImportApi,
    adminDataApi,
    referenceData
  }) {
    const {
      sb,
      unwrap,
      invalidate,
      publicAppState,
      appBootstrap
    } = runtime;

    async function edgeFunctionError(
      error,
      fallback
    ) {
      try {
        const context =
          error?.context?.clone
            ? error.context.clone()
            : error?.context;

        const payload =
          await context?.json?.();

        const message =
          String(
            payload?.error ||
            payload?.message ||
            ''
          ).replace(/^Error:\s*/, '');

        if (message) return message;
      } catch (_) {}

      return error?.message || fallback;
    }

    const {
      listTemporaryPeriods,
      saveTemporaryPeriod,
      extendTemporaryPeriod,
      deleteTemporaryPeriod
    } = temporaryPeriodsApi;

    const {
      listVehicles,
      saveVehicle,
      renewQr,
      replaceVehicle,
      assignVehicleSlot,
      releaseVehicleSlot,
      bulkVehiclePreview,
      bulkVehicleAction
    } = vehiclesApi;

    const {
      listUsers,
      formOptions
    } = usersApi;

    const {
      listAudit
    } = auditApi;

    const {
      listHousing,
      saveHousing
    } = housingApi;

    const {
      listRequests,
      createRequest,
      resolveRequest
    } = requestsApi;

    const {
      uploadPhoto
    } = evidenceApi;

    const {
      listIncidents,
      saveIncident,
      previewIncidentFollowup,
      saveIncidentFollowup,
      previewRootIncidentMaintenance,
      applyRootIncidentMaintenance,
      assignUnregisteredIncidentDwelling
    } = incidentsApi;

    const {
      parkingControl
    } = controlApi;

    const {
      dashboard
    } = dashboardApi;

    const {
      ownerBundle
    } = ownerApi;

    const {
      globalSearch
    } = searchApi;

    const {
      closeIncident,
      housingDetail,
      vehicleHistory
    } = referenceData;

    async function action(
      name,
      payload = {}
    ) {
      if (
        name !== 'bootstrap' &&
        !name.startsWith('system')
      ) {
        const publicState =
          await publicAppState();

        if (
          publicState
            ?.maintenance
            ?.enabled
        ) {
          const boot =
            await appBootstrap();

          if (!boot.user.IsRoot) {
            throw new Error(
              publicState
                .maintenance
                .message ||
              'Sistema temporalmente en mantenimiento.'
            );
          }
        }
      }

      switch (name) {
        case 'bootstrap':
          return appBootstrap();

        case 'dashboard':
          return dashboard();

        case 'listUsers':
          return listUsers();

        case 'listHousing':
          return listHousing();

        case 'listVehicles':
          return listVehicles();

        case 'formOptions':
          return formOptions();

        case 'listRequests':
          return listRequests();

        case 'listIncidents':
        case 'listIncidentsPayload':
          return {
            rows:
              await listIncidents(),
            complianceRules:
              await settingsApi.getComplianceRules()
          };

        case 'listAudit':
          return listAudit();

        case 'ownerBundle':
          return ownerBundle();

        case 'scanQr':
          return parkingControl(
            'QR',
            payload.token
          );

        case 'searchPlate':
          return parkingControl(
            'MATRICULA',
            payload.plate
          );

        case 'uploadPhoto':
          return uploadPhoto(
            payload
          );

        case 'saveIncident':
          return saveIncident(
            payload
          );

        case 'saveIncidentFollowup':
          return saveIncidentFollowup(
            payload
          );

        case 'previewIncidentFollowup':
          return previewIncidentFollowup(
            payload
          );

        case 'rootIncidentMaintenancePreview': {
          const boot = await appBootstrap();
          if (boot?.user?.IsRoot !== true && !boot?.roles?.includes('ADMIN')) throw new Error('ADMIN o ROOT requerido.');
          return previewRootIncidentMaintenance(payload);
        }

        case 'rootIncidentMaintenanceApply': {
          const boot = await appBootstrap();
          if (boot?.user?.IsRoot !== true && !boot?.roles?.includes('ADMIN')) throw new Error('ADMIN o ROOT requerido.');
          return applyRootIncidentMaintenance(payload);
        }

        case 'assignUnregisteredIncidentDwelling': {
          const boot = await appBootstrap();
          if (boot?.user?.CanConfigure !== true) throw new Error('ADMIN o ROOT requerido.');
          return assignUnregisteredIncidentDwelling(payload);
        }

        case 'closeIncident':
          return closeIncident(
            payload
          );

        case 'saveVehicle':
          return saveVehicle(
            payload
          );

        case 'saveHousing':
          return saveHousing(
            payload
          );

        case 'listTemporaryPeriods':
          return listTemporaryPeriods(
            payload
          );

        case 'saveTemporaryPeriod':
          return saveTemporaryPeriod(
            payload
          );

        case 'extendTemporaryPeriod':
          return extendTemporaryPeriod(
            payload
          );

        case 'deleteTemporaryPeriod':
          return deleteTemporaryPeriod(
            payload
          );

        case 'assignVehicleSlot':
          return assignVehicleSlot(
            payload
          );

        case 'releaseVehicleSlot':
          return releaseVehicleSlot(
            payload
          );

        case 'bulkVehiclePreview':
          return bulkVehiclePreview(
            payload
          );

        case 'bulkVehicleAction':
          return bulkVehicleAction(
            payload
          );

        case 'renewQr':
          return renewQr(
            payload
          );

        case 'replaceVehicle':
          return replaceVehicle(
            payload
          );

        case 'createRequest':
          return createRequest(
            payload
          );

        case 'resolveRequest':
          return resolveRequest(
            payload
          );

        case 'getSettings':
          return settingsApi
            .getSettings();

        case 'getComplianceRules':
          return settingsApi
            .getComplianceRules();

        case 'saveComplianceRules':
          return settingsApi
            .saveComplianceRules(payload);

        case 'saveSettings':
          return settingsApi
            .saveSettings(
              payload
            );

        case 'ownerImportTemplate':
          return adminImportApi
            .ownerImportTemplate();

        case 'previewOwnerImport':
          return adminImportApi
            .previewOwnerImport(
              payload
            );

        case 'applyOwnerImport':
          return adminImportApi
            .applyOwnerImport(
              payload
            );

        case 'consistencyReport':
          return settingsApi
            .consistencyReport();

        case 'consistencyFix':
          return settingsApi
            .consistencyFix(
              payload
            );

        case 'uploadLogo':
          return settingsApi
            .uploadLogo(
              payload
            );

        case 'globalSearch':
          return globalSearch(
            payload
          );

        // Read-only Resend metadata check: never invoke the worker or send lane.
        case 'adminMailPreflight': {
          const boot=await appBootstrap();
          if(boot.user.IsRoot!==true)
            throw new Error('ROOT requerido para revisar plantillas de correo.');
          const community=await sb.from('communities').select('id')
            .eq('slug','parking-comunidad').limit(1);
          if(community.error||!community.data?.length)
            throw new Error('No se encontró la comunidad.');
          const response=await sb.functions.invoke('parking-notifications',{
            body:{action:'operational-preflight',community_id:community.data[0].id}
          });
          if(response.error)throw new Error(await edgeFunctionError(response.error,'No se pudo consultar Resend.'));
          if(response.data?.error)throw new Error(response.data.error);
          if(response.data?.readOnly!==true||response.data?.preflightSendsNoMail!==true)
            throw new Error('No se pudo verificar que la comprobación sea solo lectura.');
          return response.data;
        }

        // parking_official_pdf_single_button_v1: issue a short-lived signed URL via server-side authorization.
        case 'adminMailTest': {
          const boot=await appBootstrap();
          if(boot.user.IsRoot!==true)
            throw new Error('ROOT requerido para pruebas de correo.');
          const community=await sb.from('communities').select('id')
            .eq('slug','parking-comunidad').limit(1);
          if(community.error||!community.data?.length)
            throw new Error('No se encontró la comunidad.');
          if(!['list','preview','preview-synthetic','send'].includes(payload.command))
            throw new Error('Comando de prueba no autorizado.');
          if(payload.command==='send'&&
            !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
              .test(String(payload.dispatchId||'')))
            throw new Error('Solo se puede probar un evento real verificado.');
          const response=await sb.functions.invoke('parking-notifications',{
            body:{
              action:'admin-email-test',
              community_id:community.data[0].id,
              command:payload.command,
              ...(payload.command==='preview-synthetic'?{
                scenario:(()=>{
                  const allowed=['created','approved','rejected',
                    'incident-created','incident-closed'];
                  if(!allowed.includes(payload.scenario))
                    throw new Error('Escenario sintético no permitido.');
                  return payload.scenario;
                })()
              }:{}),
              ...(['preview','send'].includes(payload.command)&&payload.dispatchId
                ?{dispatch_id:payload.dispatchId}:{}),
              ...(payload.command==='send'?{
                reviewed_fingerprint:payload.reviewedFingerprint,
                confirmed_recipient:payload.confirmedRecipient,
                confirmation:payload.confirmation
              }:{})
            }
          });
          if(response.error)throw new Error(await edgeFunctionError(response.error,'No se pudo consultar la prueba de correo.'));
          if(response.data?.error)throw new Error(response.data.error);
          return response.data;
        }

        case 'downloadIncidentPdf': {
          const boot=await appBootstrap();
          if(!boot.user.IsRoot&&!boot.roles.some(role=>['ADMIN','PROPIETARIO'].includes(role)))throw new Error('No autorizado para descargar el PDF oficial.');
          const response=await sb.functions.invoke('parking-notifications',{
            body:{action:'download-official-pdf',incident_id:payload.id}
          });
          if(response.error)throw new Error(await edgeFunctionError(response.error,'No se pudo consultar el PDF oficial.'));
          if(response.data?.error)throw new Error(response.data.error);
          if(response.data?.missing)return response.data;
          if(!response.data?.url)throw new Error('El PDF oficial no está disponible.');
          // parking_official_pdf_browser_origin_v2: Supabase Storage can sign using Docker's internal 'kong' host.
          // Keep the signed path and token unchanged; use only the public API origin configured for this client.
          const publicBase=new URL(sb.supabaseUrl);
          const signed=new URL(response.data.url,publicBase);
          if(!signed.pathname.startsWith('/storage/v1/object/sign/')){
            throw new Error('Ruta del PDF oficial no autorizada.');
          }
          signed.protocol=publicBase.protocol;
          signed.host=publicBase.host;
          return {...response.data,url:signed.href};
        }

        case 'prepareOfficialPdf': {
          const boot=await appBootstrap();
          if(!boot.user.IsRoot&&!boot.roles.includes('ADMIN'))
            throw new Error('ADMIN requerido.');
          const response=await sb.functions.invoke('parking-notifications',{
            body:{action:'prepare-official-pdf',incident_id:payload.id}
          });
          if(response.error)
            throw new Error(await edgeFunctionError(response.error,'No se pudo preparar el PDF oficial.'));
          if(response.data?.error)throw new Error(response.data.error);
          if(response.data?.ok!==true)
            throw new Error('El PDF oficial todavía no está disponible.');
          return response.data;
        }

        case 'inspectHistoricalPdfCorrection': {
          const boot=await appBootstrap();
          if(!boot.user.IsRoot&&!boot.roles.includes('ADMIN'))
            throw new Error('ADMIN requerido.');
          const response=await sb.functions.invoke('parking-notifications',{
            body:{action:'historical-pdf-correction-preflight',incident_id:payload.id}
          });
          if(response.error)throw new Error(await edgeFunctionError(response.error,
            'No se pudo verificar la rectificación del PDF histórico.'));
          if(response.data?.error)throw new Error(response.data.error);
          return response.data;
        }

        case 'uploadHistoricalPdfCorrection': {
          const boot=await appBootstrap();
          if(!boot.user.IsRoot&&!boot.roles.includes('ADMIN'))
            throw new Error('ADMIN requerido.');
          const response=await sb.functions.invoke('parking-notifications',{
            body:{
              action:'historical-pdf-correction-issue',incident_id:payload.id,
              source_sha256:payload.sourceHash,
              original_pdf_sha256:payload.originalPdfHash,
              pdf_base64:payload.pdfBase64,confirmation:payload.confirmation
            }
          });
          if(response.error)throw new Error(await edgeFunctionError(response.error,
            'No se pudo emitir el PDF histórico corregido.'));
          if(response.data?.error)throw new Error(response.data.error);
          if(response.data?.ok!==true||
             response.data?.document_kind!=='HISTORICAL_REISSUE_CORRECTED_V2')
            throw new Error('No se confirmó la rectificación documental.');
          return response.data;
        }

        case 'downloadHistoricalPdfOriginal': {
          const boot=await appBootstrap();
          if(!boot.user.IsRoot&&!boot.roles.includes('ADMIN'))
            throw new Error('ADMIN requerido.');
          const response=await sb.functions.invoke('parking-notifications',{
            body:{action:'download-original-historical-pdf',incident_id:payload.id}
          });
          if(response.error)throw new Error(await edgeFunctionError(response.error,
            'No se pudo recuperar el PDF histórico original.'));
          if(response.data?.error)throw new Error(response.data.error);
          if(!response.data?.url||
             response.data?.document_kind!=='HISTORICAL_REISSUE_ARCHIVED_V1')
            throw new Error('No se confirmó la descarga de la primera emisión.');
          return response.data;
        }

        case 'inspectHistoricalPdf': {
          const boot=await appBootstrap();
          if(!boot.user.IsRoot&&!boot.roles.includes('ADMIN'))
            throw new Error('ADMIN requerido.');
          const response=await sb.functions.invoke('parking-notifications',{
            body:{action:'historical-pdf-preflight',incident_id:payload.id}
          });
          if(response.error)throw new Error(await edgeFunctionError(response.error,
            'No se pudo revisar el expediente histórico.'));
          if(response.data?.error)throw new Error(response.data.error);
          return response.data;
        }

        case 'uploadHistoricalPdf': {
          const boot=await appBootstrap();
          if(!boot.user.IsRoot&&!boot.roles.includes('ADMIN'))
            throw new Error('ADMIN requerido.');
          const response=await sb.functions.invoke('parking-notifications',{
            body:{
              action:'historical-pdf-issue',incident_id:payload.id,
              source_sha256:payload.sourceHash,pdf_base64:payload.pdfBase64,
              confirmation:payload.confirmation
            }
          });
          if(response.error)throw new Error(await edgeFunctionError(response.error,
            'No se pudo emitir el informe histórico.'));
          if(response.data?.error)throw new Error(response.data.error);
          if(response.data?.ok!==true||response.data?.document_kind!=='HISTORICAL_REISSUE')
            throw new Error('No se confirmó la emisión histórica.');
          return response.data;
        }

        case 'uploadIncidentPdf': {
          const boot=await appBootstrap();
          if(!boot.user.IsRoot&&!boot.roles.includes('ADMIN'))throw new Error('ADMIN requerido.');
          const response=await sb.functions.invoke('parking-notifications',{
            body:{action:'upload-pdf',incident_id:payload.id,audience:payload.audience,pdf_base64:payload.pdfBase64}
          });
          if(response.error)throw new Error(await edgeFunctionError(response.error,'No se pudo preparar el PDF oficial.'));
          if(response.data?.error)throw new Error(response.data.error);
          return response.data;
        }

        case 'downloadCurrentWeeklyReport': {
          const boot=await appBootstrap();
          if(!boot.user.IsRoot&&!boot.roles.includes('ADMIN'))throw new Error('ADMIN requerido.');
          const response=await sb.functions.invoke('parking-notifications',{
            body:{action:'download-current-weekly-report',community_id:boot.communityId}
          });
          if(response.error)throw new Error(await edgeFunctionError(response.error,'No se pudo generar el Excel vigente.'));
          if(!(response.data instanceof Blob)||!response.data.size)
            throw new Error('El servidor no devolvió un Excel válido.');
          return {blob:response.data};
        }

        case 'weeklyManualReport': {
          const boot=await appBootstrap();
          if(!boot.user.IsRoot&&!boot.roles.includes('ADMIN'))throw new Error('ADMIN requerido.');
          const response=await sb.functions.invoke('parking-notifications',{
            body:{action:'weekly-manual',community_id:boot.communityId}
          });
          if(response.error)throw response.error;
          if(response.data?.error)throw new Error(response.data.error);
          return response.data;
        }

        case 'regenerateWeeklyReport':
        case 'listWeeklyReportVersions':
        case 'restoreWeeklyReport': {
          const boot=await appBootstrap();
          if(!boot.user.IsRoot&&!boot.roles.includes('ADMIN'))throw new Error('ADMIN requerido.');
          const action={regenerateWeeklyReport:'regenerate-weekly-report',
            listWeeklyReportVersions:'list-weekly-report-versions',restoreWeeklyReport:'restore-weekly-report'}[name];
          const response=await sb.functions.invoke('parking-notifications',{
            body:{action,community_id:boot.communityId,period_start:payload.period_start,
              period_end:payload.period_end,version_id:payload.version_id}
          });
          if(response.error)throw new Error(await edgeFunctionError(response.error,'No se pudo operar sobre el Excel.'));
          if(response.data?.error)throw new Error(response.data.error);
          return response.data;
        }

        case 'downloadWeeklyReport': {
          const boot=await appBootstrap();
          if(!boot.user.IsRoot&&!boot.roles.includes('ADMIN'))throw new Error('ADMIN requerido.');
          const response=await sb.functions.invoke('parking-notifications',{
            body:{action:'download-weekly-report',community_id:boot.communityId,period_start:payload.period_start,period_end:payload.period_end}
          });
          if(response.error)throw response.error;
          if(response.data?.error)throw new Error(response.data.error);
          if(!response.data?.url)throw new Error('No se pudo obtener el informe.');
          // Keep the signed path and token unchanged; use only the public API origin configured for this client.
          const publicBase=new URL(sb.supabaseUrl);
          const signed=new URL(response.data.url,publicBase);
          if(!signed.pathname.startsWith('/storage/v1/object/sign/')){
            throw new Error('Ruta del informe semanal no autorizada.');
          }
          signed.protocol=publicBase.protocol;
          signed.host=publicBase.host;
          return {...response.data,url:signed.href};
        }

        case 'listWeeklyReports': {
          const boot=await appBootstrap();
          if(!boot.user.IsRoot&&!boot.roles.includes('ADMIN'))throw new Error('ADMIN requerido.');
          const response=await sb.functions.invoke('parking-notifications',{
            body:{action:'list-weekly-reports',community_id:boot.communityId}
          });
          if(response.error)throw response.error;
          if(response.data?.error)throw new Error(response.data.error);
          return {reports: response.data.reports || []};
        }

        case 'housingDetail': {
          const [detail, complianceRules] = await Promise.all([
            housingDetail(payload),
            settingsApi.getComplianceRules()
          ]);
          return { ...detail, complianceRules };
        }

        case 'vehicleHistory':
          return vehicleHistory(
            payload
          );

        case 'saveUser':
          return adminUsersApi
            .saveUser(
              payload
            );

        case 'adminGenerateTemporaryPassword':
          return adminUsersApi
            .adminGenerateTemporaryPassword(
              payload
            );

        case 'adminSendPasswordReset':
          return adminUsersApi
            .adminSendPasswordReset(
              payload
            );

        case 'closeUserSessions':
          return adminUsersApi
            .closeUserSessions(
              payload
            );

        case 'updateProfile':
          return profileApi
            .updateProfile(
              payload
            );

        case 'changePassword':
          return profileApi
            .changePassword(
              payload
            );

        case 'systemStatus':
          return systemApi
            .systemStatus(
              payload
            );

        case 'systemSetMaintenance':
          return systemApi
            .systemSetMaintenance(
              payload
            );

        case 'systemLegacyBridgeStatus':
          return systemApi
            .systemLegacyBridgeStatus(
              payload
            );

        case 'systemLegacyBridgeAction':
          return systemApi
            .systemLegacyBridgeAction(
              payload
            );

        case 'systemLegacyBridgeCommandStatus':
          return systemApi
            .systemLegacyBridgeCommandStatus(
              payload
            );

        case 'systemBackupStatus':
          return systemApi
            .systemBackupStatus(
              payload
            );

        case 'systemBackupRunNow':
          return systemApi
            .systemBackupRunNow(
              payload
            );

        case 'systemRoundTripPing':
          return systemApi
            .systemRoundTripPing(
              payload
            );

        case 'systemDiagnostics':
          return systemApi
            .systemDiagnostics(
              payload
            );

        case 'systemPerformanceHistory':
          return systemApi
            .systemPerformanceHistory(
              payload
            );

        case 'systemRecordClientPerformance':
          return systemApi
            .systemRecordClientPerformance(
              payload
            );

        case 'systemSheetsRealBenchmark':
          return systemApi
            .systemSheetsRealBenchmark(
              payload
            );

        case 'managerData':
          return adminDataApi
            .managerData(
              payload
            );

        default:
          throw new Error(
            `Acción Supabase no soportada: "${name}".`
          );
      }
    }

    async function finalSupabaseServer(
      fn,
      ...args
    ) {
      if (
        fn ===
        'loginWithPassword'
      ) {
        return authApi.login(
          args[0],
          args[1]
        );
      }

      if (
        fn ===
        'requestPasswordReset'
      ) {
        return authApi
          .requestPasswordReset(
            args[0]
          );
      }

      if (
        fn ===
        'completePasswordReset'
      ) {
        return authApi
          .completePasswordReset(
            args[0]
          );
      }

      if (fn === 'logout') {
        return authApi.logout();
      }

      if (
        fn ===
        'getPublicParkingSettings'
      ) {
        try {
          return (
            unwrap(
              await sb.rpc(
                'parking_public_settings'
              )
            ) ||
            window
              .INITIAL_PUBLIC_SETTINGS ||
            {}
          );
        } catch (_) {
          return (
            window
              .INITIAL_PUBLIC_SETTINGS ||
            {}
          );
        }
      }

      if (
        fn ===
        'getPublicAppState'
      ) {
        return publicAppState(
          true
        );
      }

      if (fn === 'api') {
        return action(
          args[1],
          args[2] || {}
        );
      }

      throw new Error(
        `Operación de backend no soportada: "${fn}".`
      );
    }

    return {
      action,
      server:
        finalSupabaseServer
    };
  }
