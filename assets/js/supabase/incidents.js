(() => {
  'use strict';

  window.ParkingSupabaseIncidents = ({
    sb,
    unwrap,
    invalidate,
    asDate,
    normalizePlate,
    joinedReferenceData,
    evidenceUrl,
    evidenceUrls,
    registerEvidence,
    appBootstrap
  }) => {
    if (
      !sb ||
      !unwrap ||
      !invalidate ||
      !asDate ||
      !normalizePlate ||
      !joinedReferenceData ||
      !evidenceUrl ||
      !evidenceUrls ||
      !registerEvidence ||
      !appBootstrap
    ) {
      throw new Error('ParkingSupabaseIncidents: faltan dependencias.');
    }

    const INCIDENT_TYPES = [
      'Matrícula no registrada',
      'Acceso no autorizado',
      'QR no presentado',
      'QR no disponible',
      'QR no corresponde con matrícula',
      'Uso indebido',
      'Vehículo inmovilizado / posible abandono',
      'Estacionamiento o ubicación indebida',
      'Fuga / pérdida de líquidos',
      'Otro'
    ];

    const madridDay = () => new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Europe/Madrid',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(new Date());

    const incidentDerivedFromStatus = (status, source, vehicle) => {
      const map = {
        'MATRICULA NO REGISTRADA': {
          type: 'Matrícula no registrada',
          situation: 'Matrícula no registrada',
          cause: ''
        },
        'VEHICULO DESASIGNADO': {
          type: 'Acceso no autorizado',
          situation: 'Vehículo desasignado',
          cause: 'Vehículo desasignado'
        },
        'VEHICULO INACTIVO': {
          type: 'Acceso no autorizado',
          situation: 'Vehículo desasignado',
          cause: 'Vehículo desasignado'
        },
        'VEHICULO SUSPENDIDO': {
          type: 'Acceso no autorizado',
          situation: 'Vehículo suspendido',
          cause: 'Vehículo suspendido'
        },
        'VEHICULO DE BAJA': {
          type: 'Acceso no autorizado',
          situation: 'Vehículo de baja',
          cause: 'Vehículo de baja'
        },
        'QR REVOCADO': {
          type: 'Acceso no autorizado',
          situation: 'QR revocado',
          cause: 'QR revocado'
        },
        'MATRICULA TEMPORAL NO VIGENTE': {
          type: 'Acceso no autorizado',
          situation: 'Matrícula no vigente',
          cause: 'Matrícula temporal no vigente'
        },
        'MATRICULA HABITUAL NO VIGENTE': {
          type: 'Acceso no autorizado',
          situation: 'Matrícula no vigente',
          cause: 'Matrícula habitual no vigente'
        },
        'NO AUTORIZADO': {
          type: 'Acceso no autorizado',
          situation: 'Otra condición de autorización',
          cause: 'No autorizado'
        }
      };

      if (map[String(status || '')]) {
        return map[String(status || '')];
      }

      if (
        String(status || '') === 'AUTORIZADO' &&
        String(source || '') === 'MATRICULA' &&
        vehicle &&
        vehicle.type !== 'Moto' &&
        vehicle.qr_state === 'Activo'
      ) {
        return {
          type: 'QR no disponible',
          situation: 'QR activo no presentado',
          cause: 'Identificación realizada por matrícula'
        };
      }

      return null;
    };

  function evidenceList(primary, extra = []) {
    return [...new Set([primary, ...(extra || [])].filter(Boolean))];
  }

  function mapFollowup(row, refs = null, photoUrl = '', photos = []) {
    const allPhotos = evidenceList(photoUrl, photos);
    const creator = refs?.profiles?.get(row.created_by) || {};
    return {
      ID_Seguimiento: row.id,
      ID_Incidencia: row.incident_id,
      ID_EventoSeguimiento: row.followup_event_id || '',
      NumeroIntento: row.attempt_number,
      FechaHora: row.occurred_at,
      CreadaEn: row.created_at,
      Usuario: creator.email || '',
      NombreUsuario: creator.name || creator.email || '',
      MatriculaObservada: row.observed_plate || '',
      MatriculaAutorizada: row.authorized_plate || '',
      Situacion: row.situation || '',
      Observacion: row.observation || '',
      Foto: allPhotos[0] || '',
      Fotos: allPhotos
    };
  }

  function incidentAllowedActionsClient(row, refs) {
    const actions = ['Sin actuación', 'Aviso al propietario'];
    const add = (value) => { if (!actions.includes(value)) actions.push(value); };
    const vehicle = refs.vehicleById.get(row.vehicle_id) || null;
    const state = vehicle?.Estado || row.origin_vehicle_state || '';
    const type = row.type || '';
    const situation = row.situation || '';
    const moto = (vehicle?.Tipo || row.origin_vehicle_type) === 'Moto';
    if (type === 'Uso indebido') {
      if (situation === 'Cesión de QR') {
        if (vehicle && state === 'Activo') {
          if (!moto && vehicle.QR_Estado !== 'Revocado') add('Revocar QR');
          add('Suspender vehículo');
        } else if (vehicle && state === 'Suspendido') add('Mantener suspensión');
        add('Otra');
      } else if (situation === 'Uso de QR ajeno') {
        if (vehicle && state === 'Activo') add('Suspender vehículo');
        else if (vehicle && state === 'Suspendido') add('Mantener suspensión');
        add('Otra');
      } else {
        if (vehicle && state === 'Activo') add('Suspender vehículo');
        else if (vehicle && state === 'Suspendido') add('Mantener suspensión');
        add('Otra');
      }
    } else if (type === 'QR no corresponde con matrícula') {
      let qrVehicle = row.related_vehicle_id ? refs.vehicleById.get(row.related_vehicle_id) : null;
      if (!qrVehicle) {
        const relatedPlate = normalizePlate(row.authorized_plate || row.related_plate);
        qrVehicle = refs.vehicles.find((v) => normalizePlate(v.MatriculaHabitual) === relatedPlate || normalizePlate(v.MatriculaTemporal) === relatedPlate) || null;
      }
      if (qrVehicle && qrVehicle.Tipo !== 'Moto' && qrVehicle.Estado === 'Activo' && qrVehicle.QR_Estado !== 'Revocado') add('Revocar QR');
      if (vehicle && state === 'Activo') add('Suspender vehículo');
      else if (vehicle && state === 'Suspendido') add('Mantener suspensión');
      add('Otra');
    } else if (type === 'Acceso no autorizado') {
      // F10: "Renovar QR" NO está permitido desde resolución
      if (vehicle && state === 'Suspendido') add('Mantener suspensión');
      add('Datos corregidos'); add('Otra');
    } else if (type === 'QR no presentado') {
      // F06.2: a later CONTROL QR scan alone does not establish OWNER regularization.
      add('Otra');
    } else if (type === 'Matrícula no registrada') {
      // F06.2: late dwelling attribution or an active vehicle is insufficient proof.
      // Regularización stays hidden until owner-authored evidence is implemented.
      add('Datos corregidos');
      add('Otra');
    } else {
      add('Datos corregidos'); add('Otra');
    }
    return actions;
  }

  function mapIncident(row, refs, followups, photoUrl = '', photos = [], includeActors = true, lastQrAt = '', lastPlateLookupAt = '') {
    const h = refs.housingById.get(row.dwelling_id) || {};
    const v = refs.vehicleById.get(row.vehicle_id) || {};
    const creator = includeActors ? (refs.profiles.get(row.created_by) || {}) : {};
    const closer = includeActors ? (refs.profiles.get(row.closed_by) || {}) : {};
    const eventOwner = refs.profiles.get(row.responsible_at_event_user_id) || {};
    // A current plate match is only a display hint, NOT proof of ownership at the event.
    // Require one distinct vehicle; ambiguous matches must never pick the first match.
    // Historical dwelling/vehicle/responsible_at_event and compliance remain unchanged.
    // Any historical case without a dwelling may have a unique CURRENT
    // habitual-plate association, independently of incident type. It is
    // advisory only: never replace historical IDs or responsibility.
    const possibleLateMatch = !row.dwelling_id;
    const observed = normalizePlate(row.infraction_plate || row.observed_plate);
    const matchesById = new Map();
    if (possibleLateMatch && observed) {
      for (const item of refs.vehicles || []) {
        const id = item.ID_Vehiculo || item.id;
        if (id && (normalizePlate(item.MatriculaHabitual) === observed ||
          normalizePlate(item.MatriculaTemporal) === observed ||
          (row.vehicle_id && id === row.vehicle_id))) matchesById.set(id, item);
      }
    }
    const registeredLater = matchesById.size === 1 ? [...matchesById.values()][0] : null;
    const laterHousing = registeredLater?.ID_Vivienda
      ? refs.housingById.get(registeredLater.ID_Vivienda) || null
      : null;
    const laterBlock = String(laterHousing?.Bloque || '').trim().replace(/^Bloque\s+/i, '');
    const laterFloor = String(laterHousing?.Planta || '').trim();
    const laterDoor = String(laterHousing?.Apartamento || '').trim().toUpperCase();
    const laterHousingLabel = laterBlock && laterFloor && laterDoor
      ? `Bloque ${laterBlock}, ${laterFloor}${laterDoor}`
      : '';
    const lateMatchStatus = !possibleLateMatch ? 'No aplica'
      : !observed ? 'Sin matrícula'
      : matchesById.size > 1 ? 'Revisión manual: coincidencias múltiples'
      : matchesById.size === 1 ? 'Coincidencia actual única (no confirma responsabilidad histórica)'
      : 'Sin coincidencia actual';
    return {
      ID_Incidencia: row.id,
      ID_PropietarioAlHecho: row.responsible_at_event_user_id || '',
      NombrePropietarioAlHecho: eventOwner.name || eventOwner.email || '',
      ID_Evento: row.event_id || '',
      ID_Vivienda: row.dwelling_id || '',
      ViviendaAtribuidaPosteriormente: !!row.dwelling_attributed_late,
      ViviendaAtribuidaManualmente: !!row.dwelling_attributed_manually,
      FechaAtribucionVivienda: row.dwelling_attributed_at || '',
      VehiculoAtribucionVivienda: row.dwelling_attributed_vehicle_id || '',
      ID_Vehiculo: row.vehicle_id || '',
      ID_VehiculoRegularizado: registeredLater?.ID_Vehiculo || registeredLater?.id || '',
      EstadoAsociacionPosterior: lateMatchStatus,
      NumeroCoincidenciasPosteriores: matchesById.size,
      MatriculaRegularizada: registeredLater?.MatriculaHabitual || '',
      ViviendaRegularizada: laterHousing ? (registeredLater?.ID_Vivienda || '') : '',
      EtiquetaViviendaRegularizada: laterHousingLabel,
      AsociacionActualNoHistorica: !!laterHousing && !row.dwelling_id,
      EstadoVehiculoRegularizado: registeredLater?.Estado || '',
      FechaHora: row.occurred_at,
      CreadaEn: row.created_at,
      Usuario: creator.email || '',
      NombreUsuario: creator.name || creator.email || '',
      Bloque: h.Bloque || '',
      Planta: h.Planta || '',
      Apartamento: h.Apartamento || '',
      MatriculaObservada: row.observed_plate || '',
      MatriculaInfraccion: row.infraction_plate || '',
      MatriculaAutorizada: row.authorized_plate || '',
      MatriculaRelacionada: row.related_plate || '',
      ID_ViviendaRelacionada: row.related_dwelling_id || '',
      ID_VehiculoRelacionado: row.related_vehicle_id || '',
      MatriculaHabitualVehiculo: v.MatriculaHabitual || '',
      MatriculaHabitualOrigen: row.origin_habitual_plate || '',
      TipoVehiculo: v.Tipo || row.origin_vehicle_type || '',
      TipoVehiculoOrigen: row.origin_vehicle_type || '',
      EstadoVehiculo: v.Estado || '',
      EstadoVehiculoOrigen: row.origin_vehicle_state || '',
      QR_Estado: v.QR_Estado || '',
      QR_EstadoOrigen: row.origin_qr_state || '',
      SlotOrigen: row.origin_slot || '',
      Tipo: row.type,
      Descripcion: row.description || '',
      Foto: evidenceList(photoUrl, photos)[0] || '',
      Fotos: evidenceList(photoUrl, photos),
      Estado: row.state,
      OrigenControl: row.control_origin || 'Manual',
      EstadoOrigen: row.origin_state || '',
      Situacion: row.situation || '',
      Causa: row.cause || '',
      Intentos: row.attempts || 1,
      Prioridad: row.priority || 'Normal',
      PrioridadInicial: row.initial_priority || 'Normal',
      UltimoSeguimiento: row.last_followup_at || '',
      UltimoQR: lastQrAt || '',
      UltimaBusquedaMatricula: lastPlateLookupAt || '',
      ITV_Vencida: row.expired_itv ? 'Sí' : 'No verificado',
      FugaLiquidos: row.fluid_leak ? 'Sí' : 'No',
      FechaCierre: row.closed_at || '',
      UsuarioCierre: closer.email || '',
      NombreUsuarioCierre: closer.name || closer.email || '',
      AccionCierre: row.close_action || '',
      ComentarioCierre: row.close_comment || '',
      ComplianceOutcome: row.compliance_outcome || '',
      CompliancePoints: row.compliance_deduction,
      ComplianceRuleVersion: row.compliance_rule_version_id || '',
      ComplianceScoredAt: row.compliance_scored_at || '',
      MergedIntoIncidentId: row.merged_into_incident_id || '',
      MergedAt: row.merged_at || '',
      MergedBy: row.merged_by || '',
      MergeReason: row.merge_reason || '',
      MergedFollowupId: row.merged_followup_id || '',
      AccionesDisponibles: incidentAllowedActionsClient(row, refs),
      Seguimientos: followups
    };
  }

  async function listIncidents(scope = null) {
    // When scoped, IDs originate from the authenticated owner's dwellings and
    // vehicles. Never turn an empty scope into the unbounded ADMIN query.
    // The global listIncidents() contract for ADMIN/ROOT remains unchanged.
    const scoped = scope !== null;
    const dwellingIds = scoped
      ? [...new Set((Array.isArray(scope?.dwellingIds) ? scope.dwellingIds : []).filter(Boolean))]
      : [];
    const vehicleIds = scoped
      ? [...new Set((Array.isArray(scope?.vehicleIds) ? scope.vehicleIds : []).filter(Boolean))]
      : [];

    if (scoped && !dwellingIds.length && !vehicleIds.length) return [];

    const [rows, followupRows, refs, fileRows] = scoped
      ? await (async () => {
        const incidentQuery = sb.from('incidents').select('*');
        if (dwellingIds.length && vehicleIds.length) {
          incidentQuery.or(
            `dwelling_id.in.(${dwellingIds.join(',')}),vehicle_id.in.(${vehicleIds.join(',')})`
          );
        } else if (dwellingIds.length) {
          incidentQuery.in('dwelling_id', dwellingIds);
        } else {
          incidentQuery.in('vehicle_id', vehicleIds);
        }

        const [ownerRows, ownerRefs] = await Promise.all([
          unwrap(await incidentQuery.order('occurred_at', { ascending: false })) || [],
          joinedReferenceData()
        ]);
        const incidentIds = ownerRows
          .filter((row) => !row.merged_into_incident_id)
          .map((row) => row.id)
          .filter(Boolean);

        if (!incidentIds.length) return [ownerRows, [], ownerRefs, []];

        // Query evidence only for cases this owner actually sees. File objects
        // can reference a case OR its follow-up; include both, without touching
        // historical files, signed URLs, PDF or notification semantics.
        const ownerFollowups = unwrap(
          await sb.from('incident_followups')
            .select('*')
            .in('incident_id', incidentIds)
            .order('occurred_at')
        ) || [];
        const followupIds = ownerFollowups.map((row) => row.id).filter(Boolean);
        const filesQuery = sb.from('file_objects')
          .select('incident_id,followup_id,object_path,created_at');
        if (followupIds.length) {
          filesQuery.or(
            `incident_id.in.(${incidentIds.join(',')}),followup_id.in.(${followupIds.join(',')})`
          );
        } else {
          filesQuery.in('incident_id', incidentIds);
        }
        const ownerFiles = unwrap(await filesQuery.order('created_at')) || [];
        return [ownerRows, ownerFollowups, ownerRefs, ownerFiles];
      })()
      : await Promise.all([
        unwrap(await sb.from('incidents').select('*').order('occurred_at', { ascending: false })) || [],
        unwrap(await sb.from('incident_followups').select('*').order('occurred_at')) || [],
        joinedReferenceData(),
        unwrap(
          await sb
            .from('file_objects')
            .select('incident_id,followup_id,object_path,created_at')
            .order('created_at')
        ) || []
      ]);
    // Absorbed incidents remain in PostgreSQL for audit/history but no longer
    // represent an active case in user-facing lists or compliance calculations.
    const activeRows = rows.filter((row) => !row.merged_into_incident_id);
    // Avoid the previous unbounded RPC, which timed out against PRE's RLS policy.
    // Request only IDs of cases that the authenticated user already retrieved.
    let lastControlRows = [];
    let lastControlLookupFailed = false;
    if (globalThis.PARKING_LAST_SCAN_RPC_ENABLED === true && activeRows.length) {
      // The server also enforces a 100-ID maximum per call.
      for (let start = 0; start < activeRows.length; start += 100) {
        try {
          const ids = activeRows.slice(start, start + 100).map(row => row.id);
          const { data, error } = await sb.rpc('incident_last_control_times_for_ids', {
            p_incident_ids: ids
          });
          if (error) {
            lastControlLookupFailed = true;
            console.warn('[Incidencias] Consulta de último escaneo no disponible:', error.code || 'RPC_ERROR');
            break;
          }
          if (Array.isArray(data)) lastControlRows.push(...data);
        } catch (_error) {
          lastControlLookupFailed = true;
          console.warn('[Incidencias] Consulta de último escaneo no disponible: NETWORK_ERROR');
          break;
        }
      }
    }
    if (lastControlLookupFailed) lastControlRows = [];
    const qrByIncident = new Map((lastControlRows || [])
      .filter(x => x && x.incident_id && x.last_qr_at)
      .map(x => [String(x.incident_id), x.last_qr_at]));
    const plateLookupByIncident = new Map((lastControlRows || [])
      .filter(x => x && x.incident_id && x.last_plate_lookup_at)
      .map(x => [String(x.incident_id), x.last_plate_lookup_at]));

    const storagePath = (row) =>
      row?.object_path ? `storage:${row.object_path}` : '';

    const paths = [
      ...activeRows.map((r) => r.photo_url),
      ...followupRows.map((r) => r.photo_url),
      ...fileRows.map(storagePath)
    ].filter(Boolean);

    const urls = await evidenceUrls(paths);
    const incidentPhotos = new Map();
    const followupPhotos = new Map();

    fileRows.forEach((row) => {
      const url = urls.get(storagePath(row)) || '';
      if (!url) return;

      if (row.incident_id) {
        if (!incidentPhotos.has(row.incident_id)) {
          incidentPhotos.set(row.incident_id, []);
        }
        incidentPhotos.get(row.incident_id).push(url);
      }

      if (row.followup_id) {
        if (!followupPhotos.has(row.followup_id)) {
          followupPhotos.set(row.followup_id, []);
        }
        followupPhotos.get(row.followup_id).push(url);
      }
    });

    const followupsByIncident = new Map();

    followupRows.forEach((row) => {
      // F11.2: keep original synthetic merge evidence for audit, but do not
      // count a retracted transfer as an active follow-up.
      if (row.root_merge_retracted_at) return;
      const key = row.incident_id || '';
      if (!key) return;

      if (!followupsByIncident.has(key)) {
        followupsByIncident.set(key, []);
      }

      followupsByIncident.get(key).push(
        mapFollowup(
          row,
          refs,
          urls.get(row.photo_url) || '',
          followupPhotos.get(row.id) || []
        )
      );
    });

    const items = activeRows.map((row) => mapIncident(
      row,
      refs,
      followupsByIncident.get(row.id) || [],
      urls.get(row.photo_url) || '',
      incidentPhotos.get(row.id) || [],
      true,
      qrByIncident.get(String(row.id)) || '',
      plateLookupByIncident.get(String(row.id)) || ''
    )).map(item => ({ ...item, UltimoControlError: lastControlLookupFailed }));

    // F06.2: staff-only eligibility is decided by PostgreSQL, never by a
    // current plate match or a frontend heuristic. Owner view is unchanged.
    if (!scoped) {
      const eligibleCases = items.filter(item =>
        item.Estado === 'Abierta' && item.Tipo === 'Matrícula no registrada' &&
        !item.FechaCierre && !item.MergedIntoIncidentId);
      for (let offset = 0; offset < eligibleCases.length; offset += 100) {
        try {
          const ids = eligibleCases.slice(offset, offset + 100).map(item => item.ID_Incidencia);
          const data = unwrap(await sb.rpc('incident_can_regularize', { p_incident_ids: ids })) || [];
          const verified = new Map(data.filter(row => row?.can_regularize === true)
            .map(row => [String(row.incident_id), row]));
          for (const item of eligibleCases.slice(offset, offset + 100)) {
            const match = verified.get(String(item.ID_Incidencia));
            item.RegularizacionDisponible = !!match;
            item.RegularizacionMotivo = match?.reason || '';
            item.RegularizacionEstadoConsulta = 'VERIFICADO';
            if (match && !item.AccionesDisponibles.includes('Regularización')) {
              item.AccionesDisponibles.push('Regularización');
            }
          }
        } catch (_error) {
          // Fail closed on RPC failures; unknown eligibility never creates a proposal.
          for(const item of eligibleCases.slice(offset,offset+100)){
            item.RegularizacionDisponible=false;
            item.RegularizacionEstadoConsulta='NO_DISPONIBLE';
          }
          console.warn('[Incidencias] Elegibilidad de regularización no disponible');
        }
      }
    }
    return items;
  }

  async function listControlOpenIncidents(vehicle, plate) {
    const normalizedPlate = normalizePlate(plate || '');
    const vehicleId = vehicle?.ID_Vehiculo || vehicle?.id || '';

    const filters = [];

    if (vehicleId) {
      filters.push(`vehicle_id.eq.${vehicleId}`);
      filters.push(`related_vehicle_id.eq.${vehicleId}`);
    }

    if (normalizedPlate) {
      filters.push(`observed_plate.eq.${normalizedPlate}`);
      filters.push(`related_plate.eq.${normalizedPlate}`);
      filters.push(`authorized_plate.eq.${normalizedPlate}`);
    }

    if (!filters.length) {
      return [];
    }

    const rows =
      unwrap(
        await sb
          .from('incidents')
          .select('*')
          .neq('state', 'Cerrada')
          .or(filters.join(','))
          .order('occurred_at', { ascending: false })
      ) || [];

    const activeRows = rows.filter((row) => !row.merged_into_incident_id);

    if (!activeRows.length) {
      return [];
    }

    const incidentIds = activeRows
      .map((row) => row.id)
      .filter(Boolean);

    const [followupRows, refs] = await Promise.all([
      incidentIds.length
        ? unwrap(
            await sb
              .from('incident_followups')
              .select('*')
              .in('incident_id', incidentIds)
              .order('occurred_at')
          ) || []
        : [],
      joinedReferenceData()
    ]);

    const followupsByIncident = new Map();

    followupRows.forEach((row) => {
      // F11.2: keep original synthetic merge evidence for audit, but do not
      // count a retracted transfer as an active follow-up.
      if (row.root_merge_retracted_at) return;
      const key = row.incident_id || '';
      if (!key) return;

      if (!followupsByIncident.has(key)) {
        followupsByIncident.set(key, []);
      }

      followupsByIncident.get(key).push(
        mapFollowup(row, null)
      );
    });

    return activeRows.map((row) =>
      mapIncident(
        row,
        refs,
        followupsByIncident.get(row.id) || [],
        '',
        [],
        false
      )
    );
  }

  function controlOpenIncidentsFromList(vehicle, plate, incidents) {
    const today = madridDay();
    const query = normalizePlate(plate);
    const open = incidents.filter((row) => row.Estado === 'Abierta');
    const isLinkedQr = (row) => row.OrigenControl === 'QR' && ((row.Tipo === 'Uso indebido' && ['Cesión de QR', 'Uso de QR ajeno'].includes(row.Situacion)) || row.Tipo === 'Matrícula no registrada');
    const eventIds = (row) => new Set([row.ID_Evento, ...(row.Seguimientos || []).map((f) => f.ID_EventoSeguimiento)].filter(Boolean));
    const events = new Map(open.map((row) => [row.ID_Incidencia, eventIds(row)]));
    const shares = (a, b) => {
      const aa = events.get(a.ID_Incidencia) || new Set();
      const bb = events.get(b.ID_Incidencia) || new Set();
      for (const id of aa) if (bb.has(id)) return true;
      return false;
    };
    const brief = (row) => {
      const createdToday = new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(row.FechaHora)) === today;
      const followedToday = (row.Seguimientos || []).some((f) => new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(f.FechaHora)) === today);
      const linkedQr = isLinkedQr(row);
      return {
        ...row,
        canFollowup: linkedQr || (!createdToday && !followedToday),
        createdToday,
        followedToday,
        relationAware: linkedQr
      };
    };
    return open
      // A plate can become registered after the original unregistered incident.
      // Keep that open incident visible without rewriting its historical vehicle_id.
      .filter((row) => (vehicle && row.ID_Vehiculo === vehicle.ID_Vehiculo) ||
        (query && normalizePlate(row.MatriculaObservada || row.MatriculaInfraccion) === query))
      .map((row) => {
        const own = brief(row);
        const qrLinked = isLinkedQr(row);
        const linked = row.ID_Evento
          ? open.filter((other) => shares(row, other) && (qrLinked ? isLinkedQr(other) : !isLinkedQr(other))).map(brief)
          : [own];
        own.linkedOpenIncidents = linked;
        own.linkedCount = linked.length;
        own.canFollowup = linked.some((item) => item.canFollowup);
        return own;
      })
      .sort((a, b) => String(b.FechaHora).localeCompare(String(a.FechaHora)));
  }

  async function incidentContext() {
    const [vehicles, periods, dwellings, requests] = await Promise.all([
      unwrap(await sb.from('vehicles').select('*')) || [],
      unwrap(await sb.from('temporary_periods').select('*')) || [],
      unwrap(await sb.from('dwellings').select('*')) || [],
      unwrap(await sb.from('requests').select('*').eq('type', 'PERMANENCIA_PROLONGADA').eq('state', 'Aprobada')) || []
    ]);
    return {
      vehicles, periods, dwellings, requests,
      vehiclesById: new Map(vehicles.map((v) => [v.id, v])),
      dwellingsById: new Map(dwellings.map((d) => [d.id, d]))
    };
  }

  function currentTemporaryRaw(vehicleId, ctx) {
    const today = madridDay();
    return ctx.periods
      .filter((p) => p.vehicle_id === vehicleId && p.state !== 'Anulado' && asDate(p.starts_at) <= today && asDate(p.ends_at) >= today)
      .sort((a, b) => String(b.starts_at).localeCompare(String(a.starts_at)))[0] || null;
  }

  function resolveIncidentPlate(value, ctx) {
    const plate = normalizePlate(value);
    if (!plate) return { plate: '', vehicle: null, kind: '', period: null, valid: false, status: '' };
    const vehicle = ctx.vehicles.find((v) => normalizePlate(v.habitual_plate) === plate) || null;
    if (vehicle) {
      const current = vehicle.state === 'Activo' ? currentTemporaryRaw(vehicle.id, ctx) : null;
      if (current && normalizePlate(current.temporary_plate) !== plate) {
        return { plate, vehicle, kind: 'HABITUAL_NO_VIGENTE', period: current, valid: false, status: 'MATRICULA HABITUAL NO VIGENTE' };
      }
      return { plate, vehicle, kind: 'HABITUAL', period: null, valid: true, status: '' };
    }
    const matching = ctx.periods
      .filter((p) => normalizePlate(p.temporary_plate) === plate)
      .sort((a, b) => String(b.starts_at).localeCompare(String(a.starts_at)));
    if (!matching.length) return { plate, vehicle: null, kind: 'NO_REGISTRADA', period: null, valid: false, status: 'MATRICULA NO REGISTRADA' };
    const today = madridDay();
    const validPeriod = matching.find((p) => p.state !== 'Anulado' && asDate(p.starts_at) <= today && asDate(p.ends_at) >= today) || null;
    const period = validPeriod || matching[0];
    const related = ctx.vehiclesById.get(period.vehicle_id) || null;
    if (!related) return { plate, vehicle: null, kind: 'NO_REGISTRADA', period, valid: false, status: 'MATRICULA NO REGISTRADA' };
    if (validPeriod && related.state === 'Activo') return { plate, vehicle: related, kind: 'TEMPORAL_VIGENTE', period: validPeriod, valid: true, status: '' };
    return { plate, vehicle: related, kind: 'TEMPORAL_NO_VIGENTE', period, valid: false, status: 'MATRICULA TEMPORAL NO VIGENTE' };
  }

  function approvedLongStay(vehicleId, ctx) {
    const today = madridDay();
    return ctx.requests.find((r) => r.vehicle_id === vehicleId && asDate(r.start_date) <= today && asDate(r.end_date) >= today) || null;
  }

  function incidentObservedAccess(identity, ctx) {
    const v = identity?.vehicle || null;
    if (!v) return { authorized: false, status: 'MATRICULA NO REGISTRADA', situation: 'Matrícula no registrada', cause: 'Matrícula no registrada' };
    if (identity.status === 'MATRICULA TEMPORAL NO VIGENTE') return { authorized: false, status: identity.status, situation: 'Matrícula no vigente', cause: 'Matrícula temporal no vigente' };
    if (identity.status === 'MATRICULA HABITUAL NO VIGENTE') return { authorized: false, status: identity.status, situation: 'Matrícula no vigente', cause: 'Matrícula habitual no vigente' };
    if (v.state === 'Desasignado') return { authorized: false, status: 'VEHICULO DESASIGNADO', situation: 'Vehículo desasignado', cause: 'Vehículo desasignado' };
    if (v.state === 'Suspendido') return { authorized: false, status: 'VEHICULO SUSPENDIDO', situation: 'Vehículo suspendido', cause: 'Vehículo suspendido' };
    if (v.state === 'Baja') return { authorized: false, status: 'VEHICULO DE BAJA', situation: 'Vehículo de baja', cause: 'Vehículo de baja' };
    const h = ctx.dwellingsById.get(v.dwelling_id) || null;
    if (v.state !== 'Activo' || !h || h.state !== 'Activo') return { authorized: false, status: 'NO AUTORIZADO', situation: 'Otra condición de autorización', cause: 'Vehículo o vivienda no activa' };
    if (approvedLongStay(v.id, ctx)) return { authorized: true, status: 'AUTORIZADO', situation: '', cause: 'Permanencia prolongada aprobada' };
    if (v.type !== 'Moto' && ![1, 2, '1', '2'].includes(v.slot)) return { authorized: false, status: 'NO AUTORIZADO', situation: 'Otra condición de autorización', cause: 'Vehículo sin slot autorizado' };
    if (v.type !== 'Moto' && v.qr_token && v.qr_state === 'Revocado') return { authorized: false, status: 'QR REVOCADO', situation: 'QR revocado', cause: 'QR revocado' };
    return { authorized: true, status: 'AUTORIZADO', situation: '', cause: '' };
  }

  function normalizeLegacyIncidentType(type, status) {
    const legacy = {
      'QR revocado': ['Acceso no autorizado', 'QR revocado'],
      'Vehículo suspendido': ['Acceso no autorizado', 'Vehículo suspendido'],
      'Vehículo de baja': ['Acceso no autorizado', 'Vehículo de baja'],
      'Vehículo sin QR': ['QR no presentado', 'QR activo no presentado']
    };
    if (legacy[type]) return { type: legacy[type][0], situation: legacy[type][1] };
    const d = incidentDerivedFromStatus(status, '', null);
    return { type: type || d?.type || 'Otro', situation: d?.situation || '' };
  }

  function incidentBaseCandidate(payload, vehicle, eventId) {
    const normalized = normalizeLegacyIncidentType(String(payload.Tipo || '').trim(), String(payload.EstadoOrigen || '').trim());
    const derived = incidentDerivedFromStatus(payload.EstadoOrigen, payload.OrigenControl, vehicle);
    let type = String(payload.Tipo || '').trim();
    if (!INCIDENT_TYPES.includes(type)) type = (derived && derived.type) || normalized.type;
    if (!INCIDENT_TYPES.includes(type)) type = 'Otro';
    const situation = String(payload.Situacion || '').trim() || ((derived && derived.type === type) ? derived.situation : normalized.situation);
    const cause = String(payload.Causa || '').trim() || ((derived && derived.type === type) ? derived.cause : '');
    const observed = normalizePlate(payload.MatriculaObservada);
    return {
      observed_plate: observed || null,
      infraction_plate: normalizePlate(payload.MatriculaInfraccion) || observed || normalizePlate(vehicle?.habitual_plate) || null,
      authorized_plate: normalizePlate(payload.MatriculaAutorizada) || null,
      dwelling_id: vehicle?.dwelling_id || payload.ID_Vivienda || null,
      vehicle_id: vehicle?.id || payload.ID_Vehiculo || null,
      type,
      description: String(payload.Descripcion || payload.Observacion || '').trim(),
      photo_url: payload.Foto || null,
      control_origin: String(payload.OrigenControl || 'Manual'),
      origin_state: String(payload.EstadoOrigen || 'Registro manual'),
      origin_vehicle_state: vehicle?.state || null,
      origin_qr_state: vehicle ? (vehicle.type === 'Moto' ? 'No aplica' : vehicle.qr_state || null) : null,
      origin_vehicle_type: vehicle?.type || null,
      origin_slot: vehicle && vehicle.type !== 'Moto' ? vehicle.slot : null,
      origin_habitual_plate: normalizePlate(vehicle?.habitual_plate) || null,
      expired_itv: String(payload.ITV_Vencida || '') === 'Sí',
      event_id: eventId || crypto.randomUUID(),
      situation: situation || null,
      cause: cause || null,
      related_dwelling_id: null,
      related_vehicle_id: null,
      related_plate: null,
      fluid_leak: type === 'Fuga / pérdida de líquidos' || String(payload.FugaLiquidos || '') === 'Sí'
    };
  }

  function validateIncidentCandidate(row, vehicle) {
    const type = row.type;
    if (type === 'Matrícula no registrada' && vehicle) throw new Error('La matrícula indicada está registrada. Revisa el tipo de incidencia.');
    if (['QR no presentado', 'QR no disponible', 'QR no corresponde con matrícula'].includes(type) && !vehicle) throw new Error('Este tipo de incidencia requiere vincular un vehículo registrado.');
    if (['QR no presentado', 'QR no disponible', 'QR no corresponde con matrícula'].includes(type) && vehicle?.type === 'Moto') throw new Error('Este tipo no aplica a motos, que se controlan por matrícula.');
    if (type === 'QR no corresponde con matrícula') {
      if (!row.observed_plate || !row.authorized_plate) throw new Error('Indica la matrícula observada y la matrícula asociada al QR.');
      if (row.observed_plate === row.authorized_plate) throw new Error('La matrícula observada coincide con la asociada al QR.');
    }
    if (type === 'Vehículo inmovilizado / posible abandono' && !row.situation) throw new Error('Selecciona la situación observada.');
    if (type === 'Estacionamiento o ubicación indebida' && !row.situation) throw new Error('Selecciona la situación de estacionamiento o ubicación.');
    if (type === 'Uso indebido' && !row.situation) throw new Error('Selecciona la situación de uso indebido.');
    if (type === 'QR no disponible' && !row.situation) throw new Error('Selecciona la situación del QR (presentado o ilegible).');
  }

  function accessCandidate(payload, identity, ctx, eventId) {
    const access = incidentObservedAccess(identity, ctx);
    if (access.authorized || !identity.vehicle) return null;
    const row = incidentBaseCandidate({ ...payload, Tipo: 'Acceso no autorizado', Situacion: access.situation, Causa: access.cause, EstadoOrigen: access.status, ID_Vehiculo: identity.vehicle.id, ID_Vivienda: identity.vehicle.dwelling_id, MatriculaObservada: identity.plate }, identity.vehicle, eventId);
    row.observed_plate = identity.plate;
    row.infraction_plate = identity.plate;
    return row;
  }

  function sameIncidentOwner(a, b, ctx) {
    if (!a || !b) return false;
    const ah = ctx.dwellingsById.get(a.dwelling_id);
    const bh = ctx.dwellingsById.get(b.dwelling_id);
    return !!(ah?.responsible_user_id && bh?.responsible_user_id && ah.responsible_user_id === bh.responsible_user_id);
  }

  function buildIncidentCandidates(payload, ctx) {
    const authorized = normalizePlate(payload.MatriculaAutorizada);
    const observed = normalizePlate(payload.MatriculaObservada);
    const origin = String(payload.OrigenControl || 'Manual');
    let primary = payload.ID_Vehiculo ? ctx.vehiclesById.get(payload.ID_Vehiculo) || null : null;
    if (!primary && authorized) primary = resolveIncidentPlate(authorized, ctx).vehicle;
    if (!primary && observed) primary = resolveIncidentPlate(observed, ctx).vehicle;

    if (origin === 'QR' && primary && observed) {
      const qrVehicle = primary;
      const observedIdentity = resolveIncidentPlate(observed, ctx);
      const observedVehicle = observedIdentity.vehicle;
      const sameVehicle = !!(observedVehicle && observedVehicle.id === qrVehicle.id);
      if (!sameVehicle) {
        const commonEvent = crypto.randomUUID();
        const candidates = [];
        const access = observedVehicle ? incidentObservedAccess(observedIdentity, ctx) : null;
        if (observedVehicle && sameIncidentOwner(qrVehicle, observedVehicle, ctx)) {
          const mismatch = incidentBaseCandidate({ ...payload, Tipo: 'QR no corresponde con matrícula', Situacion: 'Vehículo del mismo propietario', Causa: 'Se utilizó el QR de otro vehículo del mismo propietario', EstadoOrigen: access?.status || payload.EstadoOrigen, MatriculaAutorizada: authorized || qrVehicle.habitual_plate, MatriculaObservada: observed, ID_Vehiculo: observedVehicle.id, ID_Vivienda: observedVehicle.dwelling_id }, observedVehicle, commonEvent);
          mismatch.infraction_plate = observed;
          mismatch.related_dwelling_id = qrVehicle.dwelling_id;
          mismatch.related_vehicle_id = qrVehicle.id;
          mismatch.related_plate = normalizePlate(qrVehicle.habitual_plate);
          candidates.push(mismatch);
        } else {
          const giver = incidentBaseCandidate({ ...payload, Tipo: 'Uso indebido', Situacion: 'Cesión de QR', Causa: 'QR utilizado por otro vehículo', MatriculaAutorizada: authorized || qrVehicle.habitual_plate, MatriculaObservada: observed, ID_Vehiculo: qrVehicle.id, ID_Vivienda: qrVehicle.dwelling_id }, qrVehicle, commonEvent);
          giver.infraction_plate = normalizePlate(qrVehicle.habitual_plate) || authorized;
          giver.related_dwelling_id = observedVehicle?.dwelling_id || null;
          giver.related_vehicle_id = observedVehicle?.id || null;
          giver.related_plate = observed;
          candidates.push(giver);
          if (observedVehicle) {
            const userRow = incidentBaseCandidate({ ...payload, Tipo: 'Uso indebido', Situacion: 'Uso de QR ajeno', Causa: 'QR perteneciente a otro propietario', EstadoOrigen: access?.status || payload.EstadoOrigen, MatriculaAutorizada: authorized || qrVehicle.habitual_plate, MatriculaObservada: observed, ID_Vehiculo: observedVehicle.id, ID_Vivienda: observedVehicle.dwelling_id }, observedVehicle, commonEvent);
            userRow.infraction_plate = observed;
            userRow.related_dwelling_id = qrVehicle.dwelling_id;
            userRow.related_vehicle_id = qrVehicle.id;
            userRow.related_plate = normalizePlate(qrVehicle.habitual_plate);
            candidates.push(userRow);
          } else {
            const unknown = incidentBaseCandidate({ ...payload, Tipo: 'Matrícula no registrada', Situacion: 'Matrícula no registrada', Causa: 'Vehículo observado usando QR ajeno', MatriculaAutorizada: authorized || qrVehicle.habitual_plate, MatriculaObservada: observed, ID_Vehiculo: '', ID_Vivienda: '' }, null, commonEvent);
            unknown.vehicle_id = null;
            unknown.dwelling_id = null;
            unknown.infraction_plate = observed;
            unknown.related_dwelling_id = qrVehicle.dwelling_id;
            unknown.related_vehicle_id = qrVehicle.id;
            unknown.related_plate = normalizePlate(qrVehicle.habitual_plate);
            candidates.push(unknown);
          }
        }
        if (observedVehicle) {
          const blockedAccess = accessCandidate(payload, observedIdentity, ctx, crypto.randomUUID());
          if (blockedAccess) candidates.push(blockedAccess);
        }
        candidates.forEach((row) => validateIncidentCandidate(row, row.vehicle_id ? ctx.vehiclesById.get(row.vehicle_id) : null));
        return candidates;
      }
      const observedAccess = incidentObservedAccess(observedIdentity, ctx);
      if (!observedAccess.authorized) {
        const row = accessCandidate(payload, observedIdentity, ctx, crypto.randomUUID());
        if (row) return [row];
      }
      // NEW: Handle habitual no vigente case - do not throw error, create access incident instead
      if (observedIdentity && observedIdentity.get('kind') == 'HABITUAL_NO_VIGENTE') {
        const row = accessCandidate(payload, observedIdentity, ctx, crypto.randomUUID());
        if (row) return [row];
      }
      if (['QR no corresponde con matrícula', 'Uso indebido'].includes(String(payload.Tipo || ''))) {
        throw new Error('La matrícula observada corresponde al mismo vehículo (matrícula habitual o temporal vigente). Selecciona otra incidencia si corresponde.');
      }
    }

    const row = incidentBaseCandidate(payload, primary, crypto.randomUUID());
    validateIncidentCandidate(row, primary);
    return [row];
  }

  async function buildFollowupCandidates(payload, ctx) {
    const anchor = unwrap(await sb.from('incidents').select('*').eq('id', payload.anchorId).single());
    if (anchor.state !== 'Abierta') throw new Error(`La incidencia ${anchor.id} ya no está abierta.`);
    const eventRows = anchor.event_id
      ? (unwrap(await sb.from('incidents').select('*').eq('community_id', anchor.community_id).eq('event_id', anchor.event_id)) || [])
      : [anchor];
    const dynamicQr = eventRows.some((r) => r.control_origin === 'QR') || anchor.control_origin === 'QR';
    if (!dynamicQr) return [];
    let primaryId = anchor.vehicle_id;
    let primaryDwelling = anchor.dwelling_id;
    let type = anchor.type;
    let situation = anchor.situation;
    let cause = anchor.cause;
    let authorized = normalizePlate(anchor.authorized_plate);
    const giver = eventRows.find((r) => r.type === 'Uso indebido' && r.situation === 'Cesión de QR' && r.vehicle_id);
    const mismatch = eventRows.find((r) => r.type === 'QR no corresponde con matrícula' && r.related_vehicle_id);
    const qrUser = eventRows.find((r) => r.type === 'Uso indebido' && r.situation === 'Uso de QR ajeno' && r.related_vehicle_id);
    if (giver) {
      primaryId = giver.vehicle_id; primaryDwelling = giver.dwelling_id; type = 'Uso indebido'; situation = 'Cesión de QR'; cause = giver.cause || 'QR utilizado por otro vehículo';
      authorized = normalizePlate(giver.authorized_plate || giver.infraction_plate || giver.origin_habitual_plate);
    } else if (mismatch) {
      primaryId = mismatch.related_vehicle_id; primaryDwelling = mismatch.related_dwelling_id; type = 'QR no corresponde con matrícula'; situation = mismatch.situation; cause = mismatch.cause;
      authorized = normalizePlate(mismatch.authorized_plate || mismatch.related_plate);
    } else if (qrUser) {
      primaryId = qrUser.related_vehicle_id; primaryDwelling = qrUser.related_dwelling_id; type = 'Uso indebido'; situation = 'Cesión de QR'; cause = 'QR utilizado por otro vehículo';
      authorized = normalizePlate(qrUser.authorized_plate || qrUser.related_plate);
    }
    const observed = normalizePlate(payload.MatriculaObservada) || normalizePlate(anchor.observed_plate) || normalizePlate(anchor.infraction_plate);
    return buildIncidentCandidates({
      ...payload,
      Tipo: type, Situacion: situation, Causa: cause, OrigenControl: anchor.control_origin || 'Manual',
      EstadoOrigen: payload.EstadoOrigen || anchor.origin_state || '', ID_Vehiculo: primaryId, ID_Vivienda: primaryDwelling,
      MatriculaAutorizada: authorized, MatriculaObservada: observed,
      Descripcion: payload.Observacion || payload.Descripcion || anchor.description, Foto: payload.Foto || anchor.photo_url
    }, ctx);
  }

  function publicFollowupPlan(raw) {
    const label = (row = {}) => ({
      ID_Incidencia: row.id || '', ID_Evento: row.event_id || '', Tipo: row.type || '', Situacion: row.situation || '', Causa: row.cause || '',
      ID_Vehiculo: row.vehicle_id || '', ID_Vivienda: row.dwelling_id || '', Matricula: normalizePlate(row.infraction_plate || row.observed_plate || row.origin_habitual_plate),
      MatriculaObservada: normalizePlate(row.observed_plate), MatriculaAutorizada: normalizePlate(row.authorized_plate),
      ID_VehiculoRelacionado: row.related_vehicle_id || '', MatriculaRelacionada: normalizePlate(row.related_plate)
    });
    return {
      ok: true, canSave: !!raw.canSave, anchor: label(raw.anchor || {}), occurrenceEventId: raw.occurrenceEventId || '',
      linkedOriginal: (raw.linkedOriginal || []).map(label), summary: raw.summary || {},
      operations: (raw.operations || []).map((op) => ({ action: op.action, reason: op.reason || '', ...label(op.action === 'CREATE' ? (op.candidate || {}) : (op.existing || {})) }))
    };
  }

  // F09 backend adapter is disabled independently of the CONTROL UI flag.
  const F09_BACKEND_ENABLED = false;
  async function saveIncident(payload) {
    const boot = await appBootstrap();

    const photos = [...new Set(
      (Array.isArray(payload.Fotos) ? payload.Fotos : [payload.Foto])
        .filter(Boolean)
    )].slice(0, 5);

    if (!photos.length) {
      throw new Error(
        'Debes adjuntar al menos una fotografía antes de registrar la incidencia.'
      );
    }

    const normalizedPayload = {
      ...payload,
      Foto: photos[0],
      Fotos: photos
    };

    const ctx = await incidentContext();
    const candidates = buildIncidentCandidates(normalizedPayload, ctx);
    const f09 = payload.F09Reference || null;
    if (f09 && !F09_BACKEND_ENABLED) throw new Error('F09 todavía no está habilitado.');
    if (f09 && (payload.Tipo !== 'Matrícula no registrada' || candidates.length !== 1 || candidates[0].vehicle_id || candidates[0].dwelling_id)) {
      throw new Error('F09 solo admite una matrícula no registrada y sin atribución.');
    }
    const result = unwrap(await sb.rpc(
      f09 ? 'save_parking_incident_candidates_f09' : 'save_parking_incident_candidates',
      f09 ? { p_community_id:boot.communityId,p_candidates:candidates,p_reference:f09 }
          : { p_community_id:boot.communityId,p_candidates:candidates }
    ));

    const createdRows = result.created || [];

    for (const row of createdRows) {
      for (const photo of photos) {
        await registerEvidence(photo, row.id, null, photos.length);
      }
    }

    invalidate();

    if (result.mode === 'CREATED') {
      return {
        mode: 'CREATED',
        ID_Incidencia: createdRows[0]?.id || '',
        IDs: createdRows.map((row) => row.id),
        ID_Evento: createdRows[0]?.event_id || '',
        created: createdRows.map((row) => ({
          ID_Incidencia: row.id,
          Tipo: row.type,
          Situacion: row.situation || '',
          ID_Vehiculo: row.vehicle_id || ''
        })),
        reused: result.reused || [],
        message: result.message || ''
      };
    }

    const existing = result.existing || [];

    return {
      mode: result.mode,
      existingIds: existing.map((row) => row.id),
      existing: existing.map((row) => ({
        ID_Incidencia: row.id,
        Tipo: row.type,
        Situacion: row.situation || '',
        FechaHora: row.occurred_at,
      CreadaEn: row.created_at,
        Intentos: row.attempts || 1,
        Prioridad: row.priority || 'Normal'
      })),
      blockedIds: (result.blocked || []).map((row) => row.id),
      message: result.message || ''
    };
  }

  async function previewIncidentFollowup(payload) {
    const ctx = await incidentContext();
    const anchorId = payload.anchorId || (Array.isArray(payload.ids) ? payload.ids[0] : '') || payload.id;
    if (!anchorId) throw new Error('No se indicó la incidencia a seguir.');
    const candidates = await buildFollowupCandidates({ ...payload, anchorId }, ctx);
    const raw = unwrap(await sb.rpc('preview_parking_incident_followup', { p_anchor_id: anchorId, p_candidates: candidates }));
    return publicFollowupPlan(raw);
  }

  async function saveIncidentFollowup(payload) {
    const ctx = await incidentContext();
    const anchorId =
      payload.anchorId ||
      (Array.isArray(payload.ids) ? payload.ids[0] : '') ||
      payload.id;

    if (!anchorId) {
      throw new Error('No se indicó la incidencia a seguir.');
    }

    const photos = [...new Set(
      (Array.isArray(payload.Fotos) ? payload.Fotos : [payload.Foto])
        .filter(Boolean)
    )].slice(0, 5);

    if (!photos.length) {
      throw new Error('Debes adjuntar al menos una fotografía al seguimiento.');
    }

    const candidates = await buildFollowupCandidates(
      {
        ...payload,
        Foto: photos[0],
        Fotos: photos,
        anchorId
      },
      ctx
    );

    const out = unwrap(
      await sb.rpc('save_parking_incident_followup', {
        p_anchor_id: anchorId,
        p_candidates: candidates,
        p_observation: String(
          payload.Observacion || payload.Descripcion || ''
        ).trim(),
        p_photo_url: photos[0]
      })
    );

    for (const followupId of (out.followupIds || [])) {
      for (const photo of photos) {
        await registerEvidence(photo, null, followupId, photos.length);
      }
    }

    for (const row of (out.created || [])) {
      for (const photo of photos) {
        await registerEvidence(photo, row.id, null, photos.length);
      }
    }

    invalidate();

    return {
      updated: out.updated || [],
      created: (out.created || []).map((row) => ({
        ID_Incidencia: row.id,
        Tipo: row.type,
        Situacion: row.situation || '',
        ID_Vehiculo: row.vehicle_id || ''
      })),
      skipped: out.skipped || [],
      plan: publicFollowupPlan(out.plan || {})
    };
  }


  async function rootIncidentMaintenance(payload = {}, apply = false) {
    const boot = await appBootstrap();
    if (boot?.user?.IsRoot !== true && !boot?.roles?.includes('ADMIN')) {
      throw new Error('ADMIN o ROOT requerido.');
    }
    const primaryId = String(payload.primaryId || payload.ID_Incidencia || '').trim();
    if (!primaryId) throw new Error('Incidencia principal obligatoria.');
    const secondaryId = String(payload.secondaryId || '').trim();
    const reason = String(payload.reason || '').trim();
    const patch = payload.patch && typeof payload.patch === 'object' && !Array.isArray(payload.patch)
      ? payload.patch : {};
    const fingerprint = String(payload.fingerprint || '').trim();
    return unwrap(await sb.rpc('parking_root_incident_maintenance', {
      p_community_id: boot.communityId,
      p_primary_incident_id: primaryId,
      p_secondary_incident_id: secondaryId || null,
      p_patch: patch,
      p_reason: reason,
      p_apply: apply === true,
      p_expected_fingerprint: apply === true ? fingerprint : null
    }));
  }

  async function previewRootIncidentMaintenance(payload = {}) {
    return rootIncidentMaintenance(payload, false);
  }

  async function applyRootIncidentMaintenance(payload = {}) {
    if (!String(payload.fingerprint || '').trim()) {
      throw new Error('Previsualización obligatoria antes de aplicar.');
    }
    const result = await rootIncidentMaintenance(payload, true);
    invalidate();
    return result;
  }

  async function assignUnregisteredIncidentDwelling(payload = {}) {
    const boot = await appBootstrap();
    if (boot?.user?.CanConfigure !== true) throw new Error('ADMIN o ROOT requerido.');
    const result = unwrap(await sb.rpc('parking_assign_unregistered_incident_dwelling', {
      p_community_id: boot.communityId,
      p_incident_id: payload.incidentId,
      p_dwelling_id: payload.dwellingId,
      p_reason: String(payload.reason || '').trim()
    }));
    invalidate();
    return result;
  }

    return {
      INCIDENT_TYPES,
      madridDay,
      incidentDerivedFromStatus,
      mapFollowup,
      incidentAllowedActionsClient,
      mapIncident,
      listIncidents,
      listControlOpenIncidents,
      controlOpenIncidentsFromList,
      incidentContext,
      currentTemporaryRaw,
      resolveIncidentPlate,
      approvedLongStay,
      incidentObservedAccess,
      normalizeLegacyIncidentType,
      incidentBaseCandidate,
      validateIncidentCandidate,
      accessCandidate,
      sameIncidentOwner,
      buildIncidentCandidates,
      buildFollowupCandidates,
      publicFollowupPlan,
      saveIncident,
      previewIncidentFollowup,
      saveIncidentFollowup,
      previewRootIncidentMaintenance,
      applyRootIncidentMaintenance,
      assignUnregisteredIncidentDwelling
    };
  };
})();
