const PARKING_LANGUAGE_KEY='parking_language';

const PARKING_I18N={
  es:{
    mailPdf:{
      title:'Descarga del PDF oficial',
      downloading:'Preparando descarga segura…',
      started:'Descarga iniciada. Puedes cerrar esta pestaña.',
      retry:'Descargar de nuevo',
      failed:'No se pudo completar la descarga.'
    },
    language:{
      es:'Español',
      en:'English',
      selector:'Idioma'
    },
    common:{
      vehicleAutoRegularizationLabel:'Cierre automático por alta válida de vehículo',
      vehicleAutoHelp:'Solo Matrícula no registrada: alta de vehículo por PROPIETARIO, ADMIN o ROOT dentro del plazo. Asignar vivienda desde Corregir nunca cierra.',
      qrAutoRegularizationLabel:'Cierre automático por QR válido de CONTROL',
      qrAutoDisabled:'Desactivado',
      qrAutoEnabled:'Activado (requiere validación previa)',
      qrAutoHelp:'Solo QR no disponible: escaneo autorizado de CONTROL para el mismo vehículo en los días posteriores a la creación. La asignación de vivienda y las búsquedas no cierran.',
      qrWindowTitle:'Ventana de regularización QR:',
      qrWindowInfo:'días desde la creación. El aviso no cierra la incidencia; el cierre automático exige un escaneo QR autorizado de CONTROL.',
      deadlineConfigTitle:'F07.1 · Revisión por plazo',
      deadlineConfigEnabled:'Mostrar propuestas de revisión',
      deadlineConfigDays:'Plazo de revisión (días)',
      deadlineProposalTitle:'Propuesta de revisión por plazo:',
      deadlineProposalText:'días desde el hecho, sin seguimientos registrados. No implica regularización ni cierre; ADMIN/ROOT debe revisar evidencia e historial antes de actuar.',
      yes:'Sí',
      no:'No',
      all:'Todos',
      none:'Ninguno',
      loading:'Cargando datos…',
      retry:'Reintentar',
      home:'Ir al inicio',
      search:'Buscar',
      clear:'Limpiar',
      save:'Guardar',
      cancel:'Cancelar',
      close:'Cerrar',
      back:'Volver',
      actions:'Acciones',
      new:'Nuevo',
      exportExcel:'Exportar Excel',
      csv:'CSV',
      filters:'Filtros',
      hideFilters:'Ocultar filtros',
      noRecords:'No hay registros.',
      pdfOpeningPending:'Incidencia guardada, pero falta preparar el PDF oficial de apertura: ',
      pdfOpeningChanged:'El expediente cambió; se requiere revisión documental.',
      pdfOpeningPhotos:'No están disponibles todas las fotografías iniciales.',
      pdfOpeningOversize:'El PDF oficial de apertura supera los 10 MB.',
      pdfOpeningRead:'No se pudo leer el PDF de apertura',
      pdfServerPreparing:'El PDF oficial se está preparando en Supabase. Reintenta más tarde.',
      pdfServerClosed:'Incidencia cerrada. Supabase preparará el PDF oficial automáticamente.',
      pdfServerOpenFailed:'No se pudo abrir el PDF oficial.',
      currentPlateHouseHeading:'Coincidencia actual de matrícula y vivienda.',
      currentPlateHouseNote:'La vivienda se muestra como referencia para revisar el expediente. No modifica la vivienda ni el propietario atribuidos en la fecha de la incidencia ni sus puntuaciones.',
      singleHomeIndexHeading:'Vivienda única:',
      singleHomeHousingHeading:'Vivienda única:',
      singleHomeIndexInfo:'el índice del propietario coincide con su única vivienda, aunque haya incidencias vinculadas por matrícula posteriormente.',
      singleHomeUnknownInfo:'La puntuación actual no identifica al responsable histórico de cada incidencia.',
      singleHomeHousingInfo:'los índices coinciden al incluir todas las incidencias de su única vivienda.',
      singleHomeHousingCaveat:'No implica responsabilidad histórica por las incidencias vinculadas posteriormente.'
    },
    auth:{
      signIn:'Iniciar sesión',
      enter:'Entrar',
      email:'Email',
      password:'Contraseña',
      forgotPassword:'¿Olvidaste tu contraseña?',
      noPassword:'Si todavía no tienes contraseña, solicítala al administrador.',
      resetPassword:'Restablecer contraseña',
      resetIntro:'Introduce el email asociado a tu cuenta.',
      sendLink:'Enviar enlace',
      backToLogin:'Volver al inicio de sesión',
      newPassword:'Nueva contraseña',
      repeatPassword:'Repetir contraseña',
      savePassword:'Guardar nueva contraseña',
      passwordRule:'Mínimo 8 caracteres, una letra y un número.',
      signOut:'Salir',
      myData:'Mis datos',
      profile:'Perfil'
    },
    nav:{
      dashboard:'Resumen',
      dataReview:'Revisión de datos',
      users:'Usuarios',
      housing:'Viviendas',
      vehicles:'Vehículos',
      incidents:'Incidencias',
      requests:'Solicitudes',
      audit:'Auditoría',
      config:'Configuración',
      control:'Control',
      ownerHome:'Inicio',
      ownerHousing:'Mis viviendas',
      ownerVehicles:'Mis vehículos',
      ownerIncidents:'Mis incidencias',
      ownerRequests:'Mis solicitudes',
      profile:'Mis datos'
    },
    roles:{
      ADMIN:'Administrador',
      CONTROL:'Control',
      PROPIETARIO:'Propietario'
    },
    status:{
      Activo:'Activo',
      Activa:'Activa',
      Inactivo:'Inactivo',
      Inactiva:'Inactiva',
      Desasignado:'Desasignado',
      Suspendido:'Suspendido',
      Baja:'Baja',
      Revocado:'Revocado',
      Abierta:'Abierta',
      Cerrada:'Cerrada',
      Aprobada:'Aprobada',
      Rechazada:'Rechazada'
    },
    maintenance:{
      title:'MANTENIMIENTO',
      defaultMessage:'Sistema temporalmente en mantenimiento. Volveremos a estar disponibles en breve.',
      note:'El acceso y el escáner están temporalmente pausados para evitar cambios durante la actualización.',
      retry:'Comprobar de nuevo',
      root:'Acceso técnico ROOT'
    }
  },

  en:{
    mailPdf:{
      title:'Official PDF download',
      downloading:'Preparing secure download…',
      started:'Download started. You can close this tab.',
      retry:'Download again',
      failed:'The download could not be completed.'
    },
    language:{
      es:'Español',
      en:'English',
      selector:'Language'
    },
    common:{
      vehicleAutoRegularizationLabel:'Automatic closure after valid vehicle registration',
      vehicleAutoHelp:'Unregistered plate only: genuine vehicle registration by OWNER, ADMIN or ROOT within the window. Assigning a dwelling in Correct never closes.',
      qrAutoRegularizationLabel:'Automatic closure after valid CONTROL QR scan',
      qrAutoDisabled:'Disabled',
      qrAutoEnabled:'Enabled (requires prior validation)',
      qrAutoHelp:'QR unavailable only: authorized CONTROL scan for the same vehicle within the days following creation. Dwelling assignment and searches never close.',
      qrWindowTitle:'QR regularization window:',
      qrWindowInfo:'days from incident creation. This notice does not close the case; automatic closure requires an authorized CONTROL QR scan.',
      deadlineConfigTitle:'F07.1 · Time-based review',
      deadlineConfigEnabled:'Show review suggestions',
      deadlineConfigDays:'Review threshold (days)',
      deadlineProposalTitle:'Time-based review suggestion:',
      deadlineProposalText:'days since the event, with no recorded follow-ups. This is neither regularization nor closure; ADMIN/ROOT must review the evidence and history before taking action.',
      yes:'Yes',
      no:'No',
      all:'All',
      none:'None',
      loading:'Loading data…',
      retry:'Retry',
      home:'Go to home',
      search:'Search',
      clear:'Clear',
      save:'Save',
      cancel:'Cancel',
      close:'Close',
      back:'Back',
      actions:'Actions',
      new:'New',
      exportExcel:'Export Excel',
      csv:'CSV',
      filters:'Filters',
      hideFilters:'Hide filters',
      noRecords:'No records found.',
      pdfOpeningPending:'Incident saved, but its official opening PDF could not be prepared: ',
      pdfOpeningChanged:'The case changed; document review is required.',
      pdfOpeningPhotos:'Not all original photos are available.',
      pdfOpeningOversize:'The official opening PDF exceeds 10 MB.',
      pdfOpeningRead:'Could not read the opening PDF',
      pdfServerPreparing:'Supabase is preparing the official PDF. Please try again later.',
      pdfServerClosed:'Incident closed. Supabase will prepare the official PDF automatically.',
      pdfServerOpenFailed:'Could not open the official PDF.',
      currentPlateHouseHeading:'Current plate and property match.',
      currentPlateHouseNote:'The property is shown as a reference for reviewing this case. This does not change the property, owner at the time, or historical scores.',
      singleHomeIndexHeading:'One property:',
      singleHomeHousingHeading:'One property:',
      singleHomeIndexInfo:'the owner score equals the score for their only property, including later plate associations.',
      singleHomeUnknownInfo:'The current score does not establish historical responsibility for each incident.',
      singleHomeHousingInfo:'the scores match because they include all incidents of the same single property.',
      singleHomeHousingCaveat:'This does not establish past responsibility for cases linked later.'
    },
    auth:{
      signIn:'Sign in',
      enter:'Sign in',
      email:'Email',
      password:'Password',
      forgotPassword:'Forgot your password?',
      noPassword:'If you do not have a password yet, request one from the administrator.',
      resetPassword:'Reset password',
      resetIntro:'Enter the email address linked to your account.',
      sendLink:'Send reset link',
      backToLogin:'Back to sign in',
      newPassword:'New password',
      repeatPassword:'Repeat password',
      savePassword:'Save new password',
      passwordRule:'Minimum 8 characters, including one letter and one number.',
      signOut:'Sign out',
      myData:'My details',
      profile:'Profile'
    },
    nav:{
      dashboard:'Overview',
      dataReview:'Data review',
      users:'Users',
      housing:'Properties',
      vehicles:'Vehicles',
      incidents:'Incidents',
      requests:'Requests',
      audit:'Audit',
      config:'Settings',
      control:'Access control',
      ownerHome:'Home',
      ownerHousing:'My properties',
      ownerVehicles:'My vehicles',
      ownerIncidents:'My incidents',
      ownerRequests:'My requests',
      profile:'My details'
    },
    roles:{
      ADMIN:'Administrator',
      CONTROL:'Access control',
      PROPIETARIO:'Owner'
    },
    status:{
      Activo:'Active',
      Activa:'Active',
      Inactivo:'Inactive',
      Inactiva:'Inactive',
      Desasignado:'Unassigned',
      Suspendido:'Suspended',
      Baja:'Deactivated',
      Revocado:'Revoked',
      Abierta:'Open',
      Cerrada:'Closed',
      Aprobada:'Approved',
      Rechazada:'Rejected'
    },
    maintenance:{
      title:'MAINTENANCE',
      defaultMessage:'The system is temporarily under maintenance. It will be available again shortly.',
      note:'Access and the scanner are temporarily paused to prevent changes during the update.',
      retry:'Check again',
      root:'ROOT technical access'
    }
  }
};


Object.assign(PARKING_I18N.es,{
  shell:{
    profile:'Perfil',
    activeProfile:'Perfil activo',
    openMenu:'Abrir menú',
    menu:'Menú',
    more:'Más',
    moreSections:'Más secciones',
    closeMenu:'Cerrar menú',
    mobileNavigation:'Navegación móvil',
    openMyData:'Abrir Mis datos',
    userManual:'Manual de usuario'
  },
  authExtra:{
    loginIntro:'Accede con tu email y contraseña.',
    recoveryTitle:'Crear nueva contraseña',
    recoveryIntro:'Introduce una nueva contraseña para tu cuenta.',
    resetSent:'Si el correo está registrado, recibirás un enlace para restablecer tu contraseña.',
    resetRequestError:'No se pudo solicitar el restablecimiento.',
    passwordMismatch:'Las contraseñas no coinciden.',
    passwordInvalid:'La contraseña debe tener al menos 8 caracteres, una letra y un número.',
    passwordUpdated:'Contraseña actualizada correctamente. Ya puedes iniciar sesión.',
    passwordUpdateError:'No se pudo actualizar la contraseña.'
  },
  errors:{
    configurationForbidden:'No tienes permisos para acceder a Configuración.',
    loadGeneric:'No se pudo cargar la información.',
    loadView:'No se pudo cargar {view}.'
  },
  scanner:{
    title:'Escanear QR',
    starting:'Iniciando cámara…',
    openCamera:'▣ ABRIR CÁMARA',
    searchPlate:'Buscar por matrícula',
    torchOn:'🔦 ENCENDER LINTERNA',
    torchOff:'🔦 APAGAR LINTERNA',
    back:'← VOLVER',
    intro:'Apunta al QR. Al detectarlo, volverás automáticamente con el resultado.',
    requesting:'Solicitando permiso de cámara…',
    libraryError:'No se pudo cargar el lector QR.',
    invalidQr:'El QR leído no contiene un enlace válido.',
    detected:'QR detectado. Volviendo…',
    aiming:'Apunta al QR y mantenlo dentro del recuadro.',
    cameraError:'No se pudo iniciar la cámara automáticamente. Pulsa “ABRIR CÁMARA” y revisa el permiso si el navegador lo solicita.',
    maintenance:'Sistema temporalmente en mantenimiento.'
  }
});

Object.assign(PARKING_I18N.en,{
  shell:{
    profile:'Profile',
    activeProfile:'Active profile',
    openMenu:'Open menu',
    menu:'Menu',
    more:'More',
    moreSections:'More sections',
    closeMenu:'Close menu',
    mobileNavigation:'Mobile navigation',
    openMyData:'Open My details',
    userManual:'User manual'
  },
  authExtra:{
    loginIntro:'Sign in with your email and password.',
    recoveryTitle:'Create new password',
    recoveryIntro:'Enter a new password for your account.',
    resetSent:'If the email is registered, you will receive a link to reset your password.',
    resetRequestError:'The password reset request could not be completed.',
    passwordMismatch:'The passwords do not match.',
    passwordInvalid:'The password must contain at least 8 characters, one letter and one number.',
    passwordUpdated:'Password updated successfully. You can now sign in.',
    passwordUpdateError:'The password could not be updated.'
  },
  errors:{
    configurationForbidden:'You do not have permission to access Settings.',
    loadGeneric:'The information could not be loaded.',
    loadView:'Could not load {view}.'
  },
  scanner:{
    title:'Scan QR code',
    starting:'Starting camera…',
    openCamera:'▣ OPEN CAMERA',
    searchPlate:'Search by plate',
    torchOn:'🔦 TURN ON FLASHLIGHT',
    torchOff:'🔦 TURN OFF FLASHLIGHT',
    back:'← BACK',
    intro:'Point the camera at the QR code. Once detected, you will return automatically with the result.',
    requesting:'Requesting camera permission…',
    libraryError:'The QR reader could not be loaded.',
    invalidQr:'The scanned QR code does not contain a valid link.',
    detected:'QR code detected. Returning…',
    aiming:'Point at the QR code and keep it inside the frame.',
    cameraError:'The camera could not be started automatically. Select “OPEN CAMERA” and check the permission if your browser asks for it.',
    maintenance:'The system is temporarily under maintenance.'
  }
});


const PARKING_UI_EN_EXACT={
  // Selective F09/F11 PROD release: keep historical type and authority labels.
  'QR no disponible': 'QR not available',
  'QR ilegible': 'Unreadable QR',
  'QR no presentado': 'QR not presented',
  'Asignar vivienda a incidencia': 'Assign dwelling to incident',
  'Asignar vivienda': 'Assign dwelling',
  'Selecciona una vivienda': 'Select a dwelling',
  'Motivo': 'Reason',
  'Asigna una vivienda a esta incidencia sin registrar ni modificar vehículos. La atribución no identifica al responsable en la fecha del hecho.': 'Assign a dwelling to this incident without adding or changing vehicles. The assignment does not establish historical responsibility.',
  '¿Asignar esta vivienda a la incidencia? La atribución quedará auditada y se reflejará en el índice de cumplimiento.': 'Assign this dwelling to the incident? The assignment will be audited and reflected in the compliance score.',
  'Vivienda asignada a la incidencia.': 'Dwelling assigned to the incident.',
  'Vivienda atribuida manualmente con posterioridad.': 'Dwelling manually assigned afterward.',
  'No identifica al responsable en la fecha del hecho.': 'Does not identify who was responsible at the time of the incident.',
  // QR permanente, cambios entre plazas y estados sancionados.
  'Este QR identifica al vehículo; solo autoriza estacionar si está Activo con plaza asignada.': 'This QR identifies the vehicle; parking is only allowed when active with an assigned space.',
  'Este vehículo no tiene un QR disponible. Los Desasignados conservan su QR, pero no pueden estacionar.': 'This vehicle has no available QR. Unassigned vehicles keep their QR but cannot park.',
  'Desasignado: sin plaza, conserva su QR propio.': 'Unassigned: no parking space; keeps its own QR.',
  'El vehículo quedará Desasignado, sin plaza pero con su QR permanente.': 'The vehicle will remain unassigned, with no parking space but with its permanent QR.',
  'El vehículo quedará en reserva y conservará su QR, sin autorización de estacionamiento.': 'The vehicle will remain on reserve with its QR, but without parking authorization.',
  'Al aprobar, el vehículo recibirá un QR nuevo y quedará Desasignado hasta tener slot.': 'Once approved, the vehicle will receive a new QR and remain unassigned until a space is allocated.',
  'El vehículo anterior quedará de baja con QR revocado.': 'The previous vehicle will be deactivated with its QR revoked.',
  'El nuevo ocupará el Slot': 'The new vehicle will take Slot',
  'El nuevo quedará registrado sin slot, con su propio QR nuevo.': 'The new vehicle will be registered without a space, with its own new QR.',
  'El QR anterior quedará revocado permanentemente.': 'The previous QR will be permanently revoked.',

  'ROOT · AUDITORÍA': 'ROOT · AUDIT',
  'Corrección / unificación ROOT': 'ROOT correction / merge',
  'Mantenimiento ROOT de incidencia': 'ROOT incident maintenance',
  'Solo ROOT. Primero previsualiza; aplicar exige el mismo fingerprint y confirmación explícita.': 'ROOT only. Preview first; applying requires the same fingerprint and explicit confirmation.',
  'Incidencia principal': 'Primary incident',
  'Incidencia secundaria a absorber (opcional)': 'Secondary incident to absorb (optional)',
  'No unificar; solo corregir': 'Do not merge; correction only',
  'Matrícula observada': 'Observed plate',
  'Matrícula infracción': 'Infraction plate',
  'Matrícula autorizada / QR': 'Authorized / QR plate',
  'Matrícula relacionada': 'Related plate',
  'Situación': 'Situation',
  'Causa': 'Cause',
  'Descripción': 'Description',
  'Prioridad': 'Priority',
  'Motivo de corrección / unificación': 'Correction / merge reason',
  'Explica por qué se corrige o unifica. Quedará en auditoría.': 'Explain why this is being corrected or merged. It will remain in the audit trail.',
  'Previsualizar cambios': 'Preview changes',
  'Aplicar cambios ROOT': 'Apply ROOT changes',
  'Plan ROOT revisado': 'Reviewed ROOT plan',
  'Intentos finales': 'Final attempts',
  'Notificaciones pendientes/fallidas que quedarán obsoletas': 'Pending/failed notifications that will become obsolete',
  'Notificaciones ya enviadas preservadas': 'Already sent notifications preserved',
  'Los PDF y snapshots históricos ya sellados se conservan y no se regeneran.': 'Existing sealed historical PDFs and snapshots are preserved and are not regenerated.',
  'Debes introducir una corrección o seleccionar una incidencia secundaria.': 'Enter a correction or select a secondary incident.',
  'El motivo ROOT debe tener al menos 8 caracteres.': 'The ROOT reason must contain at least 8 characters.',
  'La previsualización ROOT no devolvió un fingerprint válido.': 'The ROOT preview did not return a valid fingerprint.',
  'Previsualiza de nuevo antes de aplicar.': 'Preview again before applying.',
  'Vas a aplicar una corrección ROOT auditada. Los artefactos históricos sellados no se reescriben. ¿Continuar?': 'You are about to apply an audited ROOT correction. Sealed historical artifacts will not be rewritten. Continue?',
  'Escribe exactamente APLICAR ROOT para confirmar.': 'Type APLICAR ROOT exactly to confirm.',
  'Corrección / unificación ROOT aplicada.': 'ROOT correction / merge applied.',

  'Previsualización de correos operativos': 'Operational email preview',
  'HTML SHA-256: no disponible': 'HTML SHA-256: unavailable',
  'Variables declaradas sin uso:': 'Declared variables not used:',
  'Hay cambios en borrador no publicados': 'There are unpublished draft changes',
  'Esto verifica publicación, variables, remitente y huella SHA-256 del HTML disponible. NO valida el diseño HTML frente al original, la fotografía CID, los enlaces finales ni autoriza enviar.': 'This verifies publication, variables, sender and SHA-256 fingerprint of available HTML. It does NOT validate the HTML design against the original, CID photo, final links or authorize sending.',
  'Consulta eventos reales sin alterar su cola o utiliza ejemplos sintéticos de incidencias y solicitudes, sin escribir registros ni enviar correos.': 'Review real events without changing their queue, or use synthetic incident and request examples without writing records or sending emails.',
  'Ejemplo sintético · Solicitud creada': 'Synthetic example · Request created',
  'Ejemplo sintético · Solicitud aprobada': 'Synthetic example · Request approved',
  'Ejemplo sintético · Solicitud rechazada': 'Synthetic example · Request rejected',
  'Ejemplo sintético · Incidencia creada': 'Synthetic example · Incident created',
  'Ejemplo sintético · Incidencia cerrada': 'Synthetic example · Incident closed',
  'No hay eventos live disponibles. Puedes probar los cinco ejemplos sintéticos.': 'No live events are available. You can try the five synthetic examples.',
  'EJEMPLO SINTÉTICO — sin datos ni destinatarios reales. No existe un expediente en Supabase; las fotos y PDFs no son pruebas reales.': 'SYNTHETIC EXAMPLE — no real records or recipients. No case exists in Supabase; photos and PDFs are not real evidence.',
  'Ejemplo ficticio: nunca se puede enviar ni convertir en expediente real.': 'Fictitious example: it cannot be sent or converted into a real case.',
  'Consulta incidencias y solicitudes reales sin crear registros nuevos ni alterar su cola. Las solicitudes se validan solo en modo lectura.': 'Review real incidents and requests without creating records or changing their queue. Requests are validated in read-only mode only.',
  'Incidencias: la creación muestra foto y el cierre permite verificar el PDF. Solicitudes: se comprueban matrícula, vivienda, fechas y resultado. Los enlaces apuntan a la aplicación principal, NO a PRE.': 'Incidents: creation shows the photo and closure lets you verify the PDF. Requests: plate, property, dates and result are checked. Links point to the main application, NOT PRE.',
  'Evento que quieres comprobar': 'Event to review',
  'Cargando eventos…': 'Loading events…',
  'Selecciona un evento y pulsa «Previsualizar sin enviar».': 'Select an event and choose “Preview without sending”.',
  'Consultando eventos operativos en modo solo lectura…': 'Loading operational events in read-only mode…',
  'Solicitud creada': 'Request created',
  'Solicitud resuelta': 'Request resolved',
  'Selecciona un evento…': 'Select an event…',
  'Solo previsualización: los correos de solicitudes no pueden enviarse desde esta entrega.': 'Preview only: request emails cannot be sent from this release.',
  'Matrícula de la solicitud:': 'Request plate:',
  'Tipo de solicitud:': 'Request type:',
  'Fecha y hora de resolución:': 'Resolution date and time:',
  'Resultado:': 'Result:',
  'Adjuntos:': 'Attachments:',
  'No requiere adjunto.': 'No attachment required.',

  'Acciones rápidas': 'Quick actions',
  'Vehículo temporal': 'Temporary vehicle',
  'Usá otro vehículo temporalmente sin perder tu QR actual.': 'Use another vehicle temporarily without losing your current QR.',
  'Asignar vehículo temporal': 'Assign temporary vehicle',
  'Reemplazar vehículo': 'Replace vehicle',
  'Sustituí tu vehículo actual por uno nuevo. El vehículo anterior quedará de baja.': 'Replace your current vehicle with a new one. The previous vehicle will be deactivated.',
  '¿Viaje o avería? Indicá las fechas previstas y solicitá autorización a Administración.': 'Travelling or vehicle broken down? Enter the expected dates and request Administration approval.',
  'Solicitud abierta': 'Open request',
  'Requiere tu atención': 'Needs your attention',
  'Solicitar reactivación': 'Request reactivation',
  'Gestionar vehículo': 'Manage vehicle',
  'Solicitar nuevo QR': 'Request a new QR',
  'QR activo': 'QR active',
  'QR revocado': 'QR revoked',
  'Sin QR activo': 'No active QR',
  'Ver QR': 'View QR',
  'Seleccioná el vehículo activo sobre el que querés realizar la gestión.': 'Choose the active vehicle to manage.',
  'Vehículo registrado sin slot': 'Registered vehicle without a parking slot',

  'Vivienda atribuida posteriormente por matrícula.': 'Dwelling linked later by registration plate.',
  'La incidencia cuenta en el índice de esta vivienda, pero no identifica al propietario responsable en la fecha del hecho.': 'This incident counts toward the dwelling score but does not identify the property owner responsible at the time.',
  'No se pudo cerrar sesión; reintentá.': 'Could not sign out; please try again.',
  'Sesión cerrada en este dispositivo; no se confirmó el cierre remoto.': 'Signed out on this device; remote sign-out could not be confirmed.',

  'REPORTES · ADMINISTRACIÓN': 'REPORTS · ADMINISTRATION',
  'Informe semanal': 'Weekly report',
  'Generación y consulta de informes Excel.': 'Generate and browse Excel reports.',
  'Solo ADMIN / ROOT': 'ADMIN / ROOT only',
  'Semana anterior · hora Madrid': 'Previous week · Madrid time',
  'Informes guardados': 'Saved reports',
  'Seleccionar informe': 'Select a report',
  'Seleccioná un informe existente para descargarlo.': 'Select a saved report to download it.',
  'Versión disponible': 'Available version',
  'Restaurar versión seleccionada': 'Restore selected version',
  'Se generará una nueva versión del Excel, conservando la original. ¿Continuar?': 'A new Excel version will be generated, preserving the original. Continue?',
  'Esta versión pasará a ser la activa. Se conservarán las demás. ¿Restaurar?': 'This version will become active. All other versions will be preserved. Restore?',

  'Periodo calculado automáticamente (semana anterior lunes-domingo, hora Madrid)': 'Period calculated automatically (previous Monday-Sunday week, Madrid time)',
  'Selecciona un periodo válido.': 'Select a valid period.',
  'No se encontró el informe para el periodo seleccionado.': 'No report was found for the selected period.',
  "Identificación y origen": "Identification and origin",
  "Estado actual del vehículo": "Current vehicle status",
  "Datos originales del vehículo": "Original vehicle information",
  "Datos originales al solicitar": "Original details at request time",

  "EXPEDIENTE DE SOLICITUD": "REQUEST CASE",

  "EXPEDIENTE ADMINISTRATIVO": "ADMINISTRATIVE CASE FILE",
  "Identificación de la incidencia": "Incident identification",
  "Tipo de incidencia": "Incident type",
  "Fecha de registro": "Registration date",
  "Identificación": "Identification",
  "Tipo de vehículo": "Vehicle type",
  "Estado al registrar": "State when registered",
  "RESOLUCIÓN DE SOLICITUD": "REQUEST RESOLUTION",
  "Efecto de la decisión": "Effect of the decision",
  "Observaciones de resolución (opcionales)": "Resolution notes (optional)",
  "El responsable y la fecha de resolución se registran automáticamente. Esta acción conserva el flujo y los efectos actuales.": "The responsible user and resolution date are recorded automatically. This action preserves the existing workflow and effects.",
  "Justificación, comprobaciones o información para el historial...": "Justification, checks or information for the history...",

  'Los estados no están informados en este expediente. No se interpretan como estados inactivos.': 'Status information is unavailable for this case. Missing values must not be interpreted as inactive.',

  "Identificación de la solicitud": "Request details",
  "Estado del vehículo y datos de origen": "Vehicle state and original data",
  "Periodo de permanencia solicitado": "Requested extended-stay period",
  "Motivo y observaciones": "Reason and comments",
  "Resolución y trazabilidad": "Decision and audit trail",
  "No informado": "Not provided",
  "Estado de la solicitud": "Request status",
  "Fecha de solicitud": "Request date",
  "Motivo declarado": "Submitted reason",
  "Observaciones de resolución": "Decision comments",
  "Resuelta por": "Resolved by",
  "Historial de solicitudes relacionadas": "Related request history",
  "Consultar historial de solicitudes": "View request history",
  "Sin otras solicitudes relacionadas.": "No other related requests.",
  "Mostrando las 8 más recientes.": "Showing the 8 most recent.",
  "Versión actual:": "Current version:",
  "Explica por qué se modifica la regla y quién lo autorizó": "Explain why the rule is being changed and who authorized it",
  "Simulación:": "Simulation:",
  "Bandeja de gestión con agrupación independiente por vivienda, propietario o matrícula.": "Management inbox with separate grouping by property, owner or plate.",
  "Matrícula, vivienda, propietario, tipo o descripción...": "Plate, property, owner, type or description...",
  "Por propietario": "By owner",
  "Descuentos por expediente": "Deductions per case",
  "Límites y ventana": "Limits and scoring window",
  "Recuperación sin nuevas detecciones": "Recovery without new detections",
  "Cierre confirmado": "Confirmed closure",
  "Cierre infundado/sin actuación": "Unfounded closure / no action",
  "La simulación no escribe en la base de datos.": "Simulation does not write to the database.",
  "Abierta con 5 intentos": "Open case with 5 attempts",
  "Reglas compartidas por Incidencias, Solicitudes, vivienda y propietario. Versión activa:": "Rules shared across Incidents, Requests, properties and owners. Active version:",
  "Cada guardado crea una versión nueva y una entrada de Auditoría. No existen ajustes manuales de puntuación.": "Each save creates a new version and audit entry. Manual score overrides are not enabled.",
  "Propietario sin atribución verificada": "Owner without verified attribution",
  "Índice de Cumplimiento": "Compliance Index",
  "Índice explicable": "Explainable index",
  "Sin antecedentes computables.": "No countable history.",
  "Guardar nueva versión": "Save new version",
  "Motivo del cambio": "Reason for change",
  "Trazabilidad": "Audit trail",
  "Vista previa": "Preview",
  "Seguimientos computables por expediente": "Countable follow-ups per case",
  "Ventana de cálculo (días)": "Scoring window (days)",
  "Puntos del primer hito": "First milestone points",
  "Puntos del segundo hito": "Second milestone points",
  "Puntos del tercer hito": "Third milestone points",
  "Máximo recuperable": "Maximum recoverable points",
  "No existen ajustes manuales de puntuación.": "Manual score overrides are not enabled.",
  "Las solicitudes no descuentan puntos.": "Requests do not reduce the score.",
  "Reglas iniciales": "Initial rules",
  "Índice de cumplimiento": "Compliance index",
  "Historial coincidente:": "Matching history:",
  "Índices independientes:": "Independent scores:",
  "vivienda y propietario incluyen exactamente las mismas incidencias atribuibles.": "property and owner include exactly the same attributable incidents.",
  "vivienda y propietario incluyen las mismas incidencias atribuibles.": "property and owner include the same attributable incidents.",
  "la vivienda incluye incidencias sin responsable histórico verificado. El propietario solo incluye hechos atribuidos a esa persona.": "the property includes incidents without verified historical ownership. The owner score only includes cases attributed to that person.",
  "la vivienda incluye hechos sin responsable histórico verificado. Esos hechos no se atribuyen al propietario.": "the property includes cases without verified historical ownership. Those cases are not attributed to the owner.",
  "tener una única vivienda no garantiza historiales atribuibles idénticos.": "owning one property does not guarantee identical attributable histories.",
  "una sola vivienda no garantiza antecedentes atribuibles idénticos.": "owning one property does not guarantee identical attributable histories.",
  "Vivienda única:": "One property:",
  "Índice del propietario:": "Owner score:",
  "Propietario con varias viviendas:": "Owner with multiple properties:",
  "el índice del propietario coincide con el de su vivienda e incluye incidencias asociadas posteriormente por matrícula. No implica responsabilidad histórica.": "the owner score equals that of their only property and includes incidents linked later by plate. This does not imply historical responsibility.",
  "combina las incidencias de sus": "combines incidents from their",
  "viviendas actuales (sin duplicados), incluidas las vinculadas por matrícula. No equivale a propietario responsable en la fecha del hecho.": "current properties (without duplicates), including incidents linked by plate. This does not imply responsibility at the time.",
  "el índice del propietario coincide con el de la vivienda, incluyendo matrículas regularizadas. No supone responsabilidad histórica por cada hecho.": "the owner score equals the property score, including plates registered later. This does not establish historical responsibility.",
  "índice conjunto de sus": "combined score across their",
  "viviendas actuales; se cuentan las incidencias vinculadas por matrícula una sola vez. No atribuye responsabilidad histórica.": "current properties; incidents linked by plate are counted only once. This does not establish past responsibility.",
  "Puntuación vivienda": "Property score",
  "Puntuación propietario": "Owner score",
  "Sin historial atribuible": "No attributable history",
  "Ver antecedentes y desglose": "View history and breakdown",
  "Índice orientativo de 365 días: abiertas, cerradas con actuación e intentos. No genera penalizaciones.": "Indicative 365-day index: open cases, closures with recorded action and attempts. It does not impose penalties.",
  "Descuentos: Normal 3/6; Atención 5/10; Alta 8/16; Crítica 12/24 (abierta/cerrada). Los seguimientos suman 1/2/3/4, máximo 4 por expediente. Recuperación de hasta 15 puntos por 30/60/90 días sin nuevas detecciones ni casos abiertos.": "Deductions: Normal 3/6; Attention 5/10; High 8/16; Critical 12/24 (open/closed). Follow-ups add 1/2/3/4, up to 4 per case. Recover up to 15 points after 30/60/90 days with no new detections and no open cases.",
  "Antecedentes y puntuación de cumplimiento": "History and compliance score",
  "No se calcula la nota del propietario sin atribución verificada.": "The owner score cannot be calculated without verified attribution.",
  "Vivienda": "Property",
  "Propietario responsable al hecho": "Owner responsible at the time of the incident",
  "Sin datos": "No data",
  "Sin antecedentes recientes.": "No recent history.",
  "Sin actuación registrada": "No recorded action",
  "Valoración orientativa de los últimos 365 días, anterior a esta incidencia. No determina sanciones ni confirma automáticamente infracciones.": "Indicative assessment of the previous 365 days, excluding this incident. It does not determine penalties or automatically confirm violations.",
  "Cálculo: base 100; −12 por incidencia anterior cerrada con actuación explícita y −3 por seguimiento posterior (máximo 4 por expediente). Las incidencias abiertas no descuentan puntos. Los cierres sin actuación o de datos corregidos no descuentan. La atribución del propietario utiliza el responsable registrado en el momento del hecho.": "Calculation: start at 100; −12 for each earlier closed incident with a recorded action and −3 per follow-up (up to 4 per case). Open incidents do not reduce the score. Closures without action or with corrected data do not reduce the score. Owner attribution uses the person recorded as responsible when the event occurred.",
  "Por vivienda": "By property",
  "Por matrícula": "By plate",
  "Por propietario responsable al hecho": "By responsible owner at the time of the incident",
  "Bandeja de gestión agrupada por vivienda o matrícula observada.": "Management inbox grouped by property or observed plate.",
  "Bandeja de gestión agrupada por vivienda o vehículo/matrícula. Expedientes y lista comparten los mismos filtros.": "Management inbox grouped by property or vehicle/plate. Cases and list share the same filters.",
  "PDFs preparados para notificación a administración y propietario.": "PDFs prepared for notification to administration and owner.",
  "Incidencia cerrada. Preparando notificaciones.": "Incident closed. Preparing notifications.",
  "Incidencia cerrada. Preparando informe oficial.": "Incident closed. Preparing the official report.",
  "Informe oficial de cierre preparado.": "Official closure report prepared.",
  "Descargar PDF final": "Download final PDF",
  "Descargar ZIP (0)": "Download ZIP (0)",
  "Seleccionar todos los filtrados": "Select all filtered incidents",
  "Limpiar selección": "Clear selection",
  "Seleccionar incidencias de esta página": "Select incidents on this page",
  "Seleccionar": "Select",
  "Selecciona al menos una incidencia.": "Select at least one incident.",
  "No se pudo preparar ningún informe del lote.": "No reports could be prepared for this batch.",
  "No se pudo descargar el ZIP.": "Could not download the ZIP.",
  "El PDF oficial todavía no está preparado.": "The official PDF is not ready yet.",
  "El PDF oficial no está disponible.": "The official PDF is unavailable.",
  "No se pudo descargar el PDF oficial.": "The official PDF could not be downloaded.",
  "Cierre guardado, pero falta preparar el PDF oficial:": "Closure saved, but the official PDF could not be prepared:",
  "Imagen no disponible": "Image unavailable",
  "Sacar foto": "Take photo",
  "Elegir de galería": "Choose from gallery",
  "Puedes sacar varias fotos seguidas. Se acumulan hasta 5 fotografías y puedes quitar cualquiera antes de registrar.": "You can take several photos in a row. Up to 5 photos are kept, and you can remove any before submitting.",
  "Fotos seleccionadas": "Selected photos",
  "Quitar": "Remove",
  "Las fotografías seleccionadas ya están añadidas.": "The selected photos have already been added.",
  "Cada foto debe ser una imagen de 12 MB como máximo.": "Each photo must be an image no larger than 12 MB.",
  "No se pudo guardar la fotografía.": "The photo could not be saved.",
  "Termina de subir las fotografías antes de registrar.": "Finish uploading the photos before submitting.",
  "Subiendo fotografías…": "Uploading photos…",
  "Informes de cierre preparados para notificación.": "Closure reports prepared for notification.",
  "Generar Excel semanal": "Generate weekly Excel",
  "Historial y reincidencias": "History and repeat incidents",
  "Reincidencias registradas": "Recorded repeat incidents",
  "Historial completo de incidencias": "Full incident history",
  "Historial completo de solicitudes": "Full request history",
  "Incidencias históricas": "Historical incidents",
  "Solicitudes históricas": "Historical requests",
  "Por propietario (histórico)": "By owner (historical)",
  "Últimos 30 días": "Last 30 days",
  "Atribución pendiente": "Attribution pending",
  "Preparar PDF de cierre": "Prepare closure PDF",
  "Sin vivienda identificada": "Unidentified property",
  "Estos recuentos no constituyen penalizaciones automáticas. Las incidencias históricas sin atribución verificada no se imputan al propietario actual.": "These counts do not result in automatic penalties. Historical incidents without verified attribution are not assigned to the current owner.",
  'Viviendas con vehículos': 'Properties with vehicles',
  'Al menos uno activo': 'At least one active vehicle',
  'Viviendas sin vehículos': 'Properties without vehicles',
  'Sin vehículos activos': 'No active vehicles',
  'Cobertura de vehículos': 'Vehicle coverage',
  'Sobre viviendas activas': 'Of active properties',
  'Puedes adjuntar un máximo de 5 fotografías.': 'You can attach a maximum of 5 photos.',
  'Cada foto original debe pesar como máximo 12 MB.': 'Each original photo must be no larger than 12 MB.',
  'Las fotografías quedarán asociadas a este seguimiento.': 'The photos will be attached to this follow-up.',
  'Debes adjuntar al menos una fotografía al seguimiento.': 'You must attach at least one photo to the follow-up.',
  'Inicio':'Home',
  'Resumen':'Overview',
  'Resumen del parking':'Parking overview',
  'Estado general':'General status',
  'Estado operativo, pendientes y elementos que requieren atención.':'Operational status, pending items and elements requiring attention.',
  'Viviendas activas':'Active properties',
  'Viviendas y vehículos':'Properties and vehicles',
  'Vehículos activos':'Active vehicles',
  'Sin viviendas para este filtro.':'No properties match this filter.',
  'Vehículos con slot activos':'Active vehicles with slots',
  'Motos activas':'Active motorcycles',
  'Control por matrícula':'Plate-based access control',
  'Suspendidos':'Suspended',
  'Desasignados':'Unassigned',
  'De baja':'Deactivated',
  'Slots ocupados':'Occupied slots',
  'Requieren revisión':'Require review',
  'Pendientes de resolución':'Pending resolution',
  'Incidencias con seguimiento':'Incidents with follow-up',
  'Más de un intento registrado':'More than one attempt recorded',
  'Activos sin QR válido':'Active vehicles without a valid QR',
  'No incluye motos':'Motorcycles excluded',
  'Temporales vigentes':'Active temporary plates',
  'Temporales que vencen ≤ 7 días':'Temporary plates expiring within 7 days',
  'Revisar próximos vencimientos':'Review upcoming expirations',
  'Actividad últimos 30 días':'Activity in the last 30 days',
  'Incidencias registradas':'Incidents recorded',
  'Solicitudes registradas':'Requests recorded',
  'Altas de vehículos':'Vehicles added',
  'Requiere atención':'Requires attention',
  'No hay elementos que requieran atención especial.':'No items require special attention.',
  'Pendientes':'Pending',
  'Revisión de datos':'Data review',
  'Usuarios':'Users',
  'Usuario':'User',
  'Viviendas':'Properties',
  'Vivienda':'Property',
  'Mis viviendas':'My properties',
  'Vehículos':'Vehicles',
  'Vehículo':'Vehicle',
  'Mis vehículos':'My vehicles',
  'Incidencias':'Incidents',
  'Incidencia':'Incident',
  'Mis incidencias':'My incidents',
  'Solicitudes':'Requests',
  'Solicitud':'Request',
  'Mis solicitudes':'My requests',
  'Auditoría':'Audit',
  'Configuración':'Settings',
  'Control':'Access control',
  'Control de acceso':'Access control',
  'Mis datos':'My details',

  'Buscar':'Search',
  'Cerrar':'Close',
  'Volver':'Back',
  'Guardar':'Save',
  'Guardar cambios':'Save changes',
  'Cancelar':'Cancel',
  'Editar':'Edit',
  'Nuevo':'New',
  'Nueva':'New',
  'Eliminar':'Delete',
  'Ver':'View',
  'Historial':'History',
  'Temporales':'Temporary plates',
  'Acciones':'Actions',
  'Acciones masivas':'Bulk actions',
  'Mostrar':'Show',
  'Filtros':'Filters',
  'Ocultar filtros':'Hide filters',
  'Limpiar':'Clear',
  'Todos':'All',
  'Todas':'All',
  'Ninguno':'None',
  'Seleccionar…':'Select…',
  'Selecciona una acción':'Select an action',

  'Estado':'Status',
  'Clase':'Class',
  'Tipo':'Type',
  'Prioridad':'Priority',
  'Origen':'Source',
  'Detalle':'Details',
  'Resolución':'Resolution',
  'RESOLUCIÓN':'RESOLUTION',
  'Seguimiento':'Follow-up',
  'Intentos':'Attempts',
  'Fecha':'Date',
  'Fecha inicio':'Start date',
  'Fecha fin prevista':'Expected end date',
  'Última actividad':'Last activity',
  'Último acceso':'Last access',
  'Último seguimiento':'Last follow-up',
  'Último escaneo':'Last scan',
  'Último QR':'Last QR scan',
  'Última búsqueda':'Last plate lookup',
  'Último control QR asociado durante la incidencia':'Latest QR scan associated with this incident',
  'Última búsqueda de matrícula asociada durante la incidencia':'Latest plate lookup associated with this incident',
  'Consulta de controles fallida':'Control lookup failed',
  'No disponible':'Unavailable',

  'Matrícula':'Plate',
  'Matrícula habitual':'Main plate',
  'Matrícula temporal':'Temporary plate',
  'Matrícula nueva':'New plate',
  'Nueva matrícula habitual':'New main plate',
  'Matrícula observada':'Observed plate',
  'Método de identificación':'Identification method',
  'Matrícula QR':'QR plate',
  'Matrícula comprobada':'Checked plate',
  'Matrícula válida actualmente':'Currently valid plate',
  'Vigencia temporal':'Temporary validity',
  'Temporal actual':'Current temporary plate',
  'Temporal vigente':'Current temporary plate',

  'Propietario':'Owner',
  'Responsable':'Responsible person',
  'Solicitante':'Requester',
  'Nombre':'Name',
  'Email':'Email',
  'Marca':'Make',
  'Modelo':'Model',
  'Marca / modelo':'Make / model',
  'Marca/modelo':'Make/model',
  'Observaciones':'Notes',
  'Comentario':'Comment',
  'Comentario de cierre':'Closing comment',
  'Registrada por':'Created by',
  'Registrado por:':'Recorded by:',
  'Registrado por':'Recorded by',
  'Cerrada por':'Closed by',

  'Datos técnicos':'Technical data',
  'Hechos registrados':'Recorded facts',
  'Evidencias iniciales':'Initial evidence',
  'Fecha y hora':'Date and time',
  'EXPEDIENTE DE INCIDENCIA':'INCIDENT CASE',
  'REGISTRO INICIAL':'INITIAL RECORD',
  'EVOLUCIÓN':'PROGRESS',



  'Slot':'Slot',
  'Slots':'Slots',
  'Con slot':'With slot',
  'Sin slot':'No slot',
  'Liberado':'Released',
  'Libre':'Free',
  'Disponible':'Available',
  'No aplica':'Not applicable',

  'Activo':'Active',
  'Activa':'Active',
  'Inactivo':'Inactive',
  'Inactiva':'Inactive',
  'Desasignado':'Unassigned',
  'Suspendido':'Suspended',
  'Baja':'Deactivated',
  'Revocado':'Revoked',
  'Abierta':'Open',
  'Abiertas':'Open',
  'Cerrada':'Closed',
  'Aprobada':'Approved',
  'Aprobadas':'Approved',
  'Rechazada':'Rejected',
  'Rechazadas':'Rejected',
  'Pendiente':'Pending',
  'Históricas':'History',
  'Resueltas':'Resolved',

  'Moto':'Motorcycle',
  'Motos':'Motorcycles',
  'Vehículo con slot':'Vehicle with slot',
  'Particular':'Private',
  'Empresa':'Company',
  'Alquiler':'Rental',
  'Otro':'Other',

  'Ver vehículos':'View vehicles',
  'Añadir vehículo':'Add vehicle',
  'Crear vehículo':'Create vehicle',
  'Editar vehículo':'Edit vehicle',
  'Reemplazar vehículo':'Replace vehicle',
  'Asignar slot':'Assign slot',
  'Cambiar slot':'Change slot',
  'Liberar slot':'Release slot',
  'Selecciona slot':'Select slot',
  'Confirmar asignación':'Confirm assignment',
  'Dar de baja':'Deactivate',
  'Suspender':'Suspend',
  'Solicitar activación':'Request activation',
  'Solicitar renovación QR':'Request QR renewal',
  'Renovar QR':'Renew QR',
  'Revocar QR':'Revoke QR',
  'Código QR':'QR code',
  'QR del vehículo':'Vehicle QR',
  'QR de mi vehículo':'My vehicle QR',
  'Imprimir':'Print',
  'Imprimir QR':'Print QR',
  'Imprimir al 100% y sin encabezados/pies de página':'Print at 100% without headers/footers',
  '100% · sin encabezados/pies':'100% · no headers/footers',
  'Descargar PNG':'Download PNG',

  'Solicitudes abiertas':'Open requests',
  'Bandeja de gestión agrupada por vehículo o matrícula observada.':'Management inbox grouped by vehicle or observed plate.',
  'Bandeja de gestión agrupada por vehículo o matrícula. Expedientes y lista comparten los mismos filtros.':'Management inbox grouped by vehicle or plate. Cases and list share the same filters.',

  'Críticas':'Critical',
  'Vehículos afectados':'Affected vehicles',
  'Intentos abiertos':'Open attempts',
  'Pendientes de resolver':'Pending resolution',
  'Abiertas con prioridad crítica':'Open with critical priority',
  'Matrículas con casos abiertos':'Plates with open cases',
  'Acumulados en incidencias abiertas':'Accumulated across open incidents',

  'Expedientes abiertos':'Open cases',
  'Viviendas afectadas':'Affected properties',
  'Solicitudes resueltas':'Resolved requests',
  'Solicitudes por resolver':'Requests pending resolution',
  'Vehículos o matrículas con solicitudes abiertas':'Vehicles or plates with open requests',
  'Con solicitudes abiertas':'With open requests',
  'Aprobadas o rechazadas':'Approved or rejected',

  'Período':'Period',
  'Todo':'All',
  'Anterior':'Previous',
  'Siguiente':'Next',

  'Exportar Excel':'Export Excel',

  'No hay expedientes que coincidan con los filtros.':'No cases match the filters.',
  'No hay incidencias.':'No incidents.',
  'No hay solicitudes.':'No requests.',

  'Crítica':'Critical',
  'Alta':'High',
  'Media':'Medium',

  'Matrícula no registrada':'Unregistered plate',
  'Acceso no autorizado':'Unauthorized access',
  'QR no presentado':'QR not presented',
  'QR no corresponde con matrícula':'QR does not match plate',
  'Uso indebido':'Misuse',
  'Vehículo inmovilizado / posible abandono':'Immobilized vehicle / possible abandonment',
  'Estacionamiento o ubicación indebida':'Improper parking or location',
  'Fuga / pérdida de líquidos':'Fluid leak or loss',

  'Activación':'Activation',
  'Renovación QR':'QR renewal',
  'Permanencia prolongada':'Extended stay',
  'Incidencias abiertas':'Open incidents',
  'Lista de solicitudes':'Request list',
  'Lista de incidencias':'Incident list',
  'Expedientes':'Cases',
  'Expediente':'Case',
  'Cerrar expediente':'Close case',
  'Ver expediente':'View case',
  'Abrir Solicitudes':'Open Requests',
  'Histórico':'History',
  'Histórico resuelto':'Resolved history',

  'Registrar incidencia':'Record incident',
  'Registrar nueva incidencia':'Record new incident',
  'Resolver incidencia':'Resolve incident',
  'Cerrar detalle':'Close details',
  'Ver incidencia':'View incident',
  'Registrar seguimiento':'Record follow-up',
  'REGISTRAR INCIDENCIA':'RECORD INCIDENT',
  'REGISTRAR SEGUIMIENTO':'RECORD FOLLOW-UP',
  'CONFIRMAR Y CERRAR':'CONFIRM AND CLOSE',
  'RECHAZAR SOLICITUD':'REJECT REQUEST',

  'Escanear QR':'Scan QR',
  'ESCANEAR QR':'SCAN QR',
  'BUSCAR MATRÍCULA':'SEARCH PLATE',
  'INCIDENCIAS ABIERTAS':'OPEN INCIDENTS',
  'Comprobando QR…':'Checking QR…',
  'Introducir código':'Enter code',
  'Leer desde una foto':'Read from photo',
  'Reintentar cámara':'Retry camera',
  'Otra consulta':'New check',
  'ACCESO AUTORIZADO':'ACCESS AUTHORIZED',

  'Configuración':'Settings',
  'Guardar configuración':'Save settings',
  'Identidad':'Identity',
  'Colores':'Colours',
  'Principal':'Primary',
  'Secundario':'Secondary',
  'Acento':'Accent',
  'Sugerir desde logo':'Suggest from logo',
  'Sistema':'System',
  'SISTEMA':'SYSTEM',
  'Plataforma':'Platform',
  'Estado técnico':'Technical status',
  'Datos':'Data',
  'Entorno':'Environment',
  'Repositorio':'Repository',
  'Última comprobación':'Last check',
  'Actualizar estado':'Refresh status',
  'Disponible':'Available',
  'Revisar':'Review',
  'Modo mantenimiento':'Maintenance mode',
  'Mensaje visible':'Visible message',
  'Activar mantenimiento':'Enable maintenance',
  'Desactivar mantenimiento':'Disable maintenance',
  'ACTIVADO':'ENABLED',
  'DESACTIVADO':'DISABLED',

  'Importar viviendas y propietarios':'Import properties and owners',
  'Importar viviendas/propietarios':'Import properties/owners',
  'Plantilla viviendas/propietarios':'Properties/owners template',
  'Descargar plantilla':'Download template',
  'Seleccionar Excel / CSV':'Select Excel / CSV',
  'Confirmar importación':'Confirm import',
  'Crear viviendas faltantes':'Create missing properties',

  'Errores de integridad':'Integrity errors',
  'Inconsistencias':'Inconsistencies',
  'Total detectado':'Total detected',
  'Nivel':'Level',
  'Comprobación':'Check',
  'Acción':'Action',
  'Ir al registro':'Open record',
  'Corregir':'Fix',
  'Revisar nuevamente':'Check again',

  'Campo':'Field',
  'Antes':'Before',
  'Después':'After',
  'Entidad':'Entity',
  'Página':'Page',
  'registros':'records',

  'Cambiar contraseña':'Change password',
  'Contraseña actual':'Current password',
  'Nueva contraseña':'New password',

  'Sin vivienda asociada':'No associated property',
  'Sin responsable':'No responsible person',
  'Sin tipo':'No type',
  'Sin QR':'No QR',
  'No verificado':'Not verified',

  'Sí':'Yes',
  'No':'No',

  'Rol':'Role',
  'Perfiles':'Profiles',
  'Viviendas asignadas':'Assigned properties',
  'Bloque':'Block',
  'Planta':'Floor',
  'Apartamento':'Apartment',
  'Ficha':'Details',
  'Contraseña':'Password',
  'Cerrar sesiones':'Sign out sessions',
  'Reemplazar':'Replace',
  'Estado QR':'QR status',
  'Privado':'Private',

  'Editar usuarios':'Edit user',
  'Nuevo usuarios':'New user',
  'Editar viviendas':'Edit property',
  'Nuevo viviendas':'New property',
  'Vivienda y propietario':'Property and owner',
  'Ficha operativa de vivienda':'Property operational details',
  'Abrir vehículos de esta vivienda':'Open vehicles for this property',
  '← Viviendas':'← Properties',
  '＋ Vehículo':'+ Vehicle',
  '+ Vehículo':'+ Vehicle',
  '＋ Nuevo vehículo':'+ New vehicle',
  '+ Nuevo vehículo':'+ New vehicle',
  '＋ Nuevo período':'+ New period',
  '+ Nuevo período':'+ New period',
  'Períodos temporales':'Temporary plate periods',
  'Vigente':'Current',
  'Próximos':'Upcoming',
  'Históricos':'History',
  'Anulados':'Cancelled',
  'Sin períodos.':'No periods.',
  'Línea de tiempo':'Timeline',
  'La asignación se gestiona desde Viviendas mediante el propietario responsable.':'Assignment is managed from Properties through the responsible owner.',
  'Las matrículas temporales se gestionan desde el botón':'Temporary plates are managed from the vehicle\'s',
  'del vehículo y admiten varios períodos.':'button and can have multiple periods.',
  '+ Nuevo':'+ New',
  '+ Nueva':'+ New',
  '+ Añadir vehículo':'+ Add vehicle',

  'Ver vehículo':'View vehicle',
  'Este QR identifica al vehículo y valida la matrícula habitual o la temporal vigente.':'This QR identifies the vehicle and validates the main plate or the current temporary plate.',

  'Las matrículas temporales se gestionan desde el botón Temporales del vehículo y admiten varios períodos.':'Temporary plates are managed from the vehicle Temporary plates action and may contain multiple periods.',
  'Activo requiere slot. Libres: Slot 1, Slot 2':'Active status requires a slot. Available: Slot 1, Slot 2',

  'Desde':'From',
  'Hasta':'To',
  'Últimos 30 días':'Last 30 days',

  'CONFIGURACIÓN':'SETTINGS',
  'Identidad, carga inicial de datos y estado técnico del sistema.':'Identity, initial data import and system technical status.',
  'Identidad de la comunidad':'Community identity',
  'Datos generales e identidad visual. Los cambios se aplican al login y a la cabecera.':'General information and visual identity. Changes are applied to sign-in and the header.',
  'Nombre oficial':'Official name',
  'Descripción':'Description',
  'Correo de contacto':'Contact email',
  'Dirección':'Address',
  'URL del logo (opcional)':'Logo URL (optional)',
  'Gestión de acceso y parking de la comunidad':'Community access and parking management',

  'Logo':'Logo',
  'Puedes subir una imagen desde tu equipo o utilizar una URL. Se usa en el login y en la cabecera.':'You can upload an image from your device or use a URL. It is used on the sign-in screen and header.',
  'Elegir logo':'Choose logo',
  'Quitar':'Remove',

  'La prioridad sube automáticamente según la cantidad de intentos diarios registrados. El intento inicial cuenta como 1.':'Priority increases automatically according to the number of daily attempts recorded. The initial attempt counts as 1.',
  'Atención desde':'Attention from',
  'Alta desde':'High from',
  'Crítica desde':'Critical from',

  'Puedes elegirlos manualmente o sugerirlos automáticamente a partir del logo.':'You can choose them manually or generate suggestions automatically from the logo.',
  'La sugerencia no se guarda hasta pulsar “Guardar configuración”.':'The suggestion is not saved until you select “Save settings”.',

  'Importación de viviendas y propietarios':'Import properties and owners',
  'Carga inicial o actualización controlada de viviendas, propietarios y correos. La importación siempre muestra una previsualización antes de aplicar cambios.':'Initial import or controlled update of properties, owners and emails. The import always shows a preview before applying changes.',
  'La plantilla puede utilizar Viviendas existentes o crear las que falten si activas esa opción durante la importación. Los cambios se registran en Auditoría.':'The template can use existing properties or create missing ones when that option is enabled during import. Changes are recorded in Audit.',

  'Escanea, comprueba y registra en pocos segundos.':'Scan, check and record in seconds.',

  'Resumen de tus viviendas, vehículos y gestiones.':'Summary of your properties, vehicles and activity.',
  'Vivienda asociada':'Associated property',
  'Ver viviendas':'View properties',
  'Vehículos registrados':'Registered vehicles',
  'Vehículos con slot':'Vehicles with slots',
  'Permanencias autorizadas':'Authorized stays',
  'Solicitudes aprobadas':'Approved requests',
  'Mis propiedades':'My properties',
  'vivienda asociada a tu usuario':'property associated with your account',
  'Avisar permanencia':'Report extended stay',

  'Agrupar por':'Group by',
  'Sin agrupar':'Ungrouped',
  'No tienes incidencias con estos filtros.':'You have no incidents matching these filters.',
  'No tienes solicitudes con estos filtros.':'You have no requests matching these filters.',

  /* Visual QA residuals · Admin / Owner / Control */
  'Acceso asistido':'Assisted access',
  'Generar contraseña temporal':'Generate temporary password',
  'Enviar enlace para crear/restablecer contraseña':'Send password setup/reset link',
  'El método recomendado es enviar a':'The recommended method is to send',
  'un enlace seguro para crear o restablecer su contraseña.':'a secure link to create or reset the password.',
  'Si el propietario necesita ayuda, podés generar una contraseña temporal. Se mostrará una sola vez para comunicarla manualmente y no se enviará por correo.':'If the owner needs assistance, you can generate a temporary password. It will be shown only once so it can be communicated manually and will not be sent by email.',

  'Nuevo vehículo':'New vehicle',
  'Añadir vehículo':'Add vehicle',
  'Editar vehículo':'Edit vehicle',
  'Crear vehículo':'Create vehicle',
  'Revisar y reemplazar':'Review and replace',
  'Matrícula nueva':'New plate',
  'Nueva matrícula habitual':'New main plate',
  'Marca':'Make',
  'Modelo':'Model',
  'Observaciones':'Notes',
  'Tipo':'Type',
  'Vivienda':'Property',
  'Selecciona vivienda':'Select property',
  'Particular':'Private',
  'Empresa':'Company',
  'Alquiler':'Rental',
  'Moto':'Motorcycle',
  'Otro':'Other',

  'Asignación automática de slot:':'Automatic slot assignment:',
  'El slot se asigna automáticamente.':'The slot is assigned automatically.',
  'Se utilizará el primer slot libre de la vivienda. Si los dos están ocupados, el vehículo quedará Desasignado. Las motos no ocupan slot.':'The first available slot for the property will be used. If both slots are occupied, the vehicle will remain Unassigned. Motorcycles do not use a slot.',
  'Al guardar se asignará automáticamente el Slot 1 y se generará su QR.':'When saved, Slot 1 will be assigned automatically and its QR will be generated.',
  'Los dos slots están ocupados: el vehículo quedará Desasignado.':'Both slots are occupied: the vehicle will remain Unassigned.',
  'La moto quedará Activa y no ocupará slot.':'The motorcycle will remain Active and will not use a slot.',

  'Los períodos de matrícula temporal se gestionan desde Temporales. Para cambiar entre moto y vehículo con slot, contacta con administración.':'Temporary plate periods are managed from Temporary plates. To change between a motorcycle and a slotted vehicle, contact the administrator.',

  'Ficha del vehículo':'Vehicle details',
  'Clase / tipo':'Class / type',
  'Solicitudes':'Requests',
  'Expediente de solicitudes asociado a este vehículo.':'Request history associated with this vehicle.',
  'Abrir Solicitudes':'Open Requests',
  'Este vehículo todavía no tiene solicitudes registradas.':'This vehicle does not have any requests yet.',
  'Última actividad':'Last activity',

  'Buscar matrícula':'Search plate',
  'Buscar':'Search',
  'Control de acceso':'Access control',
  'Comprobando el código escaneado.':'Checking the scanned code.',
  'Comprobando QR…':'Checking QR…',
  'Validando vehículo y autorización de acceso.':'Validating vehicle and access authorization.',
  'Volver':'Back',
  'Reintentar cámara':'Retry camera',
  'Leer desde una foto':'Read from a photo',
  'Introducir código':'Enter code',
  'Apunta al QR y mantenlo dentro del recuadro.':'Point at the QR code and keep it inside the frame.',

  'Situación detectada por Control':'Situation detected by Access Control',
  'Registro manual':'Manual entry',
  'Situación':'Situation',
  'Posible abandono':'Possible abandonment',
  'Vehículo inmovilizado':'Immobilized vehicle',
  'Avería prolongada':'Prolonged breakdown',
  'ITV vencida':'Expired vehicle inspection',
  'Fuga / pérdida de líquidos':'Fluid leak or loss',
  'Observación *':'Observation *',
  'Foto / evidencia *':'Photo / evidence *',
  'Obligatoria tanto para una nueva incidencia como para un seguimiento.':'Required for both a new incident and a follow-up.',

  'Mis viviendas':'My properties',
  'Mis vehículos':'My vehicles',
  'ocupados':'occupied',
  'libres':'free',
  'Vehículo':'Vehicle',
  'Sin slot':'No slot',
  'No aplica':'Not applicable',
  'Temporales':'Temporary plates',

  'Solicitar permanencia prolongada':'Request extended stay',
  'La solicitud debe ser aprobada por administración. Una vez aprobada, Control verá que la permanencia está autorizada durante el período indicado.':'The request must be approved by the administrator. Once approved, Access Control will see that the stay is authorized for the specified period.',
  'Fecha inicio':'Start date',
  'Fecha fin prevista':'Expected end date',
  'Motivo de permanencia':'Reason for stay',
  'Detalle del motivo':'Reason details',
  'Detalle del motivo (opcional)':'Reason details (optional)',
  'Viaje prolongado':'Extended trip',
  'Vehículo inmovilizado':'Immobilized vehicle',
  'Enviar solicitud':'Submit request',

  'El vehículo actual quedará de baja. El nuevo quedará registrado sin slot.':'The current vehicle will be deactivated. The new vehicle will be registered without a slot.',
  'El vehículo actual pasará a Baja, su QR quedará revocado y cualquier temporal vigente será anulado. El nuevo vehículo conservará la misma vivienda. Si corresponde, conservará el slot liberado.':'The current vehicle will be Deactivated, its QR will be revoked and any current temporary plate will be cancelled. The new vehicle will remain assigned to the same property and, where applicable, keep the released slot.',

  'Anterior':'Previous',
  'Siguiente':'Next'
};

const PARKING_UI_EN_ATTRIBUTES={
  'Último control QR o búsqueda de matrícula asociado durante la incidencia; no equivale a último seguimiento':'Last QR scan or plate lookup associated with the incident; not the same as the last follow-up',
  'La consulta de último escaneo ha fallado; no significa que no haya controles':'The last-scan query failed; this does not mean there were no controls',
  'Buscar vivienda...':'Search property...',
  'Matrícula, temporal o vivienda...':'Plate, temporary plate or property...',
  'Matrícula, vivienda o tipo...':'Plate, property or type...',
  'Matrícula, vivienda, tipo o descripción...':'Plate, property, type or description...',
  'Matrícula, vivienda, solicitante o tipo...':'Plate, property, requester or type...',
  'Matrícula, vivienda, propietario, incidencia...':'Plate, property, owner, incident...',
  'Nombre, email, acción, entidad o valor...':'Name, email, action, entity or value...',
  'Describe lo observado...':'Describe what you observed...',
  'Describe lo observado en este nuevo intento...':'Describe what you observed during this follow-up...',
  'Qué se hizo, contacto con propietario, observaciones...':'Action taken, contact with owner, notes...',
  'Indica el motivo de la permanencia.':'Enter the reason for the long stay.',
  'Podés agregar un detalle si lo considerás necesario.':'You may add further details if needed.',
  'Buscar en esta sección...':'Search this section...',
  'Buscar en matrículas o vivienda...':'Search plates or property...',
  'Buscar en matrículas o vivienda…':'Search plates or property...'
};

Object.assign(PARKING_UI_EN_EXACT,{
  "Comprobar plantillas sin enviar": "Check templates without sending",
  "Comprobación pendiente.": "Check pending.",
  "Consulta en Resend publicación, remitente y variables sin enviar ni modificar la cola.": "Read publication, sender and variable details from Resend without sending emails or changing the queue.",
  "Esto verifica publicación, nombres de variables y remitente. NO valida el diseño HTML, la fotografía CID, los enlaces finales ni autoriza enviar.": "This checks publishing, variable names and sender. It does NOT validate HTML layout, CID photos, final links or permit sending.",
  "Plantillas publicadas (5 correos)": "Published templates (5 emails)",
  "RESEND · COMPROBACIÓN SEGURA": "RESEND · SAFE CHECK",
  "Comprobando metadatos publicados en Resend, sin enviar correos…": "Checking published Resend metadata without sending email…",
  "Seguridad operativa:": "Operational safety:",
  "Envíos bloqueados según flags consultados": "Email sending blocked according to checked flags",
  "Revisar flags: la configuración no coincide con el modo seguro": "Review flags: settings do not match safe mode",
  "Plantillas Resend:": "Resend templates:"
});
Object.assign(PARKING_UI_EN_EXACT,{
  "Vivienda incluida en el correo:": "Dwelling in the email:",
  "Vivienda vinculada actualmente (referencia):": "Currently associated dwelling (reference only):",
  "El correo muestra la vivienda asociada actualmente. No se ha verificado que esta asociación existiera en la fecha del hecho; la distinción se conserva en los datos y no se modifica el destinatario original.": "The email shows the currently associated dwelling. This link has not been verified as existing at the time of the incident; the data retains that distinction and the original recipient is unchanged.",
  "Existe una vivienda vinculada actualmente, pero no se cumplen las condiciones para incluirla en el correo original. No se atribuye al propietario del hecho.": "A dwelling is currently associated, but the conditions for including it in the original email are not met. No responsibility at the time is inferred.",
  "Motivo registrado al ocurrir el hecho:": "Reason recorded at the time:",
  "La matrícula o el expediente tiene una vivienda vinculada en los datos actuales. No se puede afirmar que esa vinculación existiera al producirse el hecho. El correo mantiene «No identificada» hasta que se acredite la vinculación original.":
    "The plate or case has a dwelling in current records. This does not prove that the association existed at the time of the incident. The email retains Not identified until the original link is verified.",
  "La matrícula figura como no registrada en el motivo original; el vehículo puede tener una vivienda vinculada actualmente. Esto no confirma su situación en la fecha del hecho ni habilita enviar una creación ya cerrada.":
    "The original reason says the plate was not registered, although the vehicle may now have an associated dwelling. This does not prove its status at the time or permit a creation email for a closed case."
});
Object.assign(PARKING_UI_EN_EXACT,{
  "Matrícula de la incidencia:": "Incident plate:",
  "Vivienda del destinatario:": "Recipient's dwelling:",
  "Fecha y hora de registro:": "Registration date and time:",
  "Fecha y hora de cierre:": "Closure date and time:",
  "La matrícula procede del evento original; la vivienda solo se identifica con vinculación histórica verificada.": "The plate comes from the original event; the dwelling is identified only through a verified historical association.",
});

Object.assign(PARKING_UI_EN_EXACT,{
  "Backend de correo desactualizado o contrato incompleto. La previsualización y el envío permanecen bloqueados.": "Email backend is outdated or its contract is incomplete. Preview and sending remain blocked.",
  "La vivienda está corroborada con el responsable original y la asociación actual; NO existe sello histórico inmutable. Puede haber cambios posteriores no registrados.": "The dwelling is corroborated by the original responsible person and current association; there is NO immutable historical seal. Later changes may not be recorded.",
  "Pruebas de correo": "Email tests",
  "Previsualización de correos de incidencia": "Incident email preview",
  "Consulta una incidencia real sin crear registros nuevos ni alterar su cola. La fotografía es privada y solo se muestra a ADMIN.": "Review a real incident without creating records or changing its queue. The private photograph is only shown to ADMIN.",
  "La creación muestra foto y botón «Ver incidencia». El cierre muestra «Ver incidencia» y «Ver PDF». Los enlaces actuales apuntan a la aplicación principal, NO a PRE.": "Creation shows the photo and View incident. Closure shows View incident and View PDF. Links currently point to the main app, NOT staging.",
  "Evento que quieres comprobar": "Event to check",
  "Cargando incidencias…": "Loading incidents…",
  "Actualizar selección": "Refresh selection",
  "Previsualizar sin enviar": "Preview without sending",
  "La prueba todavía no se ha iniciado. No se envían correos al previsualizar.": "The test has not started. Preview does not send emails.",
  "Cargando…": "Loading…",
  "Selecciona un evento…": "Select an event…",
  "Selecciona una incidencia y pulsa «Previsualizar sin enviar».": "Select an incident and press Preview without sending.",
  "Consultando únicamente eventos de incidencia…": "Fetching incident events only…",
  "Preparando vista previa privada. No se enviará correo…": "Preparing private preview. No email will be sent…",
  "No se pudieron cargar las incidencias": "Could not load incidents",
  "Sin imagen incrustada para este evento.": "No embedded image for this event.",
  "Fotografía inicial de la incidencia": "Initial incident photograph",
  "Fotografía original": "Original photograph",
  "Motivo:": "Reason:",
  "Estado actual:": "Current status:",
  "Destinatario original:": "Original recipient:",
  "CC originales:": "Original CC:",
  "Destino del posible correo de prueba:": "Possible test email recipient:",
  "Plantilla:": "Template:",
  "PDF oficial de cierre:": "Official closure PDF:",
  "Disponible": "Available",
  "No disponible o no verificado": "Unavailable or unverified",
  "La vista previa utiliza las mismas variables y evidencia del envío; no confirma que la aplicación principal esté actualizada.": "The preview uses the same variables and evidence as sending; it does not confirm the main app is updated.",
  "Enviar UNA prueba al destinatario autorizado": "Send ONE test to the authorized recipient",
  "Solo después de tu confirmación, sin modificar la cola real.": "Only after your confirmation, without modifying the live queue.",
  "Envío deshabilitado: requiere lista de eventos, autorización independiente y validación de enlaces.": "Sending disabled: an event allowlist, independent approval and verified links are required.",
  "No reintentar: una respuesta incierta exige conciliación manual.": "Do not retry: an uncertain response needs manual reconciliation.",
  "Revisa el correo de prueba:": "Review the test email:",
  "Para confirmar escribe exactamente ENVIAR PRUEBA": "To confirm, type exactly ENVIAR PRUEBA",
  "Resend aceptó el mensaje de prueba para": "Resend accepted the test message for",
  "El correo debe verificarse por separado.": "Email delivery must be verified separately.",
  "Creación": "Creation",
  "Cierre": "Closure",
  "Vista previa:": "Preview:",
  "Sin envío": "No sending",
  "No se enviará correo…": "No email will be sent…",
});

Object.assign(PARKING_UI_EN_EXACT,{
  'Búsqueda global':'Global search',
  'La plantilla puede utilizar viviendas existentes o crear las que falten si activas esa opción durante la importación. Los cambios se registran en Auditoría.':'The template can use existing properties or create missing ones when that option is enabled during import. Changes are recorded in Audit.',
  'Puedes pegar una URL o subir un archivo desde el panel de Logo':'You can paste a URL or upload a file from the Logo panel',
  'Matrícula asociada al QR':'Plate linked to the QR code',
  'Los dos slots están ocupados: el vehículo quedará':'Both slots are occupied: the vehicle will remain',
  'Busca matrículas, viviendas, propietarios, incidencias y solicitudes.':'Search plates, properties, owners, incidents and requests.',
  'Matrículas, viviendas, propietarios, incidencias y solicitudes.':'Plates, properties, owners, incidents and requests.',
  'Abrir':'Open',
  'Solo muestra incoherencias de datos. Los pendientes operativos se gestionan desde Resumen.':'Only data inconsistencies are shown. Operational pending items are managed from Overview.',
  'El vehículo actual pasará a':'The current vehicle will become',
  'Última solicitud:':'Latest request:',
  'PNG, JPG, WEBP o GIF. Máximo 6 MB.':'PNG, JPG, WEBP or GIF. Maximum 6 MB.',
  'Comprobando plataforma, mantenimiento e integraciones.':'Checking platform, maintenance and integrations.',
  'Comprobando sistema…':'Checking system…',
  'Copia automática de la base de datos en Google Drive.':'Automatic database backup to Google Drive.',
  'Último backup':'Latest backup',
  'Abrir último backup':'Open latest backup',
  'Estado real de la aplicación Supabase publicada en GitHub Pages.':'Live status of the Supabase application published on GitHub Pages.',
  'Base de datos, autenticación, RLS y Edge Functions.':'Database, authentication, RLS and Edge Functions.',
  'ROOT técnico':'Technical ROOT',
  'Auditoría histórica':'Historical audit',
  'Auditoría total':'Total audit',
  'Bloquea la aplicación y el escáner para usuarios normales durante el cutover. ROOT conserva el acceso.':'Blocks the application and scanner for regular users during cutover. ROOT retains access.',
  'El cambio queda registrado en Auditoría.':'The change is recorded in Audit.',
  'Ejecutar diagnóstico':'Run diagnostics',
  'Sin comprobación ejecutada.':'No check has been run.',
  'Diagnóstico':'Diagnostics',
  'Comprueba Supabase Auth, RLS, base de datos y Edge Functions. No envía correos ni modifica datos.':'Checks Supabase Auth, RLS, the database and Edge Functions. It does not send email or modify data.',
  'Prueba rápida':'Quick test',
  'Diagnóstico completo':'Full diagnostics',
  'Selecciona una comprobación.':'Select a check.',
  'Llamadas de esta sesión':'Calls in this session',
  'Resumen de llamadas realizadas por este navegador.':'Summary of calls made by this browser.',
  'Ejecutando diagnóstico…':'Running diagnostics…',
  'Las reglas de consistencia no detectaron incidencias.':'The consistency rules found no issues.',
  'Todavía no hay llamadas registradas.':'No calls have been recorded yet.',
  'No hay errores registrados en las últimas operaciones.':'No errors were recorded in recent operations.',
  'Limpiar métricas':'Clear metrics',
  'Éxito':'Success',
  'Últimos errores':'Recent errors',
  'Selecciona al menos un vehículo.':'Select at least one vehicle.',
  'La selección no contiene vehículos con QR activo disponible.':'The selection does not contain vehicles with an active QR available.',
  'Se omitieron vehículos sin QR activo.':'Vehicles without an active QR were skipped.',
  'Colores sugeridos desde el logo.':'Colours suggested from the logo.',
  'Configuración guardada.':'Settings saved.',
  '¿Ejecutar ahora una copia completa de Supabase en Google Drive?':'Run a full Supabase backup to Google Drive now?',
  '¿Activar modo mantenimiento? Los usuarios normales y el escáner quedarán bloqueados hasta que ROOT lo desactive.':'Enable maintenance mode? Regular users and the scanner will remain blocked until ROOT disables it.',
  'Se ejecutarán lotes de 5, 10 y 20 lecturas simultáneas desde este navegador. ¿Continuar?':'Batches of 5, 10 and 20 concurrent reads will run from this browser. Continue?',
  '¿Limpiar las métricas técnicas guardadas en este navegador?':'Clear the technical metrics stored in this browser?',
  'Logo subido. Pulsa “Guardar configuración” para aplicarlo.':'Logo uploaded. Select “Save settings” to apply it.',
  'El logo se quitará al guardar la configuración.':'The logo will be removed when settings are saved.',
  'Colores sugeridos desde el logo. Revísalos y guarda para aplicarlos.':'Colours suggested from the logo. Review and save them to apply the changes.',
  'Últimos 7 días':'Last 7 days',
  'Mes anterior':'Previous month',
  'No hay registros para los filtros seleccionados.':'No records match the selected filters.',
  '← Anterior':'← Previous',
  'Siguiente →':'Next →',
  'Situación:':'Situation:',
  'Matrícula observada:':'Observed plate:',
  'Matrícula asociada al QR:':'Plate linked to the QR code:',
  'Fuga / pérdida':'Leak / loss',
  'Situación detectada':'Detected situation',
  'Vehículo vinculado':'Linked vehicle',
  'Tipo vehículo':'Vehicle type',
  'Estado actual':'Current status',
  'Estado al crear':'Status when created',
  'Estado al solicitar':'Status when requested',
  'Slot actual':'Current slot',
  'Slot origen':'Original slot',
  'Acción de cierre:':'Closing action:',
  'Acción realizada':'Action taken',
  'Acción realizada:':'Action taken:',
  'Ver detalle':'View details',
  'Vehículos relacionados:':'Related vehicles:',
  'No hay incidencias abiertas.':'No open incidents.',
  'No hay incidencias resueltas.':'No resolved incidents.',
  'Selecciona la acción realizada.':'Select the action taken.',
  'Incidencia resuelta y cerrada.':'Incident resolved and closed.',
  'Optimizando fotografía…':'Optimising photo…',
  'Debes adjuntar una fotografía antes de registrar la incidencia.':'You must attach a photo before recording the incident.',
  'Indica la matrícula realmente observada.':'Enter the plate that was actually observed.',
  'La matrícula observada debe ser distinta de la asociada al QR.':'The observed plate must be different from the plate linked to the QR code.',
  'Carga viviendas, propietarios y emails en una única operación. Los usuarios nuevos se crean como PROPIETARIO activo y sin contraseña.':'Import properties, owners and email addresses in one operation. New users are created as active OWNER accounts without a password.',
  'Desactivado: solo actualiza viviendas ya existentes. Activado: da de alta las que no encuentre.':'Disabled: only updates existing properties. Enabled: creates missing properties.',
  'Esta vivienda todavía no tiene vehículos registrados.':'This property does not have any registered vehicles yet.',
  'Contraseña temporal generada.':'Temporary password generated.',
  'Copiala ahora. No quedará visible después de cerrar esta pantalla.':'Copy it now. It will no longer be visible after this screen is closed.',
  'Uno, dos o tres perfiles. ADMIN + CONTROL requiere también PROPIETARIO.':'One, two or three profiles. ADMIN + ACCESS CONTROL also requires OWNER.',
  'La moto quedará':'The motorcycle will remain',
  'Al guardar se asignará automáticamente el':'When saved, the following will be assigned automatically:',
  'Los dos slots están ocupados. El vehículo quedará':'Both slots are occupied. The vehicle will remain',
  'Este vehículo no tiene un QR válido. Debe estar Activo y con QR Activo.':'This vehicle does not have a valid QR code. It must be Active with an Active QR code.',
  'Contraseña copiada.':'Password copied.',
  'No se pudo copiar automáticamente.':'It could not be copied automatically.',
  'Selecciona entre uno y tres perfiles.':'Select between one and three profiles.',
  'ADMIN + CONTROL requiere también PROPIETARIO.':'ADMIN + ACCESS CONTROL also requires OWNER.',
  'Datos guardados.':'Data saved.',
  'Las motos se controlan por matrícula y no utilizan QR.':'Motorcycles are checked by plate and do not use QR codes.',
  'El QR anterior dejará de ser válido. ¿Continuar?':'The previous QR code will no longer be valid. Continue?',
  'El QR anterior dejará de ser válido. ¿Generar uno nuevo?':'The previous QR code will no longer be valid. Generate a new one?',
  'El QR quedará revocado y dejará de autorizar accesos. ¿Continuar?':'The QR code will be revoked and will no longer authorize access. Continue?',
  'Desasignado: registrado sin slot y sin QR.':'Unassigned: registered without a slot or QR code.',
  'Suspendido/Baja: sin slot y sin QR asignado. La vuelta al circuito requiere una solicitud de activación aprobada.':'Suspended/Deactivated: no slot or QR code assigned. Returning to the access process requires an approved activation request.',
  'Las motos no ocupan slot y se controlan por matrícula.':'Motorcycles do not use a slot and are checked by plate.',
  'Motivo:':'Reason:',
  'Resolución:':'Resolution:',
  'EXPEDIENTE DE SOLICITUDES':'REQUEST CASE',
  'Ver ficha del vehículo':'View vehicle details',
  'No hay solicitudes abiertas para este vehículo.':'There are no open requests for this vehicle.',
  'Todavía no hay solicitudes resueltas.':'There are no resolved requests yet.',
  'Observaciones de resolución (opcional):':'Resolution notes (optional):',
  'Motivo del rechazo (opcional):':'Rejection reason (optional):',
  '¿Rechazar esta solicitud? No se modificará el vehículo.':'Reject this request? The vehicle will not be modified.',
  'Solicitud rechazada.':'Request rejected.',
  '⌕ BUSCAR MATRÍCULA':'⌕ SEARCH PLATE',
  '! INCIDENCIAS ABIERTAS':'! OPEN INCIDENTS',
  '▣ ESCANEAR QR':'▣ SCAN QR',
  '+ REGISTRAR INCIDENCIA':'+ RECORD INCIDENT',
  'No se pudo iniciar la cámara en directo. Revisa el permiso del navegador o usa “Leer desde una foto”.':'The live camera could not be started. Check the browser permission or use “Read from a photo”.',
  'Al registrar el seguimiento se reevaluará el evento completo. Si la matrícula observada corresponde a otro vehículo, las incidencias existentes recibirán seguimiento y las patas nuevas se crearán como incidencias nuevas.':'Recording the follow-up will re-evaluate the entire event. If the observed plate belongs to another vehicle, existing incidents will receive a follow-up and new branches will be created as new incidents.',
  'Temporal vigente:':'Current temporary plate:',
  'La fotografía del seguimiento es obligatoria.':'A follow-up photo is required.',
  '7 días':'7 days',
  '30 días':'30 days',
  'Estado vehículo':'Vehicle status',
  'Este QR no está disponible.':'This QR code is not available.',
  'Los períodos de matrícula temporal se gestionan desde':'Temporary plate periods are managed from',
  'Se asignará automáticamente el':'The following will be assigned automatically:',
  'Mínimo 8 caracteres, con una letra y un número.':'Minimum 8 characters, including one letter and one number.',
  'No tienes viviendas asignadas.':'You have no assigned properties.',
  'No hay vehículos que coincidan con los filtros.':'No vehicles match the filters.',
  'Ver fotografía':'View photo',
  'No tienes viviendas asociadas.':'You have no associated properties.',
  'Vehículo actualizado.':'Vehicle updated.',
  'No hay viviendas activas disponibles.':'There are no active properties available.',
  'Vehículo dado de baja.':'Vehicle deactivated.',
  'Ya existe una solicitud abierta de este tipo.':'An open request of this type already exists.',
  'Este vehículo no está en un estado que permita solicitar activación.':'This vehicle is not in a status that allows an activation request.',
  'Este vehículo no puede ocupar un slot.':'This vehicle cannot use a slot.',
  'Slot liberado.':'Slot released.',
  'Vehículo reemplazado.':'Vehicle replaced.',
  'Ya existe una solicitud de permanencia abierta para este vehículo.':'An open extended-stay request already exists for this vehicle.',
  'Para Otro tenés que indicar el detalle del motivo.':'For Other, you must enter the reason details.',
  'La fecha fin no puede ser anterior a la fecha inicio.':'The end date cannot be earlier than the start date.',
  'Solicitud de permanencia enviada a administración.':'Extended-stay request sent to the administrator.',
  'Datos actualizados.':'Details updated.',
  'Contraseña actualizada.':'Password updated.',
  'Selecciona una vivienda para añadir el vehículo.':'Select a property before adding the vehicle.',
  'Anular':'Cancel',
  'Nueva fecha hasta':'New end date',
  'Observación (opcional)':'Note (optional)',
  'Confirmar prórroga':'Confirm extension',
  'TEMPORAL VIGENTE':'CURRENT TEMPORARY PLATE',
  'Abrir solicitud':'Open request',
  'Abrir incidencia':'Open incident',
  'Motivo de la prórroga':'Reason for extension',
  'Período guardado.':'Period saved.',
  'Temporal prorrogado.':'Temporary plate period extended.',
  'Período anulado.':'Period cancelled.'
});

function uiTranslateDynamic(text){
  let value=String(text??'').replace(/＋/g,'+');
  value=value.replace(/^Descargar ZIP \((\d+)\)$/, 'Download ZIP ($1)');
  value=value.replace(/^Seleccionar incidencia (.+)$/, 'Select incident $1');
  value=value.replace(/^Preparando (\d+)\/(\d+)…$/, 'Preparing $1/$2…');
  value=value.replace(/^¿Descargar (\d+) informes seleccionados en un ZIP\?$/, 'Download $1 selected reports in a ZIP?');
  value=value.replace(/^ZIP preparado: (\d+) informes; (\d+) no disponibles\.$/, 'ZIP ready: $1 reports; $2 unavailable.');
  value=value.replace(/^Subiendo (\d+) de 5 fotografías…$/, 'Uploading $1 of 5 photos…');
  value=value.replace(/^(\d+) de 5 fotografías listas para registrar\.$/, '$1 of 5 photos ready to submit.');
  value=value.replace(/^Quitar foto (\d+)$/, 'Remove photo $1');
  value=value.replace(/^Reglas guardadas como versión (\d+)\.$/, 'Rules saved as version $1.');

  const exact=PARKING_UI_EN_EXACT[value.trim()];
  if(exact!==undefined)return exact;

  value=value.replace(
    /^Mostrando (\d+) de (\d+)$/,
    'Showing $1 of $2'
  );

  value=value.replace(
    /^Mostrando (\d+)–(\d+) de (\d+)$/,
    'Showing $1–$2 of $3'
  );

  value=value.replace(
    /^Página (\d+) de (\d+) · (.+) de (\d+)$/,
    'Page $1 of $2 · $3 of $4'
  );

  value=value.replace(
    /^(\d+) slots ocupados$/,
    '$1 slots occupied'
  );

  value=value.replace(
    /^(\d+)\/2 slots ocupados$/,
    '$1/2 slots occupied'
  );

  value=value.replace(
    /^(\d+) libres$/,
    '$1 free'
  );

  value=value.replace(
    /^(\d+) libre$/,
    '$1 free'
  );

  value=value.replace(
    /^(\d+) vehículos$/,
    '$1 vehicles'
  );

  value=value.replace(
    /^(\d+) registradas$/,
    '$1 registered'
  );

  value=value.replace(
    /^(\d+) registrados$/,
    '$1 registered'
  );

  value=value.replace(
    /^(\d+) libres de (\d+)$/,
    '$1 free of $2'
  );

  value=value.replace(
    /^= (\d+) vs\. 30 días anteriores$/,
    '= $1 vs. previous 30 days'
  );

  value=value.replace(
    /^([+-]?\d+) vs\. 30 días anteriores$/,
    '$1 vs. previous 30 days'
  );

  value=value.replace(
    /^(\d+) motos activas$/,
    '$1 active motorcycles'
  );

  value=value.replace(
    /^(\d+) incidencia\(s\)$/,
    '$1 incident(s)'
  );

  value=value.replace(
    /^(\d+) solicitud\(es\)$/,
    '$1 request(s)'
  );

  value=value.replace(
    /^(\d+) intento\(s\)$/,
    '$1 attempt(s)'
  );

  value=value.replace(
    /^Bloque (.+)$/,
    'Block $1'
  );

  value=value.replace(
    /^Desde (.+)$/,
    'From $1'
  );

  value=value.replace(
    /^Vigente hasta (.+)$/,
    'Valid until $1'
  );

  value=value.replace(
    /^Temporal vigente hasta (.+) · habitual (.+)$/,
    'Temporary plate valid until $1 · main plate $2'
  );

  value=value.replace(
    /^Solicitud abierta: (.+)$/,
    'Open request: $1'
  );

  value=value.replace(
    /^(\d+) expedientes? · (\d+) incidencias?$/,
    '$1 cases · $2 incidents'
  );

  value=value.replace(
    /^(\d+) expedientes? · (\d+) solicitudes?$/,
    '$1 cases · $2 requests'
  );

  value=value.replace(
    /^Página (\d+) de (\d+) · (\d+) registros$/,
    'Page $1 of $2 · $3 records'
  );

  value=value.replace(
    /^Página (\d+) de (\d+) · (\d+) registro$/,
    'Page $1 of $2 · $3 record'
  );

  value=value.replace(
    /^(\d+) expediente$/,
    '$1 case'
  );

  value=value.replace(
    /^(\d+) expedientes$/,
    '$1 cases'
  );

  value=value.replace(
    /^(\d+) incidencias$/,
    '$1 incidents'
  );

  value=value.replace(
    /^(\d+) solicitudes$/,
    '$1 requests'
  );

  value=value.replace(
    /^(\d+) viviendas?$/,
    '$1 properties'
  );

  value=value.replace(
    /^(\d+) vehículos registrados$/,
    '$1 registered vehicles'
  );

  value=value.replace(
    /^(\d+) slots libres$/,
    '$1 free slots'
  );

  value=value.replace(
    /^(\d+) solicitudes en total$/,
    '$1 total requests'
  );

  value=value.replace(
    /^(\d+) incidencias asociadas$/,
    '$1 associated incidents'
  );

  value=value.replace(
    /^(\d+) viviendas asignadas$/,
    '$1 assigned properties'
  );

  value=value.replace(
    /^Acceso de (.+)$/,
    'Access for $1'
  );

  value=value.replace(
    /^Viviendas asignadas(.*)$/,
    'Assigned properties$1'
  );

  value=value.replace(
    /^(.+)\s+¿Confirmar operación\?$/,
    '$1 Confirm operation?'
  );

  value=value.replace(
    /^REEMPLAZO DE VEHÍCULO\s+Anterior: (.+) → Baja\s+Nuevo: (.+)\s+(.+)\s+(.+)\s+¿Confirmar\?$/,
    'VEHICLE REPLACEMENT Previous: $1 → Deactivated New: $2 $3 $4 Confirm?'
  );

  value=value.replace(
    /^(.+)\s+¿Confirmar\?$/,
    '$1 Confirm?'
  );

  value=value.replace(
    /^(.+) vehículo\(s\) actualizados\.$/,
    '$1 vehicle(s) updated.'
  );

  value=value.replace(
    /^(.+)\. Se registrará en Auditoría\. ¿Continuar\?$/,
    '$1. The action will be recorded in Audit. Continue?'
  );

  value=value.replace(
    /^Vehículo reemplazado por (.+)\.$/,
    'Vehicle replaced with $1.'
  );

  value=value.replace(
    /^Vehículo (.+)\.$/,
    'Vehicle $1.'
  );

  value=value.replace(
    /^¿Cerrar todas las sesiones activas de (.+)\?$/,
    'Sign out all active sessions for $1?'
  );

  value=value.replace(
    /^¿Enviar a (.+) un enlace para crear\/restablecer su contraseña\?$/,
    'Send $1 a link to create or reset their password?'
  );

  value=value.replace(
    /^¿Generar una contraseña temporal para (.+)\?\s+La contraseña actual dejará de ser válida\.$/,
    'Generate a temporary password for $1? The current password will no longer be valid.'
  );

  value=value.replace(
    /^Importación completada: (.+)$/,
    'Import completed: $1'
  );

  value=value.replace(
    /^(.+)\.\s+(.+)\s+Objetivo: (.+)\.\s+¿Confirmar y cerrar la incidencia\?$/,
    '$1. $2 Target: $3. Confirm and close the incident?'
  );

  value=value.replace(
    /^Ya existe una incidencia abierta equivalente:\s+(.+)\s+¿Registrar el intento de hoy como seguimiento\?$/,
    'An equivalent open incident already exists: $1 Record today’s attempt as a follow-up?'
  );

  value=value.replace(
    /^(.+) de (.+)\.\s+(.+)\s+¿Continuar\?$/,
    '$1 for $2. $3 Continue?'
  );

  value=value.replace(
    /^El Slot (.+) está asignado a (.+)\. ¿Liberarlo y asignarlo a (.+)\? El vehículo anterior quedará Desasignado y no se transferirá su QR\.$/,
    'Slot $1 is assigned to $2. Release it and assign it to $3? The previous vehicle will become Unassigned and its QR code will not be transferred.'
  );

  value=value.replace(
    /^¿Liberar el Slot (.+) de (.+)\? El vehículo quedará en reserva y conservará su QR, sin autorización de estacionamiento\.$/,
    'Release Slot $1 from $2? The vehicle will remain on reserve with its QR, but without parking authorization.'
  );

  value=value.replace(
    /^¿Confirmar el reemplazo de (.+) por (.+)\?$/,
    'Confirm replacement of $1 with $2?'
  );

  value=value.replace(
    /^Prorrogar (.+) hasta (.+)\. ¿Continuar\?$/,
    'Extend $1 until $2. Continue?'
  );

  value=value.replace(
    /^¿Anular el período (.+) del (.+) al (.+)\?$/,
    'Cancel the $1 period from $2 to $3?'
  );

  value=value.replace(
    /^Se muestran las (.+) más recientes de (.+)\.$/,
    'Showing the $1 most recent of $2.'
  );

  value=value.replace(
    /^Vehículos relacionados \((.+)\):$/,
    'Related vehicles ($1):'
  );

  value=value.replace(
    /^(.+) incidencias en este intento$/,
    '$1 incidents in this attempt'
  );

  value=value.replace(
    /^(.+) simultáneas$/,
    '$1 concurrent'
  );

  value=value.replace(
    /^Últimas (.+) operaciones conservadas en este dispositivo$/,
    'Last $1 operations stored on this device'
  );

  value=value.replace(
    /^(.+) llamada(.+) · media (.+) ms · P95 (.+) ms · máx\. (.+) ms (.+)$/,
    '$1 call$2 · average $3 ms · P95 $4 ms · max. $5 ms $6'
  );

  value=value.replace(
    /^(.+) fila(.+) válida(.+)$/,
    '$1 valid row$2$3'
  );

  value=value.replace(
    /^Buscar en (.+)$/,
    'Search $1'
  );

  value=value.replace(
    /^(.+) slot · (.+)$/,
    '$1 slot · $2'
  );

  value=value.replace(
    /^(.+) incidencia(.+)$/,
    '$1 incident$2'
  );

  value=value.replace(
    /^(.+) solicitud(.+)$/,
    '$1 request$2'
  );

  value=value.replace(
    /^(\d+)\/2 ocupados · (\d+) libres$/,
    '$1/2 occupied · $2 free'
  );

  value=value.replace(
    /^(\d+) vivienda asociada a tu usuario$/,
    '$1 property associated with your account'
  );

  value=value.replace(
    /^(\d+) viviendas asociadas a tu usuario$/,
    '$1 properties associated with your account'
  );

  value=value.replace(
    /^Reemplazar vehículo · (.+)$/,
    'Replace vehicle · $1'
  );

  value=value.replace(
    /^Solicitar permanencia prolongada · (.+)$/,
    'Request extended stay · $1'
  );

  value=value.replace(
    /^Ficha del vehículo · (.+)$/,
    'Vehicle details · $1'
  );

  value=value.replace(
    /^Incidencias abiertas \((\d+)\)$/,
    'Open incidents ($1)'
  );

  value=value.replace(
    /^(\d+) con slot · (\d+) motos$/,
    '$1 with slots · $2 motorcycles'
  );

  value=value.replace(
    /^CONTROL · PROPIETARIO$/,
    'Access control · Owner'
  );

  value=value.replace(
    /^PROPIETARIO$/,
    'Owner'
  );

  value=value.replace(
    /^CONTROL$/,
    'Access control'
  );

  return value;
}

const parkingI18nTextState=new WeakMap();
const parkingI18nAttributeState=new WeakMap();

function parkingDictionaryPairs(){
  const pairs=[];
  const visit=(es,en)=>{
    for(const key of Object.keys(es||{})){
      if(
        es[key] &&
        typeof es[key]==='object' &&
        !Array.isArray(es[key])
      ){
        visit(es[key],en?.[key]);
        continue;
      }
      if(typeof en?.[key]==='string'){
        pairs.push([en[key],String(es[key])]);
      }
    }
  };
  visit(PARKING_I18N.es,PARKING_I18N.en);
  Object.entries(PARKING_UI_EN_EXACT).forEach(([es,en])=>{
    pairs.push([en,es]);
  });
  return pairs.sort((a,b)=>b[0].length-a[0].length);
}

const PARKING_UI_ES_REVERSE=new Map(parkingDictionaryPairs());

function uiTranslateToSpanish(text){
  const value=String(text??'');
  return PARKING_UI_ES_REVERSE.get(value.trim())??value;
}

function uiText(text){
  const value=String(text??'');
  return currentLanguage()==='en'
    ? uiTranslateDynamic(value)
    : uiTranslateToSpanish(value);
}

const PARKING_NATIVE_DIALOGS=typeof window==='undefined'
  ? {}
  : {
      alert:window.alert?.bind(window),
      confirm:window.confirm?.bind(window),
      prompt:window.prompt?.bind(window)
    };

function uiAlert(message){
  return PARKING_NATIVE_DIALOGS.alert?.(uiText(message));
}

function uiConfirm(message){
  return PARKING_NATIVE_DIALOGS.confirm?.(uiText(message));
}

function uiPrompt(message,defaultValue=''){
  return PARKING_NATIVE_DIALOGS.prompt?.(
    uiText(message),
    defaultValue
  );
}

if(typeof window!=='undefined'){
  window.alert=uiAlert;
  window.confirm=uiConfirm;
  window.prompt=uiPrompt;
}

function translateUiTextNode(node){
  if(!node || node.nodeType!==Node.TEXT_NODE)return;

  const current=node.nodeValue||'';
  const trimmed=current.trim();
  if(!trimmed)return;

  if(currentLanguage()!=='en'){
    const saved=parkingI18nTextState.get(node);
    if(!saved)return;
    const original=saved.original;
    const prefix=current.match(/^\s*/)?.[0]||'';
    const suffix=current.match(/\s*$/)?.[0]||'';
    const restored=uiTranslateToSpanish(original);
    if(restored!==trimmed)node.nodeValue=prefix+restored+suffix;
    parkingI18nTextState.delete(node);
    return;
  }

  const saved=parkingI18nTextState.get(node);
  if(saved && trimmed===saved.translated)return;

  const original=trimmed;
  const translated=uiTranslateDynamic(original);
  if(translated===original)return;
  parkingI18nTextState.set(node,{original,translated});

  const prefix=current.match(/^\s*/)?.[0]||'';
  const suffix=current.match(/\s*$/)?.[0]||'';
  node.nodeValue=prefix+translated+suffix;
}

function translateUiElement(el){
  if(!el || el.nodeType!==Node.ELEMENT_NODE)return;

  if(el.tagName==='OPTION'){
    if(!el.hasAttribute('value')){
      el.setAttribute(
        'value',
        el.textContent.trim()
      );
    }
  }

  const savedAttributes=parkingI18nAttributeState.get(el)||{};

  for(const attr of [
    'placeholder',
    'title',
    'aria-label'
  ]){
    const value=el.getAttribute(attr);

    if(!value)continue;

    if(currentLanguage()!=='en'){
      if(!savedAttributes[attr])continue;
      const original=savedAttributes[attr];
      el.setAttribute(attr,uiTranslateToSpanish(original));
      continue;
    }

    const original=savedAttributes[attr]??value;

    const translated=
      PARKING_UI_EN_ATTRIBUTES[original] ??
      PARKING_UI_EN_EXACT[original] ??
      uiTranslateDynamic(original);

    if(translated!==value){
      savedAttributes[attr]=original;
      el.setAttribute(
        attr,
        translated
      );
    }
  }

  parkingI18nAttributeState.set(el,savedAttributes);

  const responsiveLabel=el.getAttribute('data-label');
  if(responsiveLabel){
    if(currentLanguage()==='en'){
      el.setAttribute(
        'data-i18n-label',
        uiTranslateDynamic(responsiveLabel)
      );
    }else{
      el.removeAttribute('data-i18n-label');
    }
  }

  for(const child of [...el.childNodes]){
    if(child.nodeType===Node.TEXT_NODE){
      translateUiTextNode(child);
    }
  }
}

function translateRenderedUi(root=document){
  if(root.nodeType===Node.ELEMENT_NODE){
    translateUiElement(root);
  }

  const container=
    root.querySelectorAll
      ? root
      : document;

  container
    .querySelectorAll('*')
    .forEach(translateUiElement);
}

let parkingI18nObserver=null;

function startParkingI18nObserver(){
  if(parkingI18nObserver)return;

  translateRenderedUi(document);

  parkingI18nObserver=
    new MutationObserver(mutations=>{
      for(const mutation of mutations){
        for(const node of mutation.addedNodes){
          if(node.nodeType===Node.TEXT_NODE){
            translateUiTextNode(node);
            continue;
          }

          if(node.nodeType===Node.ELEMENT_NODE){
            translateRenderedUi(node);
          }
        }

        if(
          mutation.type==='characterData' &&
          mutation.target
        ){
          translateUiTextNode(
            mutation.target
          );
        }
      }
    });

  parkingI18nObserver.observe(
    document.body,
    {
      subtree:true,
      childList:true,
      characterData:true
    }
  );
}

// Inicio propietario: acción por vivienda para intercambiar QR permanentes.
PARKING_I18N.es.ownerSwap={
  action:'Cambiar coche de plaza',
  title:'Cambiar qué coche aparca',
  close:'Cancelar',
  help:'Solo coches ya registrados en esta vivienda. Elige el que está en reserva y después la plaza que va a ocupar.',
  none:'No hay coches registrados en reserva. Añade primero el otro coche en esta vivienda.',
  noReserveHelp:'Para cambiar de coche, añade primero el coche que falta. No se utiliza matrícula temporal.',
  onReserve:'Sin plaza · en reserva',
  reserveOne:'1 coche en reserva',
  reserveCount:'{count} coches en reserva',
  chooseCar:'¿Qué coche quieres que aparque?',
  chooseSlot:'¿En qué plaza va a aparcar?',
  occupied:'La ocupa {plate}',
  free:'Libre',
  review:'3. Comprueba cómo quedarán las plazas',
  before:'Antes',
  after:'Después',
  outgoing:'El coche {plate} pasará a reserva y NO podrá aparcar hasta tener plaza.',
  noOutgoing:'La plaza estaba libre. No se retirará ningún coche.',
  qrUnchanged:'Cada coche conserva su QR original. No se intercambian ni se regeneran códigos.',
  agree:'He comprobado las matrículas y entiendo qué coche podrá aparcar y cuál quedará en reserva.',
  selectCarAndSlot:'Selecciona un coche y después una plaza para ver el resultado antes de confirmar.',
  confirmExchange:'Confirmar cambio de coche',
  confirmFree:'Confirmar asignación de plaza',
  saving:'Comprobando y guardando…',
  done:'Plazas actualizadas: {plate} ya ocupa la plaza elegida.',
  changed:'La situación de esta vivienda cambió. Se ha actualizado Inicio; revisa de nuevo antes de confirmar.',
  uncertain:'No se pudo confirmar el resultado. Revisa Inicio antes de volver a intentarlo; no se repetirá automáticamente.'
};
PARKING_I18N.en.ownerSwap={
  action:'Change parked car',
  title:'Change which car may park',
  close:'Cancel',
  help:'Only cars already registered to this property. Select the reserved car and then the parking slot it will occupy.',
  none:'There is no registered reserve car. Add the other car to this property first.',
  noReserveHelp:'To change cars, first add the new car to this property. Do not use a temporary plate.',
  onReserve:'No slot · on reserve',
  reserveOne:'1 car on reserve',
  reserveCount:'{count} cars on reserve',
  chooseCar:'Which car do you want to park?',
  chooseSlot:'Which parking slot will it take?',
  occupied:'Occupied by {plate}',
  free:'Free',
  review:'3. Check how the slots will look',
  before:'Before',
  after:'After',
  outgoing:'Car {plate} will move to reserve and CANNOT park until it has a slot.',
  noOutgoing:'This slot was free. No car will be removed.',
  qrUnchanged:'Each car keeps its original QR. Codes are never swapped or regenerated.',
  agree:'I checked both plates and understand which car can park and which is on reserve.',
  selectCarAndSlot:'Select a car, then a slot to see what will happen before confirming.',
  confirmExchange:'Confirm car change',
  confirmFree:'Confirm slot assignment',
  saving:'Checking and saving…',
  done:'Slots updated: {plate} now occupies the selected slot.',
  changed:'This property changed while you were reviewing. Home has been refreshed; check again before confirming.',
  uncertain:'The outcome could not be confirmed. Check Home before trying again; the action will not be retried automatically.'
};

PARKING_I18N.es.ownerIncidentCase={
  noPhotos:'No hay fotografías disponibles.',
  title:'EXPEDIENTE DE INCIDENCIA',
  defaultType:'Incidencia',
  close:'Cerrar detalle',
  home:'Vivienda',
  registeredAt:'Fecha de registro',
  vehicle:'Vehículo',
  identityOrigin:'Identificación y origen',
  identification:'Identificación',
  origin:'Origen',
  situation:'Situación',
  plateMode:'Matrícula',
  factsEyebrow:'REGISTRO INICIAL',
  facts:'Hechos registrados',
  noDescription:'Sin descripción.',
  initialPhotos:'Evidencias iniciales',
  initialEvidence:'Evidencia inicial',
  evolution:'EVOLUCIÓN',
  followups:'Seguimientos',
  attempt:'Intento',
  observedPlate:'Matrícula observada',
  noObservation:'Sin observación',
  followupEvidence:'Evidencia seguimiento',
  noFollowups:'No hay seguimientos registrados.',
  resolution:'RESOLUCIÓN',
  noAction:'Sin actuación',
  closed:'Cerrada',
  dateTime:'Fecha y hora',
  currentVehicle:'Estado actual del vehículo',
  vehicleType:'Tipo de vehículo',
  currentState:'Estado actual',
  currentQr:'QR actual',
  noInformation:'No informado',
  documents:'Documentos',
  documentHelp:'Puedes consultar el documento de esta incidencia.',
  finalPdf:'Descargar PDF final',
  previewPdf:'Abrir PDF provisional',
  preparingPdf:'Preparando el PDF provisional…',
  downloadPreview:'Descargar PDF provisional',
  previewTitle:'Vista previa del PDF provisional',
  pdfMissing:'No se pudo generar el PDF provisional.',
  pdfError:'No se pudo abrir el PDF.',
  photoError:'No se pudo generar el PDF: alguna fotografía no está disponible.'
};
PARKING_I18N.en.ownerIncidentCase={
  noPhotos:'No photos are available.',
  title:'INCIDENT RECORD',
  defaultType:'Incident',
  close:'Close details',
  home:'Property',
  registeredAt:'Date recorded',
  vehicle:'Vehicle',
  identityOrigin:'Identification and source',
  identification:'Identification',
  origin:'Source',
  situation:'Situation',
  plateMode:'License plate',
  factsEyebrow:'INITIAL REPORT',
  facts:'Recorded facts',
  noDescription:'No description.',
  initialPhotos:'Initial evidence',
  initialEvidence:'Initial evidence photo',
  evolution:'TIMELINE',
  followups:'Follow-ups',
  attempt:'Attempt',
  observedPlate:'Observed plate',
  noObservation:'No observation',
  followupEvidence:'Follow-up photo',
  noFollowups:'No follow-ups recorded.',
  resolution:'RESOLUTION',
  noAction:'No action',
  closed:'Closed',
  dateTime:'Date and time',
  currentVehicle:'Current vehicle status',
  vehicleType:'Vehicle type',
  currentState:'Current status',
  currentQr:'Current QR',
  noInformation:'Not provided',
  documents:'Documents',
  documentHelp:'You can view this incident document.',
  finalPdf:'Download final PDF',
  previewPdf:'Open draft PDF',
  preparingPdf:'Preparing the draft PDF…',
  downloadPreview:'Download draft PDF',
  previewTitle:'Draft PDF preview',
  pdfMissing:'Could not generate the draft PDF.',
  pdfError:'Could not open the PDF.',
  photoError:'Could not generate the PDF: a photo is unavailable.'
};

function i18nGet(object,path){
  return String(path||'')
    .split('.')
    .reduce((value,key)=>value&&value[key],object);
}

function detectParkingLanguage(){
  try{
    const saved=localStorage.getItem(PARKING_LANGUAGE_KEY);
    if(saved==='es'||saved==='en')return saved;
  }catch(_e){}

  const browser=String(
    navigator.languages?.[0]||
    navigator.language||
    ''
  ).toLowerCase();

  return browser.startsWith('en')?'en':'es';
}

let PARKING_LANGUAGE=detectParkingLanguage();

function currentLanguage(){
  return PARKING_LANGUAGE;
}

function t(key,params={}){
  let value=
    i18nGet(PARKING_I18N[PARKING_LANGUAGE],key) ??
    i18nGet(PARKING_I18N.es,key) ??
    key;

  value=String(value);

  Object.entries(params||{}).forEach(([name,replacement])=>{
    value=value.replaceAll(`{${name}}`,String(replacement??''));
  });

  return value;
}

function translateStatus(value){
  const raw=String(value??'');
  return t(`status.${raw}`)===`status.${raw}`
    ? raw
    : t(`status.${raw}`);
}

function translateRole(value){
  const raw=String(value??'').toUpperCase();
  return t(`roles.${raw}`)===`roles.${raw}`
    ? value
    : t(`roles.${raw}`);
}

function setParkingLanguage(language,{reload=false}={}){
  if(language!=='es'&&language!=='en')return false;

  PARKING_LANGUAGE=language;

  try{
    localStorage.setItem(
      PARKING_LANGUAGE_KEY,
      language
    );
  }catch(_e){}

  document.documentElement.lang=language;

  if(reload){
    location.reload();
    return true;
  }

  translateRenderedUi(document);
  bindLanguageSelectors(document);
  window.dispatchEvent(
    new CustomEvent(
      'parking:languagechange',
      {detail:{language}}
    )
  );

  return true;
}

function languageSelectorHtml(className='language-switch'){
  const lang=currentLanguage();

  return `<div class="${className}" role="group" aria-label="${esc(t('language.selector'))}">
    <button type="button" class="secondary compact language-option ${lang==='es'?'active':''}" data-language="es" aria-pressed="${lang==='es'}">🇪🇸 ES</button>
    <button type="button" class="secondary compact language-option ${lang==='en'?'active':''}" data-language="en" aria-pressed="${lang==='en'}">🇬🇧 EN</button>
  </div>`;
}

function bindLanguageSelectors(root=document){
  root.querySelectorAll('[data-language]').forEach(button=>{
    button.onclick=()=>{
      setParkingLanguage(button.dataset.language);
    };
    const active=button.dataset.language===currentLanguage();
    button.classList.toggle('active',active);
    button.setAttribute('aria-pressed',String(active));
  });
}

document.documentElement.lang=currentLanguage();

function initializeParkingI18nUi(){
  if(document.body){
    startParkingI18nObserver();
    return;
  }

  document.addEventListener(
    'DOMContentLoaded',
    startParkingI18nObserver,
    {once:true}
  );
}

initializeParkingI18nUi();
const state={token:localStorage.getItem('parking_token')||'',user:null,view:'',cache:{bootstrap:{settings:(typeof INITIAL_PUBLIC_SETTINGS!=='undefined'&&INITIAL_PUBLIC_SETTINGS)||{}}},scanResult:null,scanner:null,libs:{},navSeq:0};
const APP_FRONTEND_VERSION=location.pathname.includes('/preproduccion/')?'2.0.0-preprod.4':'2.0.0';
function appSettings(){return state.cache?.bootstrap?.settings||{}}
function appDisplayName(){return appSettings().NombreOficial||'Parking Comunidad'}
function appDescription(){return appSettings().Descripcion||appSettings().NombreCorto||'Gestión de acceso y parking de la comunidad'}
function appLogoUrl(){return appSettings().LogoUrl||''}
function appBrandHtml(compact=false){const logo=appLogoUrl(),name=appDisplayName();return `<span class="brand-identity ${compact?'compact':''}">${logo?`<img class="brand-logo" src="${esc(logo)}" alt="" onerror="this.style.display='none';this.nextElementSibling.style.display='grid'"><span class="brand-fallback" style="display:none">P</span>`:`<span class="brand-fallback">P</span>`}<span class="brand-name">${esc(name)}</span></span>`}
function applyParkingSettings(settings){
  settings=settings||{};const root=document.documentElement;
  if(settings.ColorPrincipal)root.style.setProperty('--brand',settings.ColorPrincipal);
  if(settings.ColorSecundario)root.style.setProperty('--dark',settings.ColorSecundario);
  if(settings.ColorAcento)root.style.setProperty('--accent',settings.ColorAcento);
  document.title=settings.NombreOficial||'Parking Comunidad';
  const logo=String(settings.LogoUrl||'').trim();
  if(logo){
    let favicon=document.querySelector('link[data-parking-favicon]');
    if(!favicon){favicon=document.createElement('link');favicon.rel='icon';favicon.dataset.parkingFavicon='1';document.head.appendChild(favicon)}
    favicon.href=logo;
    let apple=document.querySelector('link[data-parking-apple-icon]');
    if(!apple){apple=document.createElement('link');apple.rel='apple-touch-icon';apple.dataset.parkingAppleIcon='1';document.head.appendChild(apple)}
    apple.href=logo;
  }else{
    document.querySelector('link[data-parking-favicon]')?.remove();
    document.querySelector('link[data-parking-apple-icon]')?.remove();
  }
}
function renderMaintenanceScreen(publicState={}){
  const maintenance=publicState.maintenance||{},settings=Object.assign({},window.INITIAL_PUBLIC_SETTINGS||{},publicState.settings||{});
  applyParkingSettings(settings);
  const name=settings.NombreOficial||'Parking Comunidad',logo=settings.LogoUrl||'';
  $('#app').innerHTML=`<main class="maintenance-page"><section class="card maintenance-card"><div style="display:flex;justify-content:flex-end">${languageSelectorHtml()}</div><div class="maintenance-brand">${logo?`<img src="${esc(logo)}" alt="${esc(name)}">`:'<div class="mark">P</div>'}</div><div class="eyebrow">${esc(t('maintenance.title'))}</div><h1>${esc(name)}</h1><p>${esc(maintenance.message||t('maintenance.defaultMessage'))}</p><div class="maintenance-note">${esc(t('maintenance.note'))}</div><div class="actions maintenance-actions"><button type="button" class="secondary" id="maintenance-retry">${esc(t('maintenance.retry'))}</button><button type="button" class="secondary" id="maintenance-root-login">${esc(t('maintenance.root'))}</button></div></section></main>`;
  bindLanguageSelectors($('#app'));
  const retry=$('#maintenance-retry');if(retry)retry.onclick=()=>location.reload();
  const rootLogin=$('#maintenance-root-login');if(rootLogin)rootLogin.onclick=()=>login();
}
const $=s=>document.querySelector(s),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SERVER_TIMEOUT_MS=18000;
const RETRYABLE_ACTIONS=new Set(['bootstrap','dashboard','listUsers','managerData','listHousing','listVehicles','formOptions','listIncidents','listIncidentsPayload','listAudit','listRequests','ownerBundle','listTemporaryPeriods','globalSearch','housingDetail','vehicleHistory']);
function sleep(ms){return new Promise(r=>setTimeout(r,ms))}
function server(fn,...args){
  return new Promise((resolve,reject)=>{
    let settled=false;
    const finish=(cb,value)=>{if(settled)return;settled=true;clearTimeout(timer);cb(value)};
    const timer=setTimeout(()=>finish(reject,new Error('El servidor está tardando demasiado en responder. Puedes reintentar sin recargar la página.')),SERVER_TIMEOUT_MS);
    try{
      google.script.run
        .withSuccessHandler(value=>finish(resolve,value))
        .withFailureHandler(e=>finish(reject,new Error((e&&e.message||String(e)).replace(/^Exception:\s*/,''))))[fn](...args);
    }catch(e){finish(reject,e instanceof Error?e:new Error(String(e)))}
  })
}
const CLIENT_CALL_STORAGE_KEY='parking_client_metrics_v1';

function loadClientCallMetrics(){
  try{
    const rows=JSON.parse(localStorage.getItem(CLIENT_CALL_STORAGE_KEY)||'[]');
    return Array.isArray(rows)?rows.slice(-160):[];
  }catch(_e){
    return [];
  }
}

const CLIENT_CALL_METRICS=loadClientCallMetrics();

function persistClientCallMetrics(){
  try{
    localStorage.setItem(
      CLIENT_CALL_STORAGE_KEY,
      JSON.stringify(CLIENT_CALL_METRICS.slice(-160))
    );
  }catch(_e){}
}

function recordClientCall(action,ms,ok,error=''){
  CLIENT_CALL_METRICS.push({
    action:String(action||''),
    ms:Math.max(0,Math.round(ms||0)),
    ok:!!ok,
    error:ok?'':String(error||'').slice(0,300),
    at:Date.now()
  });
  if(CLIENT_CALL_METRICS.length>160){
    CLIENT_CALL_METRICS.splice(0,CLIENT_CALL_METRICS.length-160);
  }
  persistClientCallMetrics();
}

function percentileClient(values,p){
  if(!values.length)return 0;
  const sorted=[...values].sort((a,b)=>a-b);
  return sorted[Math.min(sorted.length-1,Math.ceil(sorted.length*p)-1)]||0;
}

function clientCallSummary(){
  const map={};
  CLIENT_CALL_METRICS.forEach(x=>{
    const k=x.action||'—';
    const m=map[k]||(map[k]={
      action:k,count:0,total:0,max:0,errors:0,times:[]
    });
    m.count++;
    m.total+=Number(x.ms||0);
    m.max=Math.max(m.max,Number(x.ms||0));
    m.times.push(Number(x.ms||0));
    if(!x.ok)m.errors++;
  });

  return Object.values(map)
    .map(x=>({
      action:x.action,
      count:x.count,
      total:Math.round(x.total),
      avg:Math.round(x.total/Math.max(1,x.count)),
      max:Math.round(x.max),
      p95:Math.round(percentileClient(x.times,.95)),
      errors:x.errors
    }))
    .sort((a,b)=>b.total-a.total);
}

function clientObservability(){
  const rows=[...CLIENT_CALL_METRICS];
  const total=rows.length;
  const errors=rows.filter(x=>!x.ok);
  const times=rows.map(x=>Number(x.ms||0));
  const slow=rows.filter(x=>Number(x.ms||0)>2000);

  return {
    total,
    success:total-errors.length,
    errors:errors.length,
    successRate:total?Math.round(((total-errors.length)/total)*1000)/10:100,
    avg:total?Math.round(times.reduce((a,b)=>a+b,0)/total):0,
    p95:Math.round(percentileClient(times,.95)),
    slow:slow.length,
    recentErrors:errors.slice(-10).reverse(),
    recentSlow:slow.slice(-10).reverse()
  };
}

function clearClientObservability(){
  CLIENT_CALL_METRICS.splice(0);
  persistClientCallMetrics();
}

async function call(action,payload={}){
  const attempts=RETRYABLE_ACTIONS.has(action)?2:1;
  let last;const callStarted=performance.now();
  for(let i=0;i<attempts;i++){
    try{const value=await server('api',state.token,action,payload);recordClientCall(action,performance.now()-callStarted,true);return value}catch(e){
      last=e;
      if(/sesión|session/i.test(e.message)){recordClientCall(action,performance.now()-callStarted,false,e.message||String(e));window.dispatchEvent(new CustomEvent('parking:auth-invalid',{detail:{message:e.message}}));throw e}
      if(/mantenimiento/i.test(e.message||'')){try{const publicState=await server('getPublicAppState');renderMaintenanceScreen(publicState)}catch(_e){}recordClientCall(action,performance.now()-callStarted,false,e.message||String(e));throw e}
      if(i+1<attempts)await sleep(650);
    }
  }
  recordClientCall(action,performance.now()-callStarted,false,last?.message||String(last||''));throw last;
}
function busy(el,on=true){if(el)el.disabled=on}
function toast(message,bad=false){let t=$('#toast');if(!t){t=document.createElement('div');t.id='toast';document.body.appendChild(t)}t.className='message '+(bad?'bad':'');t.textContent=uiText(message);t.style.cssText='position:fixed;right:1rem;bottom:1rem;z-index:99;max-width:420px';clearTimeout(t.timer);t.timer=setTimeout(()=>t.remove(),4500)}
function loadExternal(key,urls,globalName){
  if(window[globalName])return Promise.resolve(window[globalName]);if(state.libs[key])return state.libs[key];
  state.libs[key]=new Promise(async(resolve,reject)=>{for(const url of urls){try{await new Promise((ok,no)=>{const s=document.createElement('script'),timer=setTimeout(()=>{s.remove();no(new Error('timeout'))},8000);s.src=url;s.async=true;s.onload=()=>{clearTimeout(timer);ok()};s.onerror=()=>{clearTimeout(timer);s.remove();no(new Error('load'))};document.head.appendChild(s)});if(window[globalName]){resolve(window[globalName]);return}}catch(e){}}reject(new Error('No se pudo cargar el componente. Comprueba la conexión e inténtalo de nuevo.'))});
  state.libs[key].catch(()=>delete state.libs[key]);return state.libs[key];
}
const ensureQr=()=>loadExternal('qr',['https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js','https://cdn.jsdelivr.net/npm/qrcodejs@1.0.0/qrcode.min.js'],'QRCode');
const ensureScanner=()=>loadExternal('scanner',['https://unpkg.com/html5-qrcode@2.3.8/html5-qrcode.min.js','https://cdn.jsdelivr.net/npm/html5-qrcode@2.3.8/html5-qrcode.min.js'],'Html5Qrcode');
function qrTarget(token){return String(token||'').trim()}
function qrSize(){return Math.max(220,Math.min(280,window.innerWidth-80))}

const qrPngCache=new Map();

async function qrPngDataUrl(token){
  const target=qrTarget(token);

  if(qrPngCache.has(target)){
    return qrPngCache.get(target);
  }

  await ensureQr();

  const host=document.createElement('div');
  host.style.cssText=
    'position:fixed;left:-10000px;top:-10000px;' +
    'width:512px;height:512px;overflow:hidden;';

  document.body.appendChild(host);

  try{
    new QRCode(host,{
      text:target,
      width:512,
      height:512,
      correctLevel:QRCode.CorrectLevel.L
    });

    await new Promise(resolve=>requestAnimationFrame(resolve));
    await new Promise(resolve=>requestAnimationFrame(resolve));

    const canvas=host.querySelector('canvas');
    const img=host.querySelector('img');

    const url=canvas
      ? canvas.toDataURL('image/png')
      : img?.src;

    if(!url){
      throw new Error('No se pudo generar la imagen QR.');
    }

    qrPngCache.set(target,url);
    return url;
  }finally{
    host.remove();
  }
}


const ensureXlsx=()=>loadExternal('xlsx',[
  'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js'
],'XLSX');
function excelValue(v){
  if(v===null||v===undefined)return '';
  if(v instanceof Date)return v;
  const s=String(v);
  if(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(s)){const d=new Date(s);if(!Number.isNaN(d.getTime()))return d}
  if(/^\d{4}-\d{2}-\d{2}$/.test(s)){const [y,m,d]=s.split('-').map(Number);return new Date(Date.UTC(y,m-1,d))}
  return v;
}
async function downloadXlsx(filename,rows,columns,sheetName='Datos'){
  const data=rows||[];if(!data.length){toast('No hay registros para exportar.',true);return}
  const XLSX=await ensureXlsx();
  const cols=columns&&columns.length?columns:[...new Set(data.flatMap(r=>Object.keys(r||{})))];
  const normalized=data.map(r=>Object.fromEntries(cols.map(c=>[c,excelValue(r?.[c])])));
  const ws=XLSX.utils.json_to_sheet(normalized,{header:cols,cellDates:true});
  ws['!autofilter']={ref:`A1:${XLSX.utils.encode_col(Math.max(0,cols.length-1))}${data.length+1}`};
  ws['!cols']=cols.map(c=>({wch:Math.min(42,Math.max(12,String(c).length+2,...data.slice(0,200).map(r=>String(r?.[c]??'').length+2)))}));
  const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,String(sheetName||'Datos').slice(0,31));
  XLSX.writeFile(wb,filename,{cellDates:true,compression:true});
}
function exportButtonsHtml(prefix='export-current'){return `<div class="export-actions"><button class="secondary" id="${prefix}-xlsx">Exportar Excel</button><button class="secondary compact" id="${prefix}-csv">CSV</button></div>`}
function downloadCsv(filename,rows,columns){
  const cols=columns&&columns.length?columns:[...new Set((rows||[]).flatMap(r=>Object.keys(r||{})))];
  const cell=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
  const csv='\ufeff'+[cols.map(cell).join(';'),...(rows||[]).map(r=>cols.map(c=>cell(r[c])).join(';'))].join('\r\n');
  const blob=new Blob([csv],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}

const UI_STATE_KEY='parking_ui_state_v3_'+APP_FRONTEND_VERSION;
function loadUiState(){try{return JSON.parse(sessionStorage.getItem(UI_STATE_KEY)||'{}')||{}}catch(e){return {}}}
function saveUiState(patch){try{const next=Object.assign({},loadUiState(),patch||{});sessionStorage.setItem(UI_STATE_KEY,JSON.stringify(next));return next}catch(e){return {}}}
function viewUiState(view=state.view){const all=loadUiState();return (all.views&&all.views[view])||{}}
function saveViewUiState(view,patch){try{const all=loadUiState(),views=Object.assign({},all.views||{});views[view]=Object.assign({},views[view]||{},patch||{});all.views=views;sessionStorage.setItem(UI_STATE_KEY,JSON.stringify(all));return views[view]}catch(e){return {}}}
function rememberCurrentView(view){if(view)saveUiState({view})}
function clearUiState(){try{sessionStorage.removeItem(UI_STATE_KEY)}catch(e){}}
function defaultViewForRole(role){return role==='ADMIN'?'dashboard':role==='CONTROL'?'control':'ownerHome'}


// 1.2.12 - utilidades UX compartidas + exportación Excel
function actionMenuHtml(inner,label='Acciones'){return `<details class="action-menu"><summary>${esc(label)}</summary><div class="action-menu-panel" onclick="this.closest('details.action-menu').removeAttribute('open')">${inner}</div></details>`}
// Canonical display timezone for the community. UTC instants remain untouched in storage.
const PARKING_TIME_ZONE='Europe/Madrid';
function parkingMadridParts(value){
  const instant=value instanceof Date?value:new Date(value);
  if(!Number.isFinite(instant.getTime()))return null;
  const items=new Intl.DateTimeFormat('en-GB',{
    timeZone:PARKING_TIME_ZONE,year:'numeric',month:'2-digit',day:'2-digit',
    hour:'2-digit',minute:'2-digit',hourCycle:'h23'
  }).formatToParts(instant);
  return Object.fromEntries(items.filter(p=>p.type!=='literal').map(p=>[p.type,p.value]));
}
function parkingMadridDateOnly(value){
  if(value===null||value===undefined||value==='')return '';
  const text=String(value);
  // Calendar dates are not timestamps and must not be shifted by timezone.
  if(/^\d{4}-\d{2}-\d{2}$/.test(text))return text;
  const parts=parkingMadridParts(value);
  return parts?`${parts.year}-${parts.month}-${parts.day}`:'';
}
function parkingMadridDateTime(value){
  const parts=parkingMadridParts(value);
  return parts?`${parts.day}/${parts.month}/${parts.year} ${parts.hour}:${parts.minute}`:'';
}
function clientDateOnly(value){return parkingMadridDateOnly(value)}
function periodMatches(value,period,from='',to=''){
  if(!period)return true;
  const day=clientDateOnly(value);
  if(!day)return false;
  const today=parkingMadridDateOnly(new Date());
  const dateAgo=n=>{const [year,month,date]=today.split('-').map(Number);const d=new Date(Date.UTC(year,month-1,date-n));return d.toISOString().slice(0,10)};
  if(period==='today')return day===today;
  if(period==='7')return day>=dateAgo(6)&&day<=today;
  if(period==='30')return day>=dateAgo(29)&&day<=today;
  if(period==='month')return day.startsWith(today.slice(0,7));
  if(period==='prevmonth')return day.startsWith(dateAgo(Number(today.slice(8))-1).slice(0,7));
  if(period==='custom')return (!from||day>=from)&&(!to||day<=to);
  return true;
}
function periodFilterFields(prefix){return `<div class="field"><label>Período</label><select id="${prefix}-period"><option value="">Todo</option><option value="today">Hoy</option><option value="7">7 días</option><option value="30">30 días</option><option value="month">Mes actual</option><option value="prevmonth">Mes anterior</option><option value="custom">Personalizado</option></select></div><div class="field period-custom hide" id="${prefix}-from-wrap"><label>Desde</label><input type="date" id="${prefix}-from"></div><div class="field period-custom hide" id="${prefix}-to-wrap"><label>Hasta</label><input type="date" id="${prefix}-to"></div>`}
function bindPeriodVisibility(prefix){const p=$(`#${prefix}-period`),a=$(`#${prefix}-from-wrap`),b=$(`#${prefix}-to-wrap`);const refresh=()=>{const show=p&&p.value==='custom';a&&a.classList.toggle('hide',!show);b&&b.classList.toggle('hide',!show)};if(p)p.addEventListener('change',refresh);refresh()}

// 1.2.13.14-FIX11.29 - filtros plegables en movil
function mobileFilterActiveCount(bar){
  if(!bar)return 0;
  return [...bar.querySelectorAll('input,select,textarea')].filter(el=>{
    if(el.disabled||el.type==='hidden'||el.closest('.hide'))return false;
    if(el.type==='checkbox'||el.type==='radio')return !!el.checked;
    return String(el.value||'').trim()!=='';
  }).length;
}
function mobileFilterStorageKey(bar,index){
  const explicit=bar.id||[...bar.classList].filter(c=>c!=='filterbar').join('.')||`filterbar-${index}`;
  return `${state.view||'view'}:${explicit}`;
}
function enhanceMobileFilterBars(root=document){
  const scope=root&&root.querySelectorAll?root:document;
  [...scope.querySelectorAll('.filterbar')].forEach((bar,index)=>{
    if(bar.dataset.mobileFilterReady==='1')return;
    // Reuse the screen's existing mobile toggle; never create a second filter control.
    const manualId=bar.classList.contains('admin-incident-filters')?'incident-filter-toggle'
      :bar.classList.contains('admin-request-filters')?'request-filter-toggle'
      :bar.id==='filterbar'?['housing','users','vehicles'].map(k=>k+'-filter-toggle').find(id=>document.getElementById(id))
      :null;
    const manualButton=manualId?document.getElementById(manualId):null;
    bar.dataset.mobileFilterReady='1';
    const key=mobileFilterStorageKey(bar,index);
    let row=manualButton?.closest('.mobile-filter-toggle-wrap');
    if(!row){
      row=document.createElement('div');
      row.className='mobile-filter-toggle-row';
      row.innerHTML='<button type="button" class="secondary mobile-filter-toggle" aria-expanded="false"><span class="mobile-filter-toggle-label">Filtros</span><span class="mobile-filter-active-badge hide"></span><span class="mobile-filter-chevron" aria-hidden="true">⌄</span></button><span class="mobile-filter-result" aria-live="polite"></span>';
      bar.parentNode.insertBefore(row,bar);
    }
    const btn=manualButton||row.querySelector('.mobile-filter-toggle'),badge=row.querySelector('.mobile-filter-active-badge'),result=row.querySelector('.mobile-filter-result'),chevron=row.querySelector('.mobile-filter-chevron'),count=bar.querySelector('.count');
    const saved=viewUiState(state.view).mobileFilterPanels||{},initialOpen=saved[key]===true;
    const sync=()=>{
      const active=mobileFilterActiveCount(bar);
      if(badge){badge.textContent=active?`${active} activo${active===1?'':'s'}`:'';badge.classList.toggle('hide',!active)}
      if(result)result.textContent=count?count.textContent:'';
    };
    const setOpen=(open,persist=true)=>{
      bar.classList.toggle('mobile-filter-collapsed',!open);
      row.classList.toggle('is-open',open);
      btn.classList.toggle('open',open);
      btn.setAttribute('aria-expanded',String(open));
      const label=btn.querySelector('.mobile-filter-toggle-label');
      if(label)label.textContent=open?'Ocultar filtros':'Filtros';else btn.textContent=open?'Ocultar filtros':'Filtros';
      if(chevron)chevron.textContent=open?'⌃':'⌄';
      if(persist){const current=viewUiState(state.view).mobileFilterPanels||{};saveViewUiState(state.view,{mobileFilterPanels:Object.assign({},current,{[key]:open})})}
      sync();
    };
    btn.addEventListener('click',()=>setOpen(bar.classList.contains('mobile-filter-collapsed')));
    [...bar.querySelectorAll('input,select,textarea')].forEach(el=>{el.addEventListener('input',()=>setTimeout(sync,0));el.addEventListener('change',()=>setTimeout(sync,0))});
    if(count&&window.MutationObserver)new MutationObserver(sync).observe(count,{childList:true,subtree:true,characterData:true});
    setOpen(initialOpen,false);
  });
}
(function installMobileFilterEnhancer(){
  if(window.__parkingMobileFilterEnhancerInstalled)return;window.__parkingMobileFilterEnhancerInstalled=true;
  let queued=false;const run=()=>{queued=false;const main=document.querySelector('#main');if(main)enhanceMobileFilterBars(main)};const schedule=()=>{if(queued)return;queued=true;setTimeout(run,0)};
  if(window.MutationObserver)new MutationObserver(schedule).observe(document.documentElement,{childList:true,subtree:true});
  window.addEventListener('resize',schedule);
})();


// 1.2.12 - menús de acciones flotantes y agrupaciones estables
(function installFloatingActionMenus(){
  if(window.__parkingFloatingMenusInstalled)return;window.__parkingFloatingMenusInstalled=true;
  const position=details=>{
    if(!details||!details.open||window.matchMedia('(max-width:720px)').matches)return;
    const panel=details.querySelector('.action-menu-panel'),summary=details.querySelector('summary');if(!panel||!summary)return;
    panel.dataset.floating='1';panel.style.position='fixed';panel.style.zIndex='5000';panel.style.top='0';panel.style.left='0';panel.style.right='auto';details.closest('.tablebox')?.classList.add('action-menu-open');
    const r=summary.getBoundingClientRect(),pw=Math.max(190,panel.offsetWidth||190),ph=panel.offsetHeight||220,gap=6;
    let left=Math.min(window.innerWidth-pw-8,Math.max(8,r.right-pw));
    let top=r.bottom+gap;if(top+ph>window.innerHeight-8&&r.top-ph-gap>8)top=r.top-ph-gap;
    panel.style.left=`${left}px`;panel.style.top=`${Math.max(8,top)}px`;
  };
  const reset=details=>{const p=details?.querySelector('.action-menu-panel');if(p){delete p.dataset.floating;p.style.position='';p.style.left='';p.style.top='';p.style.right='';p.style.bottom=''}details?.closest('.tablebox')?.classList.remove('action-menu-open')};
  const sync=details=>{if(!details)return;if(details.open){document.querySelectorAll('details.action-menu[open]').forEach(x=>{if(x!==details){x.open=false;reset(x)}});requestAnimationFrame(()=>requestAnimationFrame(()=>position(details)))}else reset(details)};
  document.addEventListener('click',e=>{const summary=e.target.closest?.('details.action-menu > summary');if(!summary)return;const d=summary.parentElement;setTimeout(()=>sync(d),0)},true);
  document.addEventListener('toggle',e=>{const d=e.target;if(d instanceof HTMLDetailsElement&&d.classList.contains('action-menu'))sync(d)},true);
  document.addEventListener('click',e=>{if(e.target.closest?.('.action-menu'))return;document.querySelectorAll('details.action-menu[open]').forEach(d=>{d.open=false;reset(d)})});
  window.addEventListener('resize',()=>document.querySelectorAll('details.action-menu[open]').forEach(position));
  window.addEventListener('scroll',()=>document.querySelectorAll('details.action-menu[open]').forEach(position),true);
})();
function groupedRowsStable(rows,groupKey,sortFn,groupOrderFn){
  const sorted=[...(rows||[])].sort(sortFn),groups=new Map();
  sorted.forEach(r=>{const k=groupKey(r);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(r)});
  let entries=[...groups.entries()];if(groupOrderFn)entries.sort(groupOrderFn);return entries;
}
'use strict';

const PARKING_COMPLIANCE_DEFAULTS=Object.freeze({
  open_normal:3,open_attention:5,open_high:8,open_critical:12,
  closed_normal:6,closed_attention:10,closed_high:16,closed_critical:24,
  followup_normal:1,followup_attention:2,followup_high:3,followup_critical:4,
  max_followups:4,window_days:365,
  recovery_1_days:30,recovery_1_points:5,
  recovery_2_days:60,recovery_2_points:5,
  recovery_3_days:90,recovery_3_points:5,
  recovery_extra_every_days:30,recovery_extra_points:0,recovery_cap_points:15
});

function parkingComplianceRules(source={}){
  const raw=source?.rules||source||{},out={};
  Object.entries(PARKING_COMPLIANCE_DEFAULTS).forEach(([key,fallback])=>{
    const value=Number(raw[key]);out[key]=Number.isFinite(value)?Math.round(value):fallback;
  });
  out.version=Number(source?.version||raw.version||0);
  out.id=source?.id||raw.id||'';
  out.reason=source?.reason||raw.reason||'';
  out.created_at=source?.created_at||raw.created_at||'';
  return out;
}

function parkingComplianceSetRules(source){
  const normalized=parkingComplianceRules(source);
  state.cache.complianceRules=normalized;
  return normalized;
}

function parkingComplianceActiveRules(){
  return parkingComplianceRules(state?.cache?.complianceRules||PARKING_COMPLIANCE_DEFAULTS);
}

function parkingCompliancePriorityKey(priority){
  return ({'Atención':'attention','Alta':'high','Crítica':'critical'})[priority]||'normal';
}

function parkingComplianceExcluded(action){
  return ['','Sin actuación','Datos corregidos','Anulada','Anulado','Infundada','Infundado']
    .includes(String(action||''));
}

function parkingComplianceRecovery(raw,days,rules){
  if(!raw||days<0)return 0;
  let points=0;
  if(days>=rules.recovery_1_days)points+=rules.recovery_1_points;
  if(days>=rules.recovery_2_days)points+=rules.recovery_2_points;
  if(days>=rules.recovery_3_days)points+=rules.recovery_3_points;
  if(rules.recovery_extra_points>0&&days>rules.recovery_3_days){
    points+=Math.floor((days-rules.recovery_3_days)/Math.max(1,rules.recovery_extra_every_days))*rules.recovery_extra_points;
  }
  return Math.min(raw,rules.recovery_cap_points,points);
}

// Current-owner portfolio view, separate from historical ownership at incident time.
// One home: same incidents and score as that home. Multiple homes: all their
// unique incident records enter the existing scorer together (no mean/weight).
function parkingOwnerScoreScope(row,all,housing,_ownerAtEvent=''){
 const homeId=row?.ID_Vivienda||'';
 const homes=Array.isArray(housing)?housing:[];
 const home=homeId?(all||[]).filter(x=>x.ID_Vivienda===homeId):[];
 const dwelling=homes.find(h=>h.ID_Vivienda===homeId);
 const ownerId=dwelling?.ResponsableUserId||'';
 const ownerDwellings=ownerId?homes.filter(h=>h.ResponsableUserId===ownerId):[];
 const homeIds=new Set(ownerDwellings.map(h=>h.ID_Vivienda).filter(Boolean));
 const owned=ownerId?(all||[]).filter(x=>homeIds.has(x.ID_Vivienda)):[];
 const soleDwelling=ownerDwellings.length===1;
 const sameIds=home.length===owned.length&&
   home.every(x=>owned.some(y=>String(y.ID_Incidencia)===String(x.ID_Incidencia)));
 const aligned=!!ownerId&&soleDwelling&&sameIds;
 const hasUnknownHistory=owned.some(x=>!x.ID_PropietarioAlHecho);
 return {home,ownerId,owned,aligned,soleDwelling,hasUnknownHistory,
   ownerDwellingCount:ownerDwellings.length,ownerDwellings};
}

function parkingScore(rows,options={}){
  const rules=parkingComplianceRules(options.rules||parkingComplianceActiveRules());
  const now=Number(options.now||Date.now()),cut=now-rules.window_days*86400000;
  const candidates=[];
  for(const original of rows||[]){
    if(!original?.ID_Incidencia||options.exclude===original.ID_Incidencia)continue;
    const ts=Date.parse(original.FechaHora||'');
    if(!Number.isFinite(ts)||ts<cut||ts>now)continue;
    const row=options.closeId===original.ID_Incidencia
      ?{...original,Estado:'Cerrada',AccionCierre:options.action}:original;
    const open=row.Estado!=='Cerrada';
    const attempts=Math.min(rules.max_followups,Math.max(0,(Number(row.Intentos)||1)-1));
    const initialKey=parkingCompliancePriorityKey(row.PrioridadInicial||'Normal');
    const currentKey=parkingCompliancePriorityKey(row.Prioridad||'Normal');
    const excluded=!open&&parkingComplianceExcluded(row.AccionCierre);
    const frozen=row.CompliancePoints===null||row.CompliancePoints===undefined||row.CompliancePoints===''?NaN:Number(row.CompliancePoints);
    let loss=0,origin='Reglas activas';
    if(open){
      loss=rules['open_'+initialKey]+attempts*rules['followup_'+currentKey];
    }else if(!excluded&&Number.isFinite(frozen)){
      loss=frozen;origin=`Cierre congelado${row.ComplianceRuleVersion?` · referencia ${row.ComplianceRuleVersion}`:''}`;
    }else if(!excluded){
      loss=rules['closed_'+initialKey]+attempts*rules['followup_'+currentKey];
      origin='Histórico sin snapshot · reglas activas';
    }
    loss=Math.max(0,Math.min(100,loss));
    const eventKey=String(row.ID_Evento||'').trim();
    // Un evento puede contener infracciones diferentes: no fusionar tipos ni viviendas.
    const relation=[row.ID_Vivienda||'',row.Tipo||'',row.Situacion||'',row.MatriculaRelacionada||'',row.MatriculaInfraccion||row.MatriculaObservada||'',row.ID_VehiculoRelacionado||''].join('|');
    const dedupKey=eventKey?`event:${eventKey}:${relation}`:`incident:${row.ID_Incidencia}`;
    candidates.push({row,loss,open,closedValid:!open&&!excluded,excluded,attempts,origin,dedupKey,linked:1});
  }
  const grouped=new Map();
  for(const item of candidates){
    const previous=grouped.get(item.dedupKey);
    if(!previous){grouped.set(item.dedupKey,item);continue}
    previous.linked++;
    if(item.loss>previous.loss)grouped.set(item.dedupKey,{...item,linked:previous.linked});
  }
  const items=[...grouped.values()];
  const raw=items.reduce((sum,item)=>sum+item.loss,0);
  const last=Math.max(0,...items.map(item=>Date.parse(item.row.UltimoSeguimiento||item.row.FechaHora||'')||0));
  const days=last?Math.floor((now-last)/86400000):0;
  const recovery=items.some(item=>item.open)?0:parkingComplianceRecovery(raw,days,rules);
  return {
    score:Math.max(0,Math.min(100,100-raw+recovery)),raw,recovery,items,rules,
    open:items.filter(item=>item.open).length,
    closed:items.filter(item=>item.closedValid).length,
    excluded:items.filter(item=>item.excluded).length,
    followups:items.reduce((sum,item)=>sum+item.attempts,0),
    duplicates:candidates.length-items.length,
    lastActivityAt:last?new Date(last).toISOString():'',daysWithoutDetection:days
  };
}

function parkingComplianceScore(rows,currentId,options={}){
  const score=parkingScore(rows,{...options,exclude:currentId});
  return {score:score.score,assessed:score.closed,followups:score.followups,
    open:score.open,previous:score.items.length,history:score.items.map(item=>item.row),
    recovery:score.recovery,raw:score.raw,excluded:score.excluded};
}
function requestTypeLabel(v){return v==='REACTIVACION_VEHICULO'?'Activación de vehículo':v==='RENOVACION_QR'?'Renovación de QR':v==='PERMANENCIA_PROLONGADA'?'Permanencia prolongada':v}
const PAGE_SIZE=20;
function shortDateTime(v){if(!v)return '—';return parkingMadridDateTime(v)||'—'}
function recordHousingLabel(r,h=null){if(h)return housingShort(h);if(r&&r.Bloque)return `Bloque ${r.Bloque}, ${r.Planta||''} ${r.Apartamento||''}`.replace(/\s+/g,' ').trim();return r?.ID_Vivienda||'—'}
function requestSummaryForVehicle(id){const rows=(state.cache.adminRequests||[]).filter(r=>r.ID_Vehiculo===id&&['Abierta','Pendiente'].includes(r.Estado));if(!rows.length)return '<span class="request-chip none">—</span>';const labels=[...new Set(rows.map(r=>r.Tipo==='REACTIVACION_VEHICULO'?'Activación':r.Tipo==='RENOVACION_QR'?'Renovación QR':'Permanencia'))],first=rows[0];return `<button type="button" class="request-chip request-chip-btn" data-request-id="${esc(first.ID_Solicitud)}" title="Abrir solicitud">● ${rows.length} · ${esc(labels.join(' + '))}</button>`}
function incidentSummaryForVehicle(id){const rows=(state.cache.adminIncidents||[]).filter(r=>r.ID_Vehiculo===id&&r.Estado!=='Cerrada');if(!rows.length)return '<span class="request-chip none">—</span>';const first=rows[0];return `<button type="button" class="request-chip request-chip-btn incident-chip-btn" data-incident-id="${esc(first.ID_Incidencia)}" title="Abrir incidencia">● ${rows.length} pendiente${rows.length===1?'':'s'}</button>`}
function invalidateClientParkingData(){delete state.cache.adminRequests;delete state.cache.adminIncidents;delete state.cache.vehicles;delete state.cache.ownerHousing;delete state.cache.ownerVehicles;delete state.cache.ownerRequests;delete state.cache.ownerIncidents;delete state.cache.bootstrap}
function bindRequestLinks(){document.querySelectorAll('.request-chip-btn').forEach(b=>b.onclick=()=>{state.cache.requestFocus=b.dataset.requestId||'';go('requests')})}
function bindIncidentLinks(){document.querySelectorAll('.incident-chip-btn').forEach(b=>b.onclick=()=>{state.cache.incidentFocus=b.dataset.incidentId||'';go('incidents')})}
function pagerHtml(id,page,total){const pages=Math.max(1,Math.ceil(total/PAGE_SIZE));return `<div class="pager"><span class="muted">Página ${page} de ${pages} · ${total} registros</span><div class="actions"><button class="secondary" id="${id}-prev" ${page<=1?'disabled':''}>← Anterior</button><button class="secondary" id="${id}-next" ${page>=pages?'disabled':''}>Siguiente →</button></div></div>`}


async function temporaryPeriodsPanel(vehicle,backFn){
  try{
    const rows=await call('listTemporaryPeriods',{ID_Vehiculo:vehicle.ID_Vehiculo}),today=parkingMadridDateOnly(new Date());
    const situation=p=>p.Estado==='Anulado'?'Anulado':today<p.Desde?'Próximo':today>p.Hasta?'Histórico':'Vigente';
    const groups=[['Vigente',rows.filter(p=>situation(p)==='Vigente')],['Próximos',rows.filter(p=>situation(p)==='Próximo')],['Históricos',rows.filter(p=>situation(p)==='Histórico')],['Anulados',rows.filter(p=>situation(p)==='Anulado')]];
    const renderGroup=([label,list])=>`<section class="card" style="margin-top:1rem"><div class="head"><h2>${label}</h2><span class="muted">${list.length}</span></div>${list.length?`<div class="tablebox"><table class="table"><thead><tr><th>Matrícula</th><th>Desde</th><th>Hasta</th><th>Observaciones</th><th>Acciones</th></tr></thead><tbody>${list.map(p=>{const i=rows.indexOf(p);return `<tr><td><b>${esc(p.MatriculaTemporal)}</b></td><td>${esc(dateEs(p.Desde))}</td><td>${esc(dateEs(p.Hasta))}</td><td>${esc(p.Observaciones||'—')}</td><td><div class="actions">${p.Estado!=='Anulado'&&vehicle.Estado==='Activo'?`<button class="secondary tmp-edit" data-i="${i}">Editar</button><button class="secondary tmp-extend" data-i="${i}">Prorrogar</button><button class="danger tmp-delete" data-i="${i}">Anular</button>`:''}</div></td></tr>`}).join('')}</tbody></table></div>`:'<div class="empty">Sin períodos.</div>'}</section>`;
    $('#main').innerHTML=`<div class="head"><div><h1>Períodos temporales</h1><div class="muted">${esc(vehicle.MatriculaHabitual)} · ${esc(vehicle.Tipo||'Vehículo')}</div></div><div class="actions"><button class="secondary" id="tmp-back">Volver</button>${exportButtonsHtml('tmp-export')}${vehicle.Estado==='Activo'?'<button id="tmp-new">＋ Nuevo período</button>':''}</div></div><div id="tmp-editor"></div>${groups.map(renderGroup).join('')}`;
    $('#tmp-back').onclick=backFn;$('#tmp-export-xlsx').onclick=()=>downloadXlsx(`temporales_${String(vehicle.MatriculaHabitual||'vehiculo').replace(/[^A-Za-z0-9]/g,'')}.xlsx`,rows,null,'Temporales').catch(err);$('#tmp-export-csv').onclick=()=>downloadCsv(`temporales_${String(vehicle.MatriculaHabitual||'vehiculo').replace(/[^A-Za-z0-9]/g,'')}.csv`,rows);
    const openEditor=p=>{const host=$('#tmp-editor');host.innerHTML=`<form class="card form" id="tmp-form"><h2 class="wide">${p?'Editar':'Nuevo'} período temporal</h2><div class="field"><label>Matrícula temporal</label><input name="MatriculaTemporal" value="${esc(p?.MatriculaTemporal||'')}" required></div><div class="field"><label>Desde</label><input type="date" name="Desde" value="${esc(p?.Desde||'')}" required></div><div class="field"><label>Hasta</label><input type="date" name="Hasta" value="${esc(p?.Hasta||'')}" required></div><div class="field wide"><label>Observaciones</label><textarea name="Observaciones">${esc(p?.Observaciones||'')}</textarea></div><div class="wide actions"><button>Guardar</button><button type="button" class="secondary" id="tmp-cancel">Cancelar</button></div></form>`;$('#tmp-cancel').onclick=()=>host.innerHTML='';$('#tmp-form').onsubmit=async e=>{e.preventDefault();const b=e.submitter;busy(b);const data=Object.fromEntries(new FormData(e.target));data.ID_Vehiculo=vehicle.ID_Vehiculo;if(p)data.ID_Periodo=p.ID_Periodo;try{await call('saveTemporaryPeriod',data);invalidateClientParkingData();toast('Período guardado.');temporaryPeriodsPanel(vehicle,backFn)}catch(x){toast(x.message,true);busy(b,false)}};host.scrollIntoView({behavior:'smooth'})};
    const extend=p=>{const host=$('#tmp-editor');host.innerHTML=`<form class="card form" id="tmp-extend-form"><h2 class="wide">Prorrogar temporal · ${esc(p.MatriculaTemporal)}</h2><div class="message wide">Vigencia actual: ${esc(dateEs(p.Desde))} - ${esc(dateEs(p.Hasta))}</div><div class="field"><label>Nueva fecha hasta</label><input type="date" name="Hasta" min="${esc(p.Hasta)}" required></div><div class="field wide"><label>Observación (opcional)</label><textarea name="Observaciones" placeholder="Motivo de la prórroga"></textarea></div><div class="wide actions"><button>Confirmar prórroga</button><button type="button" class="secondary" id="tmp-extend-cancel">Cancelar</button></div></form>`;$('#tmp-extend-cancel').onclick=()=>host.innerHTML='';$('#tmp-extend-form').onsubmit=async e=>{e.preventDefault();const data=Object.fromEntries(new FormData(e.target));if(!confirm(`Prorrogar ${p.MatriculaTemporal} hasta ${dateEs(data.Hasta)}. ¿Continuar?`))return;const b=e.submitter;busy(b);try{await call('extendTemporaryPeriod',{ID_Periodo:p.ID_Periodo,Hasta:data.Hasta,Observaciones:data.Observaciones});invalidateClientParkingData();toast('Temporal prorrogado.');temporaryPeriodsPanel(vehicle,backFn)}catch(x){toast(x.message,true);busy(b,false)}};host.scrollIntoView({behavior:'smooth'})};
    $('#tmp-new')&&($('#tmp-new').onclick=()=>openEditor(null));document.querySelectorAll('.tmp-edit').forEach(b=>b.onclick=()=>openEditor(rows[b.dataset.i]));document.querySelectorAll('.tmp-extend').forEach(b=>b.onclick=()=>extend(rows[b.dataset.i]));document.querySelectorAll('.tmp-delete').forEach(b=>b.onclick=async()=>{const p=rows[b.dataset.i];if(!confirm(`¿Anular el período ${p.MatriculaTemporal} del ${dateEs(p.Desde)} al ${dateEs(p.Hasta)}?`))return;try{await call('deleteTemporaryPeriod',{ID_Periodo:p.ID_Periodo});invalidateClientParkingData();toast('Período anulado.');temporaryPeriodsPanel(vehicle,backFn)}catch(e){err(e)}})
  }catch(e){err(e)}
}


function qrVehicleIdentityHtml(v){
  const hasTemporary=temporaryActive(v);
  if(hasTemporary){
    return `<div class="message" style="text-align:center"><b>TEMPORAL VIGENTE</b></div><div class="plate" style="font-size:2.5rem">${esc(v.MatriculaTemporal)}</div><p class="muted" style="text-align:center">Válida hasta ${esc(dateEs(v.TemporalHasta))}</p><div class="details"><div style="text-align:center"><small>Matrícula habitual</small><b style="font-size:1.35rem">${esc(v.MatriculaHabitual||'—')}</b></div></div>`;
  }
  return `<div class="details"><div style="text-align:center"><small>Matrícula habitual</small></div></div><div class="plate" style="font-size:2.5rem">${esc(v.MatriculaHabitual||'—')}</div>${v.Marca||v.Modelo?`<p>${esc(v.Marca)} ${esc(v.Modelo)}</p>`:''}`;
}
function userRoles(){const allowed=['ADMIN','CONTROL','PROPIETARIO'];const raw=String(state.user?.Rol||'').toUpperCase().split(/[,;|·]+/).map(x=>x.trim()).filter(Boolean);return [...new Set(raw.filter(x=>allowed.includes(x)))]}
function hasAssignedRole(role){return userRoles().includes(role)}
function hasUiRole(role){return activeUiRole()===role}
function canConfigure(){return !!state.user?.CanConfigure&&activeUiRole()==='ADMIN'}
function canViewSystem(){return !!state.user?.CanSystem&&activeUiRole()==='ADMIN'}
function preferredUiRole(roles=userRoles()){return roles.includes('ADMIN')?'ADMIN':roles.includes('CONTROL')?'CONTROL':roles[0]||'PROPIETARIO'}
function activeUiRole(){const roles=userRoles(),saved=loadUiState().activeRole;if(saved&&roles.includes(saved))return saved;return preferredUiRole(roles)}
function setActiveUiRole(role){if(!userRoles().includes(role))return;saveUiState({activeRole:role});state.activeRole=role;shell();go(defaultViewForRole(role))}
function restoredStartView(){const ui=loadUiState(),role=activeUiRole(),view=ui.view||'';const adminViews=['dashboard','search','dataReview','users','housing','vehicles','incidents','requests','audit','config','profile'];const allowed={ADMIN:adminViews,CONTROL:['control','search','incidents','profile'],PROPIETARIO:['ownerHome','ownerHousing','ownerVehicles','ownerIncidents','ownerRequests','profile']};return (allowed[role]||[]).includes(view)?view:defaultViewForRole(role)}
function officialPdfEmailLinkIncidentId(){
  const params=new URLSearchParams(location.search);
  const id=params.get('openIncident')||'';
  return params.get('viewPdf')==='1'&&
    /^[a-f0-9]{8}-[a-f0-9]{4}-[1-5][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(id)
    ?id:'';
}
async function handleOfficialPdfEmailDownload(){
  const id=officialPdfEmailLinkIncidentId();
  if(!id)return false;
  const app=$('#app');
  app.innerHTML='<main class="login"><section class="card">'+
    '<h1>'+esc(t('mailPdf.title'))+'</h1>'+
    '<p id="mail-pdf-status" role="status" aria-live="polite"></p>'+
    '<button type="button" class="secondary" id="mail-pdf-retry" hidden>'+
      esc(t('mailPdf.retry'))+'</button>'+
    '<button type="button" class="secondary" id="mail-pdf-home">'+
      esc(t('common.home'))+'</button></section></main>';
  const status=app.querySelector('#mail-pdf-status');
  const retry=app.querySelector('#mail-pdf-retry');
  const home=app.querySelector('#mail-pdf-home');
  const cleanUrl=()=>{
    const url=new URL(location.href);
    url.searchParams.delete('viewPdf');
    url.searchParams.delete('openIncident');
    return url.pathname+url.search+url.hash;
  };
  home.onclick=()=>location.assign(cleanUrl());
  let pending=false;
  const download=async()=>{
    if(pending)return;
    pending=true;retry.hidden=true;retry.disabled=true;
    status.textContent=t('mailPdf.downloading');
    try{
      await downloadIncidentPdfFromEmailLink(id);
      // Avoid duplicate downloads and do not leave a CASE_URL behind.
      history.replaceState(history.state,'',cleanUrl());
      status.textContent=t('mailPdf.started');
      // Browsers can silently suppress an automatic download; offer a manual retry.
      retry.hidden=false;retry.disabled=false;
    }catch(error){
      status.textContent=t('mailPdf.failed')+' '+String(error?.message||'');
      retry.hidden=false;retry.disabled=false;
    }finally{pending=false;}
  };
  retry.onclick=download;
  await download();
  return true;
}

async function init(){if(new URLSearchParams(location.search).get('resetPassword')==='1')return recoveryPassword();
  applyParkingSettings(appSettings());
  let publicState={};
  try{
    publicState=await server('getPublicAppState');
    if(publicState?.settings){
      state.cache.bootstrap=Object.assign({},state.cache.bootstrap||{},{settings:Object.assign({},appSettings(),publicState.settings)});
      applyParkingSettings(state.cache.bootstrap.settings);
    }
  }catch(_e){}
  if(!state.token){
    if(publicState?.maintenance?.enabled)return renderMaintenanceScreen(publicState);
    return login();
  }
  try{
    const data=await call('bootstrap');state.user=data.user;state.cache.bootstrap=data;applyParkingSettings(data.settings);
    if(publicState?.maintenance?.enabled&&!state.user?.IsRoot)return renderMaintenanceScreen(publicState);
    if(await handleOfficialPdfEmailDownload())return;
    state.activeRole=activeUiRole();shell();
    const deep=new URLSearchParams(location.search);
    const incident=deep.get('openIncident'),request=deep.get('openRequest');
    if(activeUiRole()==='ADMIN'&&incident&&/^[a-f0-9-]{36}$/i.test(incident)){
      state.cache.incidentFocus=incident;go('incidents');
    }else if(activeUiRole()==='ADMIN'&&request&&/^[a-f0-9-]{36}$/i.test(request)){
      state.cache.requestFocus=request;go('requests');
    }else if(activeUiRole()==='PROPIETARIO'&&incident&&/^[a-f0-9-]{36}$/i.test(incident)){
      state.cache.ownerNavPreset={view:'ownerIncidents',incidentId:incident};go('ownerIncidents');
    }else if(activeUiRole()==='PROPIETARIO'&&request&&/^[a-f0-9-]{36}$/i.test(request)){
      state.cache.ownerNavPreset={view:'ownerRequests',requestId:request};go('ownerRequests');
    }else if(INITIAL_TOKEN&&activeUiRole()==='CONTROL'){state.view='control';rememberCurrentView('control');renderNav();control(INITIAL_TOKEN)}
    else go(restoredStartView());
  }catch(e){login(e.message)}
}

function rerenderAuthenticatedUiOnLanguageChange(){
  if(!state.user)return;

  const currentView=state.view || restoredStartView();

  shell();
  go(currentView);
}

if(!window.__parkingLanguageShellBound){
  window.__parkingLanguageShellBound=true;

  window.addEventListener(
    'parking:languagechange',
    rerenderAuthenticatedUiOnLanguageChange
  );
}

function bindPublicLanguageSelectors(rerender){
  document.querySelectorAll('#app [data-language]').forEach(button=>{
    button.onclick=()=>{
      const language=button.dataset.language;
      if(language===currentLanguage())return;
      setParkingLanguage(language);
      rerender();
    };
  });
}

function forgotPassword(){
  const logo=appLogoUrl(),name=appDisplayName(),description=appDescription();

  $('#app').innerHTML=`<main class="login"><section class="card">
    <div class="login-language-switch-wrap">
      ${languageSelectorHtml('language-switch login-language-switch')}
    </div>

    <div class="login-brand">
      ${logo?`<img class="login-logo" src="${esc(logo)}" alt="${esc(name)}" onerror="this.style.display='none';this.nextElementSibling.style.display='grid'">`:''}
      <div class="mark" style="${logo?'display:none':''}">P</div>
    </div>

    <h1>${esc(t('auth.resetPassword'))}</h1>
    <p class="muted login-description">${esc(description)}</p>
    <p class="muted">${esc(t('auth.resetIntro'))}</p>

    <form id="forgot-form">
      <div class="field" style="text-align:left">
        <label>${esc(t('auth.email'))}</label>
        <input id="forgot-email" type="email" required autocomplete="email">
      </div>
      <button style="margin-top:1rem">${esc(t('auth.sendLink'))}</button>
    </form>

    <button type="button" class="secondary" id="forgot-back" style="width:100%;margin-top:.7rem">
      ${esc(t('auth.backToLogin'))}
    </button>

    <div id="forgot-result"></div>
  </section></main>`;

  bindLanguageSelectors($('#app'));
  bindPublicLanguageSelectors(forgotPassword);

  $('#forgot-back').onclick=()=>login();

  $('#forgot-form').onsubmit=async e=>{
    e.preventDefault();

    const b=e.submitter;
    busy(b);

    try{
      await server(
        'requestPasswordReset',
        $('#forgot-email').value
      );

      $('#forgot-result').innerHTML=
        `<div class="message" style="margin-top:1rem">${esc(t('authExtra.resetSent'))}</div>`;

      e.target.reset();
    }catch(x){
      toast(
        x.message||t('authExtra.resetRequestError'),
        true
      );
    }finally{
      busy(b,false);
    }
  };
}

function recoveryPassword(){
  const logo=appLogoUrl(),name=appDisplayName();

  $('#app').innerHTML=`<main class="login"><section class="card">
    <div class="login-language-switch-wrap">
      ${languageSelectorHtml('language-switch login-language-switch')}
    </div>

    <div class="login-brand">
      ${logo?`<img class="login-logo" src="${esc(logo)}" alt="${esc(name)}" onerror="this.style.display='none';this.nextElementSibling.style.display='grid'">`:''}
      <div class="mark" style="${logo?'display:none':''}">P</div>
    </div>

    <h1>${esc(t('authExtra.recoveryTitle'))}</h1>
    <p class="muted">${esc(t('authExtra.recoveryIntro'))}</p>

    <form id="recovery-form">
      <div class="field" style="text-align:left">
        <label>${esc(t('auth.newPassword'))}</label>
        <input id="recovery-password" type="password" minlength="8" required autocomplete="new-password">
      </div>

      <div class="field" style="text-align:left;margin-top:.8rem">
        <label>${esc(t('auth.repeatPassword'))}</label>
        <input id="recovery-confirm" type="password" minlength="8" required autocomplete="new-password">
      </div>

      <p class="muted" style="font-size:.8rem">${esc(t('auth.passwordRule'))}</p>

      <button>${esc(t('auth.savePassword'))}</button>
    </form>
  </section></main>`;

  bindLanguageSelectors($('#app'));
  bindPublicLanguageSelectors(recoveryPassword);

  $('#recovery-form').onsubmit=async e=>{
    e.preventDefault();

    const password=$('#recovery-password').value;
    const confirmPassword=$('#recovery-confirm').value;

    if(password!==confirmPassword){
      toast(t('authExtra.passwordMismatch'),true);
      return;
    }

    if(
      password.length<8 ||
      !/[A-Za-zÁÉÍÓÚáéíóúÑñ]/.test(password) ||
      !/\d/.test(password)
    ){
      toast(t('authExtra.passwordInvalid'),true);
      return;
    }

    const b=e.submitter;
    busy(b);

    try{
      await server('completePasswordReset',password);

      history.replaceState(
        {},
        document.title,
        location.pathname
      );

      await server('logout').catch(()=>{});

      state.token='';
      state.user=null;

      localStorage.removeItem(
        'parking_token'
      );

      login(
        t('authExtra.passwordUpdated')
      );
    }catch(x){
      toast(
        x.message||t('authExtra.passwordUpdateError'),
        true
      );

      busy(b,false);
    }
  };
}

// La interfaz y los datos privados se invalidan en un solo lugar.
function clearAuthenticatedUi(message=''){
  state.navSeq++;
  state.authClosing=false;
  state.token='';
  state.user=null;
  state.view='';
  state.cache={};
  localStorage.removeItem('parking_token');
  clearUiState();
  stopScanner();
  login(message);
}

if(!window.__parkingAuthStateUiBound){
  window.__parkingAuthStateUiBound=true;
  window.addEventListener('parking:auth-signed-out',()=>clearAuthenticatedUi());
  window.addEventListener('parking:auth-invalid',event=>{
    clearAuthenticatedUi(event.detail?.message||'La sesión ha caducado. Vuelve a iniciar sesión.');
  });
}

function login(message=''){
  const renderLogin=()=>{
    const logo=appLogoUrl();
    const name=appDisplayName();
    const description=appDescription();

    $('#app').innerHTML=`<main class="login"><section class="card">
      <div class="login-language-switch-wrap">
        ${languageSelectorHtml('language-switch login-language-switch')}
      </div>

      <div class="login-brand">
        ${logo?`<img class="login-logo" src="${esc(logo)}" alt="${esc(name)}" onerror="this.style.display='none';this.nextElementSibling.style.display='grid'">`:''}
        <div class="mark" style="${logo?'display:none':''}">P</div>
      </div>

      <p class="muted login-description">
        ${esc(description)}
      </p>

      <p class="muted">
        ${esc(t('authExtra.loginIntro'))}
      </p>

      ${message?`<div class="message bad">${esc(message)}</div>`:''}

      <form id="login-form">
        <div class="field" style="text-align:left">
          <label>${esc(t('auth.email'))}</label>
          <input id="email" type="email" required autocomplete="username">
        </div>

        <div class="field" style="text-align:left;margin-top:.8rem">
          <label>${esc(t('auth.password'))}</label>
          <input id="password" type="password" required autocomplete="current-password">
        </div>

        <button>${esc(t('auth.enter'))}</button>
      </form>

      <button type="button" class="secondary" id="forgot-password" style="width:100%;margin-top:.7rem">
        ${esc(t('auth.forgotPassword'))}
      </button>

      <p class="muted" style="font-size:.8rem;margin-top:1rem">
        ${esc(t('auth.noPassword'))}
      </p>
    </section></main>`;

    bindLanguageSelectors($('#app'));
    bindPublicLanguageSelectors(renderLogin);

    $('#forgot-password').onclick=
      ()=>forgotPassword();

    $('#login-form').onsubmit=async e=>{
      e.preventDefault();

      const b=e.submitter;
      busy(b);

      try{
        const out=await server(
          'loginWithPassword',
          $('#email').value,
          $('#password').value
        );

        state.token=out.token;
        state.user=out.user;
        state.cache={};

        localStorage.setItem(
          'parking_token',
          out.token
        );

        try{
          const boot=await call('bootstrap');
          state.user=boot.user||state.user;
          state.cache.bootstrap=boot;
          applyParkingSettings(
            boot.settings
          );
        }catch(_e){}

        let publicState={};

        try{
          publicState=
            await server('getPublicAppState');
        }catch(_e){}

        if(
          publicState?.maintenance?.enabled &&
          !state.user?.IsRoot
        ){
          renderMaintenanceScreen(publicState);
          return;
        }

        if(await handleOfficialPdfEmailDownload())return;

        const roles=userRoles();
        const startRole=
          preferredUiRole(roles);

        saveUiState({
          activeRole:startRole,
          view:defaultViewForRole(startRole)
        });

        state.activeRole=startRole;

        shell();

        const deep=new URLSearchParams(location.search);
        const incident=deep.get('openIncident'),request=deep.get('openRequest');
        if(activeUiRole()==='ADMIN'&&incident&&/^[a-f0-9-]{36}$/i.test(incident)){
          state.cache.incidentFocus=incident;go('incidents');
        }else if(activeUiRole()==='ADMIN'&&request&&/^[a-f0-9-]{36}$/i.test(request)){
          state.cache.requestFocus=request;go('requests');
        }else if(activeUiRole()==='PROPIETARIO'&&incident&&/^[a-f0-9-]{36}$/i.test(incident)){
          state.cache.ownerNavPreset={view:'ownerIncidents',incidentId:incident};go('ownerIncidents');
        }else if(activeUiRole()==='PROPIETARIO'&&request&&/^[a-f0-9-]{36}$/i.test(request)){
          state.cache.ownerNavPreset={view:'ownerRequests',requestId:request};go('ownerRequests');
        }else if(
          INITIAL_TOKEN &&
          activeUiRole()==='CONTROL'
        ){
          state.view='control';
          rememberCurrentView('control');
          renderNav();
          await control(INITIAL_TOKEN);
        }else{
          go(
            defaultViewForRole(
              activeUiRole()
            )
          );
        }
      }catch(x){
        toast(x.message,true);
        busy(b,false);
      }
    };
  };

  renderLogin();

  if(!Object.keys(appSettings()).length){
    server('getPublicParkingSettings')
      .then(settings=>{
        state.cache.bootstrap=
          Object.assign(
            {},
            state.cache.bootstrap||{},
            {settings}
          );

        applyParkingSettings(settings);

        if(!state.token){
          renderLogin();
        }
      })
      .catch(e=>
        console.warn(
          'No se pudo cargar la configuración pública',
          e
        )
      );
  }
}

function isMobileViewport(){return window.matchMedia&&window.matchMedia('(max-width:720px)').matches}
function userManualUrl(){
  const language=currentLanguage()==='en'?'en':'es';
  // One shared Pages manual for PRE and PRO.
  return 'https://comunidad-digital-apps.github.io/parking-comunidad/docs/user-manual/manual.html?lang='+language;
}

function openUserManual(){
  window.open(
    userManualUrl(),
    '_blank',
    'noopener,noreferrer'
  );
}

function renderProfileLanguageSettings(){
  const main=$('#main');

  if(
    !main ||
    state.view!=='profile' ||
    main.querySelector('#profile-language-settings')
  ){
    return;
  }

  const section=document.createElement('section');

  section.className='card profile-language-card';
  section.id='profile-language-settings';

  section.innerHTML=`
    <h3>${esc(t('language.selector'))}</h3>
    <p class="muted profile-language-help">
      ${currentLanguage()==='en'
        ?'Choose the language used by the application and user manual.'
        :'Selecciona el idioma de la aplicación y del manual de usuario.'}
    </p>
    ${languageSelectorHtml(
      'language-switch profile-language-switch'
    )}
  `;

  main.prepend(section);

  bindLanguageSelectors(section);
}

function canViewConfiguration(){return activeUiRole()==='ADMIN'}
function navigationItemsForRole(role){
  const views={
    ADMIN:[
      'dashboard',
      'dataReview',
      'users',
      'housing',
      'vehicles',
      'incidents',
      'requests',
      'audit',
      'config'
    ],
    CONTROL:[
      'control',
      'incidents'
    ],
    PROPIETARIO:[
      'ownerHome',
      'ownerHousing',
      'ownerVehicles',
      'ownerIncidents',
      'ownerRequests'
    ]
  }[role]||[];

  return views.map(
    view=>[view,viewLabel(view)]
  );
}

function mobileNavigationForRole(role){
  if(role==='ADMIN'){
    return {
      primary:[
        ['dashboard',viewLabel('ownerHome'),'⌂'],
        ['housing',viewLabel('housing'),'⌂'],
        ['vehicles',viewLabel('vehicles'),'▣']
      ],
      more:[
        'dataReview',
        'users',
        'incidents',
        'requests',
        'config'
      ].map(
        view=>[view,viewLabel(view)]
      )
    };
  }

  if(role==='CONTROL'){
    return {
      primary:[
        ['control',viewLabel('control'),'✓'],
        ['incidents',viewLabel('incidents'),'!']
      ],
      more:[]
    };
  }

  return {
    primary:[
      ['ownerHome',viewLabel('ownerHome'),'⌂'],
      ['ownerHousing',viewLabel('housing'),'⌂'],
      ['ownerVehicles',viewLabel('vehicles'),'▣']
    ],
    more:[
      'ownerIncidents',
      'ownerRequests'
    ].map(
      view=>[view,viewLabel(view)]
    )
  };
}

function shell(){
  const roles=userRoles();
  const active=activeUiRole();

  const roleSelector=
    roles.length>1
      ?`<label class="role-switch-wrap">
          <span>${esc(t('shell.profile'))}</span>
          <select id="role-switch" class="role-switch" aria-label="${esc(t('shell.activeProfile'))}">
            ${roles.map(r=>`<option value="${esc(r)}" ${r===active?'selected':''}>${esc(translateRole(r))}</option>`).join('')}
          </select>
        </label>`
      :`<span class="role-single">${esc(translateRole(active))}</span>`;

  const mobileRoleSelector=
    roles.length>1
      ?`<div class="mobile-role-row">
          <span>${esc(t('shell.profile'))}</span>
          <select id="mobile-role-switch" class="mobile-role-switch" aria-label="${esc(t('shell.activeProfile'))}">
            ${roles.map(r=>`<option value="${esc(r)}" ${r===active?'selected':''}>${esc(translateRole(r))}</option>`).join('')}
          </select>
        </div>`
      :`<div class="mobile-role-row">
          <span>${esc(t('shell.profile'))}</span>
          <b>${esc(translateRole(active))}</b>
        </div>`;

  $('#app').innerHTML=`
    <header class="top">
      <div class="brand">
        ${appBrandHtml(true)}
      </div>

      <div class="mobile-header-actions">
        <button
          type="button"
          class="mobile-icon-btn mobile-user-trigger"
          id="mobile-user-trigger"
          aria-label="${esc(t('shell.openMenu'))}"
          aria-expanded="false"
          title="${esc(t('shell.menu'))}"
        >☰</button>
      </div>

      <div
        class="mobile-user-menu"
        id="mobile-user-menu"
        aria-hidden="true"
      >
        <div class="mobile-user-summary">
          <b>${esc(state.user.Nombre)}</b>
          <span>${esc(state.user.Email||'')}</span>
        </div>

        ${mobileRoleSelector}

        <div style="padding:.35rem .7rem">
          ${languageSelectorHtml(
            'language-switch mobile-language-switch'
          )}
        </div>

        <button
          type="button"
          class="mobile-menu-action mobile-menu-search"
          id="mobile-menu-search"
        >
          <span>⌕</span>
          <span>${esc(t('common.search'))}</span>
        </button>

        <button
          type="button"
          class="mobile-menu-action"
          id="mobile-profile"
        >
          <span>👤</span>
          <span>${esc(t('auth.myData'))}</span>
        </button>

        <button
          type="button"
          class="mobile-menu-action"
          id="mobile-user-manual"
        >
          <span>?</span>
          <span>${esc(t('shell.userManual'))}</span>
        </button>

        <button
          type="button"
          class="mobile-menu-action danger-text"
          id="mobile-logout"
        >
          <span>↪</span>
          <span>${esc(t('auth.signOut'))}</span>
        </button>
      </div>

      <div class="who">
        <div class="who-main-row">
          <button
            type="button"
            class="manual-icon-btn"
            id="user-manual"
            aria-label="${esc(t('shell.userManual'))}"
            title="${esc(t('shell.userManual'))}"
          >?</button>

          <button
            type="button"
            class="who-name"
            id="profile-link"
            aria-label="${esc(t('shell.openMyData'))}"
            title="${esc(t('shell.openMyData'))}"
          >
            <span class="who-name-text">
              ${esc(state.user.Nombre)}
            </span>

            <span class="who-profile-hint">
              ${esc(t('auth.myData'))}
            </span>
          </button>
        </div>

        <div class="who-role">
          ${roleSelector}
        </div>
      </div>

      <button
        class="secondary"
        id="logout"
      >
        ${esc(t('auth.signOut'))}
      </button>
    </header>

    <div class="section-nav">
      <nav class="nav" id="nav"></nav>

      <button
        type="button"
        class="global-search-trigger global-search-trigger-desktop"
        id="global-search-trigger"
        aria-label="${esc(t('common.search'))}"
        title="${esc(t('common.search'))}"
      >
        ⌕
        <span>${esc(t('common.search'))}</span>
      </button>
    </div>

    <nav
      class="mobile-dock"
      id="mobile-nav"
      data-role="${esc(active)}"
      aria-label="${esc(t('shell.mobileNavigation'))}"
    ></nav>

    <div
      class="mobile-more-sheet"
      id="mobile-more-sheet"
      aria-hidden="true"
    >
      <button
        type="button"
        class="mobile-sheet-backdrop"
        id="mobile-more-backdrop"
        aria-label="${esc(t('shell.closeMenu'))}"
      ></button>

      <section
        class="mobile-sheet-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="mobile-more-title"
      >
        <div class="mobile-sheet-handle"></div>

        <div class="mobile-sheet-head">
          <b id="mobile-more-title">
            ${esc(t('shell.moreSections'))}
          </b>

          <button
            type="button"
            class="mobile-sheet-close"
            id="mobile-more-close"
            aria-label="${esc(t('common.close'))}"
          >×</button>
        </div>

        <div
          class="mobile-more-list"
          id="mobile-more-list"
        ></div>
      </section>
    </div>

    <main
      class="wrap"
      id="main"
    ></main>
  `;

  bindLanguageSelectors($('#app'));

  const profileLink=$('#profile-link');

  if(profileLink){
    profileLink.addEventListener(
      'click',
      e=>{
        e.preventDefault();
        go('profile');
      }
    );
  }

  document
    .querySelectorAll('.global-search-trigger')
    .forEach(
      searchBtn=>
        searchBtn.addEventListener(
          'click',
          ()=>openGlobalSearchOverlay()
        )
    );

  const menuSearch=
    $('#mobile-menu-search');

  if(menuSearch){
    menuSearch.onclick=()=>{
      closeMobileMenus();
      openGlobalSearchOverlay();
    };
  }

  const mobileTrigger=
    $('#mobile-user-trigger');

  if(mobileTrigger){
    mobileTrigger.onclick=e=>{
      e.stopPropagation();
      toggleMobileUserMenu();
    };
  }

  const mobileProfile=
    $('#mobile-profile');

  if(mobileProfile){
    mobileProfile.onclick=()=>{
      closeMobileMenus();
      go('profile');
    };
  }

  const manualButton=$('#user-manual');

  if(manualButton){
    manualButton.onclick=()=>{
      openUserManual();
    };
  }

  const mobileManual=$('#mobile-user-manual');

  if(mobileManual){
    mobileManual.onclick=()=>{
      closeMobileMenus();
      openUserManual();
    };
  }

  const rs=$('#role-switch');

  if(rs){
    rs.addEventListener(
      'change',
      ()=>setActiveUiRole(rs.value)
    );
  }

  const mrs=$('#mobile-role-switch');

  if(mrs){
    mrs.addEventListener(
      'change',
      ()=>setActiveUiRole(mrs.value)
    );
  }

  const doLogout=async()=>{
    if(state.authClosing)return;
    closeMobileMenus();
    state.authClosing=true;
    // Invalida los callbacks de navegación antes de cerrar Supabase Auth.
    state.navSeq++;
    const token=state.token;
    let remoteFailure=null;
    try{
      await server('logout',token);
    }catch(error){
      remoteFailure=error;
      if(error?.message==='No se pudo cerrar sesión; reintentá.'){
        state.authClosing=false;
        toast(error.message,true);
        return;
      }
      try{
        const client=window.parkingSupabase;
        if(!client?.auth)throw new Error('Supabase client missing');
        const result=await client.auth.signOut({scope:'local'});
        if(result.error){
          // 'Auth session missing' indica que el cierre ya se produjo.
          const current=await client.auth.getSession();
          if(current.error||current.data?.session)throw result.error;
        }
      }catch(localFailure){
        state.authClosing=false;
        toast('No se pudo cerrar sesión; reintentá.',true);
        console.error('Logout failed locally',localFailure);
        return;
      }
    }
    // SIGNED_OUT puede haberlo limpiado ya; esta operación es idempotente.
    clearAuthenticatedUi();
    if(remoteFailure)toast('Sesión cerrada en este dispositivo; no se confirmó el cierre remoto.',true);
  };

  $('#logout').onclick=doLogout;

  const mobileLogout=
    $('#mobile-logout');

  if(mobileLogout){
    mobileLogout.onclick=doLogout;
  }

  const moreClose=
    $('#mobile-more-close');

  const moreBackdrop=
    $('#mobile-more-backdrop');

  if(moreClose){
    moreClose.onclick=
      closeMobileMore;
  }

  if(moreBackdrop){
    moreBackdrop.onclick=
      closeMobileMore;
  }

  renderNav();
}

function renderMobileNavigation(){
  const role=activeUiRole(),model=mobileNavigationForRole(role),dock=$('#mobile-nav'),moreList=$('#mobile-more-list');if(!dock||!moreList)return;
  dock.dataset.role=role;
  const isMoreActive=model.more.some(([v])=>v===state.view),hasMore=model.more.length>0;
  const dockItems=model.primary.map(([v,l,icon])=>`<button type="button" class="mobile-dock-item ${state.view===v?'active':''}" data-mobile-view="${v}"><span class="mobile-dock-icon">${icon}</span><span>${esc(l)}</span></button>`);
  if(hasMore)dockItems.push(`<button type="button" class="mobile-dock-item ${isMoreActive?'active':''}" id="mobile-more-trigger"><span class="mobile-dock-icon">•••</span><span>${esc(t('shell.more'))}</span></button>`);
  dock.dataset.count=String(dockItems.length);dock.innerHTML=dockItems.join('');
  moreList.innerHTML=model.more.map(([v,l])=>`<button type="button" class="mobile-more-item ${state.view===v?'active':''}" data-mobile-view="${v}"><span>${esc(l)}</span><span aria-hidden="true">›</span></button>`).join('');
  dock.querySelectorAll('[data-mobile-view]').forEach(b=>b.onclick=()=>{const view=b.dataset.mobileView;closeMobileMenus();go(view)});
  moreList.querySelectorAll('[data-mobile-view]').forEach(b=>b.onclick=()=>{const view=b.dataset.mobileView;closeMobileMenus();go(view)});
  const moreTrigger=$('#mobile-more-trigger');if(moreTrigger)moreTrigger.onclick=openMobileMore;
  const sheet=$('#mobile-more-sheet');if(sheet&&!hasMore){sheet.classList.remove('open');sheet.setAttribute('aria-hidden','true')}
}
function renderNav(){
  const role=activeUiRole(),items=navigationItemsForRole(role),nav=$('#nav');if(!nav)return;
  nav.innerHTML=items.map(([v,l])=>`<button data-view="${v}" class="${state.view===v?'active':''}">${l}</button>`).join('');
  nav.querySelectorAll('button[data-view]').forEach(b=>b.onclick=()=>go(b.dataset.view));
  renderMobileNavigation();
}
function mobileOutsideClick(e){const menu=$('#mobile-user-menu'),trigger=$('#mobile-user-trigger');if(menu&&menu.classList.contains('open')&&!menu.contains(e.target)&&!trigger?.contains(e.target))closeMobileUserMenu()}
function toggleMobileUserMenu(){const menu=$('#mobile-user-menu'),trigger=$('#mobile-user-trigger');if(!menu)return;const open=!menu.classList.contains('open');closeMobileMore();menu.classList.toggle('open',open);menu.setAttribute('aria-hidden',String(!open));if(trigger)trigger.setAttribute('aria-expanded',String(open));document.removeEventListener('click',mobileOutsideClick);if(open)setTimeout(()=>document.addEventListener('click',mobileOutsideClick),0)}
function closeMobileUserMenu(){const menu=$('#mobile-user-menu'),trigger=$('#mobile-user-trigger');document.removeEventListener('click',mobileOutsideClick);if(menu){menu.classList.remove('open');menu.setAttribute('aria-hidden','true')}if(trigger)trigger.setAttribute('aria-expanded','false')}
function openMobileMore(){const sheet=$('#mobile-more-sheet');if(!sheet||!$('#mobile-more-list')?.children.length)return;closeMobileUserMenu();sheet.classList.add('open');sheet.setAttribute('aria-hidden','false');document.body.classList.add('mobile-sheet-open')}
function closeMobileMore(){const sheet=$('#mobile-more-sheet');if(sheet){sheet.classList.remove('open');sheet.setAttribute('aria-hidden','true')}document.body.classList.remove('mobile-sheet-open')}
function closeMobileMenus(){closeMobileUserMenu();closeMobileMore()}
function stopScanner(){if(state.scanner){try{state.scanner.stop().catch(()=>{})}catch(e){}state.scanner=null}}
function viewLabel(view){const key={dashboard:'dashboard',search:null,config:'config',dataReview:'dataReview',users:'users',housing:'housing',vehicles:'vehicles',incidents:'incidents',requests:'requests',audit:'audit',control:'control',ownerHome:'ownerHome',ownerHousing:'ownerHousing',ownerVehicles:'ownerVehicles',ownerRequests:'ownerRequests',ownerIncidents:'ownerIncidents',profile:'profile'}[view];return key?t(`nav.${key}`):(view==='search'?t('common.search'):'Parking')}
function renderLoading(view){const main=$('#main');if(!main)return;main.innerHTML=`<section class="card loading-state"><div class="spinner"></div><h2>${esc(viewLabel(view))}</h2><p class="muted">${esc(t('common.loading'))}</p></section>`}
function go(view){if(state.authClosing||!state.token||!state.user)return;if(view==='audit'&&activeUiRole()==='ADMIN'&&isMobileViewport())view='dashboard';if(view==='config'&&!canViewConfiguration()){view=defaultViewForRole(activeUiRole());toast(t('errors.configurationForbidden'),true)}if(view==='control'&&activeUiRole()!=='CONTROL'){view=defaultViewForRole(activeUiRole())}closeMobileMenus();stopScanner();state.view=view;rememberCurrentView(view);state.navSeq++;renderNav();renderLoading(view);const navGeneration=state.navSeq;const fn=({dashboard,search:globalSearchView,config:configurationView,dataReview:consistencyReviewView,users,housing,vehicles,incidents,requests,audit,control,ownerHome,ownerHousing,ownerVehicles,ownerIncidents,ownerRequests,profile}[view]||ownerHome);Promise.resolve()
  .then(()=>state.authClosing||!state.token||navGeneration!==state.navSeq?null:fn())
  .then(()=>{
    if(state.authClosing||!state.token||navGeneration!==state.navSeq)return;
    enhanceMobileFilterBars();

    if(view==='profile'){
      renderProfileLanguageSettings();
    }
  })
  .catch(err)}
function err(e){if(state.authClosing||(!state.token&&!$('#main')))return;const message=(e&&e.message)||String(e)||t('errors.loadGeneric');toast(message,true);const main=$('#main');if(!main)return;const stillLoading=!!main.querySelector('.loading-state,.spinner')||!main.textContent.trim();if(stillLoading){const view=state.view;main.innerHTML=`<section class="card retry-state"><h2>${esc(t('errors.loadView',{view:viewLabel(view)}))}</h2><p class="muted">${esc(message)}</p><div class="actions"><button id="retry-view">${esc(t('common.retry'))}</button><button class="secondary" id="retry-home">${esc(t('common.home'))}</button></div></section>`;$('#retry-view').onclick=()=>go(view);$('#retry-home').onclick=()=>go(defaultViewForRole(activeUiRole()))}}
async function dashboard(){
  try{
    const d=await call('dashboard'),pct=d.slotCapacity?Math.round((d.occupiedSlots/d.slotCapacity)*100):0;
    const card=(value,label,detail='',action='',alert=false)=>`<article class="summary-card ${action?'clickable':''} ${alert?'alert':''}" ${action?`data-summary-action="${action}"`:''}><b>${esc(value)}</b><span>${esc(label)}</span>${detail?`<small>${esc(detail)}</small>`:''}</article>`;
    const attention=(d.attention||[]).map((x,i)=>`<div class="attention-item"><div><strong>${esc(x.label)}</strong><span>${esc(x.detail||'')}</span></div><button class="secondary summary-attention" data-i="${i}">Ver</button></div>`).join('')||'<div class="card empty">No hay elementos que requieran atención especial.</div>';
    $('#main').innerHTML=`<section class="hero"><h1>Resumen del parking</h1><p>Estado operativo, pendientes y elementos que requieren atención.</p></section>
      <section class="summary-section"><div class="head"><h2>Estado general</h2></div><div class="summary-grid">
        ${card(d.activeHousing,'Viviendas activas',`${d.totalHousing} registradas`,'housing')}
        ${card(d.housingWithVehicles??0,'Viviendas con vehículos','Al menos uno activo','coverage-with')}
        ${card(d.housingWithoutVehicles??0,'Viviendas sin vehículos','Sin vehículos activos','coverage-without')}
        ${card(`${d.housingVehicleCoveragePct??0}%`,'Cobertura de vehículos','Sobre viviendas activas','coverage-all')}
        ${card(d.activeSlotVehicles,'Vehículos con slot activos','','vehicles-active-slot')}
        ${card(d.activeMotorcycles,'Motos activas','Control por matrícula','vehicles-motorcycles')}
        ${card(d.suspendedVehicles,'Suspendidos','','vehicles-suspended',d.suspendedVehicles>0)}
        ${card(d.inactiveVehicles||0,'Desasignados','','vehicles-inactive',d.inactiveVehicles>0)}
        ${card(d.lowVehicles,'De baja','','vehicles-low')}
        <article class="summary-card"><b>${esc(d.occupiedSlots)}</b><span>Slots ocupados</span><small>${esc(d.availableSlots)} libres de ${esc(d.slotCapacity)}</small><div class="slot-meter"><span style="width:${Math.max(0,Math.min(100,pct))}%"></span></div></article>
      </div></section>
      <section class="summary-section" id="coverage-detail" hidden><div class="head"><h2>Viviendas y vehículos</h2><button type="button" class="secondary" id="coverage-detail-close">Cerrar</button></div><div id="coverage-detail-content"></div></section>
      <section class="summary-section"><div class="head"><h2>Pendientes</h2></div><div class="summary-grid">
        ${card(d.pendingRequests,'Solicitudes abiertas','Requieren revisión','requests',d.pendingRequests>0)}
        ${card(d.openIncidents,'Incidencias abiertas','Pendientes de resolución','incidents',d.openIncidents>0)}
        ${card(d.repeatOpenIncidents||0,'Incidencias con seguimiento','Más de un intento registrado','incidents-followup',(d.repeatOpenIncidents||0)>0)}
        ${card(d.activeWithoutQr,'Activos sin QR válido','No incluye motos','vehicles-active-revoked',d.activeWithoutQr>0)}
        ${card(d.temporary,'Temporales vigentes','','vehicles-temporary')}
        ${card(d.temporaryExpiring7,'Temporales que vencen ≤ 7 días','Revisar próximos vencimientos','vehicles-temporary-expiring',d.temporaryExpiring7>0)}
      </div></section>
      <section class="summary-section"><div class="head"><h2>Actividad últimos 30 días</h2></div><div class="summary-grid">
        ${card(d.incidents30,'Incidencias registradas',trendText(d.trends?.incidents),'incidents30')}
        ${card(d.requests30,'Solicitudes registradas',trendText(d.trends?.requests),'requests30')}
        ${card(d.newVehicles30,'Altas de vehículos',trendText(d.trends?.vehicles),'vehicles')}
      </div></section>
      <section class="summary-section"><div class="head"><h2>Requiere atención</h2></div><div class="attention-list">${attention}</div></section>`;
    const coverageSection=$('#coverage-detail'),coverageContent=$('#coverage-detail-content');
    const renderCoverage=(filter)=>{
      const all=Array.isArray(d.housingVehicleCoverage)?d.housingVehicleCoverage:[];
      const rows=all.filter(h=>filter==='all'||(filter==='with'?h.activeVehicleCount>0:h.activeVehicleCount===0));
      const heading=filter==='with'?'Viviendas con vehículos':filter==='without'?'Viviendas sin vehículos':'Todas las viviendas activas';
      coverageContent.innerHTML=`<p class="subtle">${esc(heading)} · ${esc(rows.length)} de ${esc(all.length)}</p><div class="tablebox"><table class="table"><thead><tr><th>Bloque</th><th>Planta</th><th>Apartamento</th><th>Responsable</th><th>Vehículos activos</th></tr></thead><tbody>${rows.map(h=>`<tr><td>${esc(h.Bloque||'')}</td><td>${esc(h.Planta||'')}</td><td>${esc(h.Apartamento||'')}</td><td>${esc(h.Responsable||'—')}</td><td>${esc(h.activeVehicleCount)}</td></tr>`).join('')||'<tr><td colspan="5">Sin viviendas para este filtro.</td></tr>'}</tbody></table></div>`;
      coverageSection.hidden=false;
      state.cache.coverageFilter=filter;
      coverageSection.scrollIntoView({block:'start',behavior:'smooth'});
    };
    const coverageActions={'coverage-with':'with','coverage-without':'without','coverage-all':'all'};
    document.querySelectorAll('[data-summary-action]').forEach(el=>el.onclick=()=>{
      const action=el.dataset.summaryAction;
      if(coverageActions[action]){renderCoverage(coverageActions[action]);return;}
      openSummaryAction(action);
    });
    $('#coverage-detail-close').onclick=()=>{coverageSection.hidden=true;delete state.cache.coverageFilter;};
    if(state.cache.coverageFilter)renderCoverage(state.cache.coverageFilter);
    document.querySelectorAll('.summary-attention').forEach(b=>b.onclick=()=>openSummaryAttention((d.attention||[])[Number(b.dataset.i)]));
  }catch(e){err(e)}
}
function openSummaryAction(action){
  if(action==='requests'){state.cache.requestPreset={status:'Abierta'};go('requests');return}if(action==='requests30'){state.cache.requestPreset={status:'',period:'30',resetFilters:true};go('requests');return}if(action==='incidents'){state.cache.incidentPreset={status:'Abierta'};go('incidents');return}if(action==='housing'){state.cache.tablePreset={kind:'housing',filters:{Estado:'Activa'}};go('housing');return}
  if(action==='vehicles-active-slot'){state.cache.tablePreset={kind:'vehicles',filters:{Estado:'Activo',__Clase:'Vehículo con slot'}};go('vehicles');return}
  if(action==='vehicles-motorcycles'){state.cache.tablePreset={kind:'vehicles',filters:{Estado:'Activo',__Clase:'Moto'}};go('vehicles');return}
  if(action==='vehicles-suspended'){state.cache.tablePreset={kind:'vehicles',filters:{Estado:'Suspendido'}};go('vehicles');return}
  if(action==='vehicles-inactive'){state.cache.tablePreset={kind:'vehicles',filters:{Estado:'Desasignado'}};go('vehicles');return}
  if(action==='vehicles-low'){state.cache.tablePreset={kind:'vehicles',filters:{Estado:'Baja'}};go('vehicles');return}
    if(action==='incidents-followup'){state.cache.incidentPreset={status:'Abierta',followup:true};go('incidents');return}
  if(action==='incidents30'){state.cache.incidentPreset={status:'',period:'30',resetFilters:true};go('incidents');return}
  if(action==='vehicles-active-revoked'){state.cache.tablePreset={kind:'vehicles',filters:{Estado:'Activo',QR_Estado:'Revocado',__Clase:'Vehículo con slot'}};go('vehicles');return}
  if(action==='vehicles-temporary'){state.cache.tablePreset={kind:'vehicles',filters:{__Temporal:'Vigente'}};go('vehicles');return}
  if(action==='vehicles-temporary-expiring'){state.cache.tablePreset={kind:'vehicles',filters:{__Temporal:'Vence en 7 días'}};go('vehicles');return}
  if(action==='vehicles'){go('vehicles')}
}
function openSummaryAttention(item){if(!item)return;if(item.requestId){state.cache.requestFocus=item.requestId;go('requests');return}if(item.incidentId){state.cache.incidentFocus=item.incidentId;go('incidents');return}if(item.vehicleId){state.cache.tablePreset={kind:'vehicles',search:item.label.split(' · ')[0]};go('vehicles');return}if(item.housingId){state.cache.tablePreset={kind:'housing',search:item.label};go('housing')}}
const configs={
 users:{action:'listUsers',save:'saveUser',id:'ID_Usuario',title:'Usuarios',cols:['Nombre','Email','ViviendasAsignadas','Rol','Estado','LastAccessAt'],fields:[['Email','Email','email'],['Nombre','Nombre','text'],['Rol','Perfiles','roles'],['Estado','Estado','select:Activo|Inactivo']]},
 housing:{action:'listHousing',save:'saveHousing',id:'ID_Vivienda',title:'Viviendas',cols:['Vivienda','Responsable','Estado'],fields:[['Bloque','Bloque','text'],['Planta','Planta','text'],['Apartamento','Apartamento','text'],['Responsable','Propietario','owner'],['Estado','Estado','select:Activa|Inactiva'],['Observaciones','Observaciones','textarea']]},
 vehicles:{action:'listVehicles',save:'saveVehicle',id:'ID_Vehiculo',title:'Vehículos',cols:['MatriculaHabitual','MatriculaTemporal','VigenciaTemporal','ID_Vivienda','Slot','Clase','Estado','QR_Estado'],fields:[['ID_Vivienda','Vivienda','housing'],['Slot','Slot','select:1|2'],['MatriculaHabitual','Matrícula habitual','text'],['Marca','Marca','text'],['Modelo','Modelo','text'],['Tipo','Tipo','select:Particular|Empresa|Alquiler|Moto|Otro'],['Estado','Estado','select:Activo|Desasignado|Suspendido|Baja'],['QR_Estado','Estado QR','select:Activo|Revocado'],['Observaciones','Observaciones','textarea']]}
};
function users(){manager('users')}function housing(){manager('housing')}function vehicles(){manager('vehicles')}
function housingLabel(h){return `Bloque ${h.Bloque}, ${h.Planta} ${h.Apartamento}${h.Propietario?' — '+h.Propietario:''}${h.Estado&&h.Estado!=='Activa'?' ('+h.Estado+')':''}`}
function housingShort(h){return h?`Bloque ${h.Bloque}, ${h.Planta} ${h.Apartamento}`:''}
function ownerLabel(u){return `${u.Nombre}${u.Email?' — '+u.Email:''}`}
function dateEs(v){if(!v)return '';const p=String(v).slice(0,10).split('-');return p.length===3?`${p[2]}/${p[1]}/${p[0]}`:v}
function temporaryActive(v){return !!(v&&v.Estado==='Activo'&&v.PeriodoTemporalActual)}
function userAssignedHousing(row){const opts=state.cache.formOptions||{},email=String(row?.Email||'').trim().toLowerCase();return (opts.housing||[]).filter(h=>String(h.Responsable||'').trim().toLowerCase()===email).sort((a,b)=>naturalSort(housingShort(a),housingShort(b)))}
function displayCell(kind,row,col){const opts=state.cache.formOptions||{};if(kind==='users'&&col==='ViviendasAsignadas'){const hs=userAssignedHousing(row);return hs.length?hs.map(housingShort).join(' · '):'—'}if(kind==='housing'&&col==='Vivienda')return housingShort(row);if(kind==='vehicles'&&col==='ID_Vivienda'){const h=(opts.housing||[]).find(x=>x.ID_Vivienda===row.ID_Vivienda);return h?housingShort(h):row.ID_Vivienda}if(kind==='housing'&&col==='Responsable'){const email=String(row.Responsable||'').trim(),u=(opts.owners||[]).find(x=>String(x.Email||'').trim().toLowerCase()===email.toLowerCase()),name=String(row.Propietario||u?.Nombre||'').trim();if(name&&name.toLowerCase()!==email.toLowerCase())return `<b>${esc(name)}</b>${email?`<span class="subtle">${esc(email)}</span>`:''}`;return email||'Sin responsable'}if(kind==='vehicles'&&col==='MatriculaTemporal'){if(row.PeriodoTemporalActual)return row.PeriodoTemporalActual.MatriculaTemporal;if(row.ProximoPeriodoTemporal)return row.ProximoPeriodoTemporal.MatriculaTemporal;return '—'}if(kind==='vehicles'&&col==='VigenciaTemporal'){if(row.PeriodoTemporalActual)return `${dateEs(row.PeriodoTemporalActual.Desde)} → ${dateEs(row.PeriodoTemporalActual.Hasta)}`;if(row.ProximoPeriodoTemporal)return `Desde ${dateEs(row.ProximoPeriodoTemporal.Desde)}`;return '—'}if(kind==='vehicles'&&col==='Clase')return row.Tipo==='Moto'?'Moto':'Vehículo';if(kind==='vehicles'&&col==='QR_Estado'&&row.Tipo==='Moto')return 'No aplica';if(kind==='users'&&col==='Rol')return String(row.Rol||'').split(',').join(' · ');if(kind==='users'&&col==='LastAccessAt')return row.LastAccessAt?shortDateTime(row.LastAccessAt):'—';return row[col]}
function renderDisplayCell(kind,row,col){const value=displayCell(kind,row,col);return kind==='housing'&&col==='Responsable'?value:esc(value)}
function columnLabel(col){const labels={LastAccessAt:'Último acceso',ViviendasAsignadas:'Viviendas asignadas',ID_Vivienda:'Vivienda',MatriculaHabitual:'Matrícula habitual',MatriculaTemporal:'Matrícula temporal',VigenciaTemporal:'Vigencia temporal',Clase:'Clase',QR_Estado:'Estado QR'};return labels[col]||col}
function rowSearchText(kind,row){const opts=state.cache.formOptions||{};let parts=Object.values(row||{});if(kind==='users')parts=parts.concat(userAssignedHousing(row).map(h=>housingShort(h)));if(kind==='vehicles'){const h=(opts.housing||[]).find(x=>x.ID_Vivienda===row.ID_Vivienda);if(h)parts=parts.concat([housingLabel(h),h.Propietario||''])}if(kind==='housing')parts.push(housingShort(row));return parts.join(' ').toLowerCase()}
function filterDefinitions(kind){if(kind==='users')return [['Rol','Rol',['ADMIN','CONTROL','PROPIETARIO']],['Estado','Estado',['Activo','Inactivo']]];if(kind==='housing')return [['Estado','Estado',['Activa','Inactiva']]];if(kind==='vehicles')return [['__Clase','Clase',['Vehículo','Moto']],['__Slot','Slot',['Con slot','Sin slot']],['__SolicitudesPendientes','Solicitudes',['Con abiertas','Sin abiertas']],['__IncidenciasPendientes','Incidencias',['Con abiertas','Sin abiertas']],['Estado','Estado',['Activo','Desasignado','Suspendido','Baja']],['QR_Estado','QR',['Activo','Revocado']],['__Temporal','Temporal',['Vigente','Vence en 7 días']]];return []}
function naturalSort(a,b){return String(a).localeCompare(String(b),'es',{numeric:true,sensitivity:'base'})}
function housingFilterOptions(){return state.cache.formOptions?.housing||[]}
function blockFilterHtml(){const blocks=[...new Set(housingFilterOptions().map(h=>String(h.Bloque||'').trim()).filter(Boolean))].sort(naturalSort);return `<div class="field"><label>Bloque</label><select data-filter="__Bloque" id="filter-block"><option value="">Todos</option>${blocks.map(v=>`<option value="${esc(v)}">${esc(v)}</option>`).join('')}</select></div>`}
function dwellingFilterHtml(){const hs=[...housingFilterOptions()].sort((a,b)=>naturalSort(housingShort(a),housingShort(b)));return `<div class="field"><label>Vivienda</label><select data-filter="__Vivienda" id="filter-housing"><option value="">Todas</option>${hs.map(h=>`<option value="${esc(h.ID_Vivienda)}" data-block="${esc(h.Bloque)}">${esc(housingShort(h))}</option>`).join('')}</select></div>`}
function renderFilterBar(kind){const defs=filterDefinitions(kind),locationFilters=kind==='housing'?blockFilterHtml():kind==='vehicles'?blockFilterHtml()+dwellingFilterHtml():'';const mobileToggle=`<div class="mobile-filter-toggle-wrap"><button type="button" class="secondary mobile-filter-toggle" id="${kind}-filter-toggle">Filtros</button></div>`;return `${mobileToggle}<div class="filterbar ${kind}-filterbar" id="filterbar"><div class="field filter-search"><label>Buscar</label><input class="search" id="table-search" placeholder="Buscar en ${kind==='vehicles'?'matrículas o vivienda':'esta sección'}..."></div>${locationFilters}${defs.map(([key,label,values])=>`<div class="field"><label>${label}</label><select data-filter="${key}"><option value="">Todos</option>${values.map(v=>`<option>${v}</option>`).join('')}</select></div>`).join('')}<button type="button" class="secondary hide" id="clear-filters">Limpiar</button><span class="count" id="filter-count"></span></div>`}
function ownerImportCanonicalRows(rows){
  const norm=v=>String(v||'').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');
  const pick=(r,names)=>{const entries=Object.entries(r||{}),wanted=names.map(norm);for(const [k,v] of entries){if(wanted.includes(norm(k)))return String(v??'').trim()}return ''};
  return (rows||[]).filter(r=>Object.values(r||{}).some(v=>String(v??'').trim())).map(r=>({
    ID_Vivienda:pick(r,['ID_Vivienda','ID Vivienda','IdVivienda']),
    Vivienda:pick(r,['Vivienda']),
    Bloque:pick(r,['Bloque']),
    Planta:pick(r,['Planta','Piso']),
    Apartamento:pick(r,['Apartamento','Puerta']),
    Estado:pick(r,['Estado']),
    Propietario:pick(r,['Propietario','Nombre','Nombre propietario']),
    Email:pick(r,['Email','Correo','Correo electrónico','Mail']),
    Observaciones:pick(r,['Observaciones','Observacion','Notas'])
  }));
}
async function ownerImportReadFile(file){
  if(!file)throw new Error('Selecciona un archivo Excel o CSV.');
  const XLSX=await ensureXlsx(),buffer=await file.arrayBuffer(),wb=XLSX.read(buffer,{type:'array',cellDates:false}),name=wb.SheetNames[0];
  if(!name)throw new Error('El archivo no contiene hojas.');
  const rows=ownerImportCanonicalRows(XLSX.utils.sheet_to_json(wb.Sheets[name],{defval:'',raw:false}));
  if(!rows.length)throw new Error('No se encontraron filas para importar.');
  if(!rows.some(r=>r.Vivienda||r.ID_Vivienda||(r.Bloque&&r.Planta&&r.Apartamento))||!rows.some(r=>r.Propietario)||!rows.some(r=>r.Email))throw new Error('La primera fila debe incluir vivienda (o Bloque/Planta/Apartamento), Propietario y Email.');
  return rows;
}
async function downloadOwnerImportTemplate(){
  try{
    const rows=await call('ownerImportTemplate');
    await downloadXlsx('Plantilla_Viviendas_Propietarios_Parking.xlsx',rows,['ID_Vivienda','Vivienda','Bloque','Planta','Apartamento','Estado','Propietario','Email','Observaciones'],'Viviendas y propietarios');
  }catch(e){err(e)}
}
function ownerImportPreviewMarkup(preview){
  const rows=preview.rows||[],shown=rows.slice(0,150);
  return `<div class="message ${preview.errorCount?'bad':''}"><b>${preview.validCount} fila${preview.validCount===1?'':'s'} válida${preview.validCount===1?'':'s'}</b> · ${preview.errorCount} error${preview.errorCount===1?'':'es'} · ${preview.uniqueUsers} propietario${preview.uniqueUsers===1?'':'s'} · ${preview.housingToCreate||0} vivienda${preview.housingToCreate===1?'':'s'} nueva${preview.housingToCreate===1?'':'s'} · ${preview.housingExisting||0} existente${preview.housingExisting===1?'':'s'}</div><div class="tablebox compact-table"><table class="table responsive-data-table"><thead><tr><th>Fila</th><th>Vivienda</th><th>Propietario</th><th>Email</th><th>Resultado</th></tr></thead><tbody>${shown.map(r=>`<tr><td data-label="Fila">${esc(r.rowNumber)}</td><td data-label="Vivienda"><b>${esc(r.Vivienda||r.ID_Vivienda||'—')}</b><div class="subtle">${esc([r.Bloque,r.Planta,r.Apartamento].filter(Boolean).join(' · '))}${r.createHousing?' · Nueva':''}</div></td><td data-label="Propietario">${esc(r.Propietario||'—')}</td><td data-label="Email">${esc(r.Email||'—')}</td><td data-label="Resultado"><span class="status ${r.status==='OK'?'':'bad'}">${esc(r.status)}</span><div class="subtle">${esc(r.status==='OK'?(r.action||'OK'):(r.message||'Error'))}</div></td></tr>`).join('')}</tbody></table></div>${rows.length>shown.length?`<div class="subtle">Mostrando las primeras ${shown.length} de ${rows.length} filas.</div>`:''}`;
}
function openOwnerImporter(){
  const host=$('#editor');state.cache.ownerImportRows=null;state.cache.ownerImportPreview=null;
  host.innerHTML=`<section class="card"><div class="head"><div><h2>Importar viviendas y propietarios</h2><p class="muted">Carga viviendas, propietarios y emails en una única operación. Los usuarios nuevos se crean como PROPIETARIO activo y sin contraseña.</p></div><button type="button" class="secondary" id="owner-import-close">Cerrar</button></div><div class="message"><b>Columnas necesarias:</b> Vivienda · Propietario · Email. La vivienda puede venir como <b>Bloque 1, 1 A</b> o <b>Bloque 1, 1º A</b>; ambos formatos se normalizan internamente a la misma vivienda.</div><div class="field" style="margin-top:1rem"><label><input type="checkbox" id="owner-import-create-housing"> Crear viviendas faltantes</label><span class="muted" style="font-size:.8rem">Desactivado: solo actualiza viviendas ya existentes. Activado: da de alta las que no encuentre.</span></div><div class="actions" style="margin:1rem 0"><button type="button" class="secondary" id="owner-template">Descargar plantilla</button><label class="btn" for="owner-import-file">Seleccionar Excel / CSV</label><input class="hide" id="owner-import-file" type="file" accept=".xlsx,.xls,.csv,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"></div><div id="owner-import-preview"></div><div class="actions hide" id="owner-import-confirm-wrap"><button type="button" id="owner-import-confirm">Confirmar importación</button></div></section>`;
  $('#owner-import-close').onclick=()=>host.innerHTML='';$('#owner-template').onclick=downloadOwnerImportTemplate;
  const runPreview=async()=>{const rows=state.cache.ownerImportRows,previewHost=$('#owner-import-preview'),wrap=$('#owner-import-confirm-wrap');if(!rows?.length)return;previewHost.innerHTML='<div class="card loading-state"><div class="spinner"></div><p>Validando archivo…</p></div>';wrap.classList.add('hide');try{const createMissingHousing=$('#owner-import-create-housing').checked,preview=await call('previewOwnerImport',{rows,createMissingHousing});state.cache.ownerImportPreview=preview;previewHost.innerHTML=ownerImportPreviewMarkup(preview);wrap.classList.toggle('hide',!preview.ok)}catch(x){state.cache.ownerImportPreview=null;previewHost.innerHTML=`<div class="message bad">${esc(x.message)}</div>`}};
  $('#owner-import-file').onchange=async e=>{const file=e.target.files[0];if(!file)return;const previewHost=$('#owner-import-preview'),wrap=$('#owner-import-confirm-wrap');wrap.classList.add('hide');try{previewHost.innerHTML='<div class="card loading-state"><div class="spinner"></div><p>Leyendo archivo…</p></div>';state.cache.ownerImportRows=await ownerImportReadFile(file);await runPreview()}catch(x){state.cache.ownerImportRows=null;state.cache.ownerImportPreview=null;previewHost.innerHTML=`<div class="message bad">${esc(x.message)}</div>`}};
  $('#owner-import-create-housing').onchange=runPreview;
  $('#owner-import-confirm').onclick=async()=>{const rows=state.cache.ownerImportRows,preview=state.cache.ownerImportPreview;if(!rows?.length||!preview?.ok)return;const createMissingHousing=$('#owner-import-create-housing').checked,b=$('#owner-import-confirm');const msg=`Se procesarán ${rows.length} fila(s): ${preview.housingToCreate||0} vivienda(s) nueva(s), ${preview.housingExisting||0} existente(s) y ${preview.uniqueUsers||0} propietario(s). ¿Continuar?`;if(!confirm(msg))return;busy(b);try{const out=await call('applyOwnerImport',{rows,createMissingHousing});toast(`Importación completada: ${out.housingCreated||0} vivienda(s) creada(s), ${out.housingAssigned+out.housingReassigned} vivienda(s) actualizada(s) y ${out.uniqueUsers} propietario(s).${out.welcomeEmailsQueued?` ${out.welcomeEmailsQueued} correo(s) de acceso quedaron en cola.`:''}`);state.cache.ownerImportRows=null;state.cache.ownerImportPreview=null;configurationView('data')}catch(x){err(x);busy(b,false)}};
  host.scrollIntoView({behavior:'smooth'});
}

async function printSelectedVehicleQrs(rows){
  const ids=[...document.querySelectorAll('.bulk-vehicle:checked')]
    .filter(x=>!x.closest('tr')?.classList.contains('hide'))
    .map(x=>String(x.value));

  if(!ids.length){
    toast('Selecciona al menos un vehículo.',true);
    return;
  }

  const selected=(rows||[]).filter(v=>
    ids.includes(String(v.ID_Vehiculo))
  );

  const valid=selected.filter(v=>{
    const tipo=String(v.Tipo||'').trim().toLowerCase();

    return (
      tipo!=='moto' &&
      v.Estado==='Activo' &&
      ['1','2'].includes(String(v.Slot||'')) &&
      v.QR_Estado==='Activo' &&
      !!String(v.QR_Token||'').trim()
    );
  });

  const omitted=selected.length-valid.length;

  if(!valid.length){
    toast(
      'La selección no contiene vehículos con QR activo disponible.',
      true
    );
    return;
  }

  try{
    await ensureQr();

    document.getElementById('bulk-qr-print-root')?.remove();

    const root=document.createElement('div');
    root.id='bulk-qr-print-root';
    root.className='bulk-qr-print-root';

    const cards=valid.map((v,i)=>`
      <section class="bulk-qr-print-card">
        <div class="bulk-qr-print-plate">
          ${esc(v.MatriculaHabitual||'—')}
        </div>
        <div
          class="bulk-qr-print-code"
          id="bulk-qr-code-${i}">
        </div>
      </section>
    `);

    const pages=[];

    for(let i=0;i<cards.length;i+=2){
      pages.push(`
        <div class="bulk-qr-print-page">
          ${cards.slice(i,i+2).join('')}
        </div>
      `);
    }

    root.innerHTML=pages.join('');
    document.body.appendChild(root);

    const qrImages=await Promise.all(
      valid.map(v=>qrPngDataUrl(v.QR_Token))
    );

    qrImages.forEach((url,i)=>{
      document.getElementById(`bulk-qr-code-${i}`).innerHTML=
        `<img src="${url}" alt="QR">`;
    });

    document.body.classList.add('bulk-qr-printing');

    const cleanup=()=>{
      document.body.classList.remove('bulk-qr-printing');
      root.remove();
    };

    window.addEventListener(
      'afterprint',
      cleanup,
      {once:true}
    );

    await new Promise(resolve=>requestAnimationFrame(resolve));
    await new Promise(resolve=>requestAnimationFrame(resolve));

    window.print();

    if(omitted){
      toast('Se omitieron vehículos sin QR activo.',true);
    }
  }catch(e){
    err(e);
  }
}

async function manager(kind){
  const c=configs[kind];
  try{
    const data=await call('managerData',{kind});let rows=data.rows;const opts=data.options;
    state.cache[kind]=rows;if(opts)state.cache.formOptions=opts;
    const userSort=state.cache.userSort||{key:'ViviendasAsignadas',dir:'asc'};
    if(kind==='users'){
      const housingValue=row=>{
        const hs=userAssignedHousing(row);
        return hs.length?housingShort(hs[0]):'';
      };
      rows=[...rows].sort((a,b)=>{
        let cmp=0;
        if(userSort.key==='Nombre'){
          cmp=naturalSort(a.Nombre||a.Email||'',b.Nombre||b.Email||'');
        }else{
          const av=housingValue(a),bv=housingValue(b);
          if(!av&&bv)return 1;
          if(av&&!bv)return -1;
          cmp=naturalSort(av,bv)||naturalSort(a.Nombre||a.Email||'',b.Nombre||b.Email||'');
        }
        return userSort.dir==='desc'?-cmp:cmp;
      });
      state.cache[kind]=rows;
    }
    if(kind==='vehicles'){state.cache.adminRequests=data.requests||[];state.cache.adminIncidents=data.incidents||[];const hm=new Map((opts?.housing||[]).map(h=>[h.ID_Vivienda,h]));rows=[...rows].sort((a,b)=>naturalSort(housingShort(hm.get(a.ID_Vivienda)),housingShort(hm.get(b.ID_Vivienda)))||naturalSort(a.MatriculaHabitual,b.MatriculaHabitual));state.cache[kind]=rows;}
    const actions=(r,i)=>{let inner='';if(kind==='users')inner=`<button class="secondary edit" data-i="${i}">Editar</button><button class="secondary password" data-i="${i}">Contraseña</button><button class="secondary close-sessions" data-i="${i}">Cerrar sesiones</button>`;else if(kind==='housing')inner=`<button class="secondary housing-detail" data-i="${i}">Ficha</button><button class="secondary edit" data-i="${i}">Editar</button><button class="secondary housing-vehicles" data-i="${i}">Vehículos</button>`;else if(kind==='vehicles'){const qr=r.Tipo==='Moto'?'':`<button class="secondary qr" data-i="${i}">QR</button>`,renew=r.Tipo!=='Moto'&&r.Estado==='Activo'&&['1','2'].includes(String(r.Slot||''))&&r.QR_Estado==='Revocado'?`<button class="secondary renew" data-i="${i}">Renovar QR</button>`:'';inner=`<button class="secondary vehicle-history" data-i="${i}">Historial</button>${r.Estado==='Activo'?`<button class="secondary replace-vehicle" data-i="${i}">Reemplazar</button>`:''}<button class="secondary edit" data-i="${i}">Editar</button><button class="secondary periods" data-i="${i}">Temporales</button>${qr}${renew}`}else inner=`<button class="secondary edit" data-i="${i}">Editar</button>`;return actionMenuHtml(inner)};
    const tableHtml=kind==='vehicles'?`<div class="tablebox compact-table admin-data-view vehicles-admin-view"><table class="table responsive-data-table vehicles-admin-table"><thead><tr><th><input type="checkbox" id="bulk-all"></th><th>Matrícula habitual</th><th>Matrícula temporal</th><th>Vigencia temporal</th><th>Vivienda</th><th>Slot</th><th>Clase</th><th>Estado</th><th>QR</th><th>Solicitudes</th><th>Incidencias</th><th>Acciones</th></tr></thead><tbody id="data-body">${rows.map((r,i)=>{const tmp=r.PeriodoTemporalActual,hasSlot=r.Tipo!=='Moto'&&['1','2'].includes(String(r.Slot||''));return `<tr data-i="${i}"><td data-label="Seleccionar"><input class="bulk-vehicle" type="checkbox" value="${esc(r.ID_Vehiculo)}"></td><td data-label="Matrícula habitual"><b>${esc(r.MatriculaHabitual||'—')}</b></td><td data-label="Matrícula temporal">${tmp?`<b class="temp-active">${esc(tmp.MatriculaTemporal)}</b>`:'—'}</td><td data-label="Vigencia temporal">${tmp?`${esc(dateEs(tmp.Desde))} → ${esc(dateEs(tmp.Hasta))}`:'—'}</td><td data-label="Vivienda">${esc(displayCell('vehicles',r,'ID_Vivienda'))}</td><td data-label="Slot">${esc(r.Tipo==='Moto'?'No aplica':hasSlot?'Slot '+r.Slot:'Sin slot')}</td><td data-label="Clase">${r.Tipo==='Moto'?'Moto':'Vehículo'}</td><td data-label="Estado"><span class="status ${r.Estado==='Activo'?'':'bad'}">${esc(r.Estado||'—')}</span></td><td data-label="QR">${esc(r.Tipo==='Moto'?'No aplica':(r.QR_Estado||'—'))}</td><td data-label="Solicitudes">${requestSummaryForVehicle(r.ID_Vehiculo)}</td><td data-label="Incidencias">${incidentSummaryForVehicle(r.ID_Vehiculo)}</td><td data-label="Acciones">${actions(r,i)}</td></tr>`}).join('')}</tbody></table>${rows.length?'':'<div class="empty">No hay registros.</div>'}</div>`:`<div class="tablebox compact-table admin-data-view"><table class="table responsive-data-table"><thead><tr>${c.cols.map(x=>{
  if(kind==='users'&&['Nombre','ViviendasAsignadas'].includes(x)){
    const active=userSort.key===x;
    const arrow=active?(userSort.dir==='asc'?' ↑':' ↓'):'';
    return `<th class="sortable-th user-sort-th" data-user-sort="${esc(x)}">${esc(columnLabel(x))}${arrow}</th>`;
  }
  return `<th>${esc(columnLabel(x))}</th>`;
}).join('')}<th>Acciones</th></tr></thead><tbody id="data-body">${rows.map((r,i)=>`<tr data-i="${i}">${c.cols.map(x=>`<td data-label="${esc(columnLabel(x))}">${renderDisplayCell(kind,r,x)}</td>`).join('')}<td data-label="Acciones">${actions(r,i)}</td></tr>`).join('')}</tbody></table>${rows.length?'':'<div class="empty">No hay registros.</div>'}</div>`;
    $('#main').innerHTML=`<div class="head"><h1>${c.title}</h1><div class="actions">${exportButtonsHtml('export-current')}<button id="new">＋ Nuevo</button></div></div><div id="editor"></div>${kind==='vehicles'?`<div class="card bulk-vehicle-bar" id="bulk-vehicle-bar"><div class="bulk-vehicle-head"><b>Acciones masivas</b><button type="button" class="secondary mobile-bulk-toggle" id="bulk-vehicle-toggle">Mostrar</button></div><div class="actions bulk-vehicle-actions" id="bulk-vehicle-actions"><button class="secondary" id="bulk-print-qr" title="Imprimir al 100% y sin encabezados/pies de página">Imprimir QR</button><button class="secondary" id="bulk-suspend">Suspender</button><button class="secondary" id="bulk-revoke">Revocar QR</button><button class="danger" id="bulk-low">Dar de baja</button></div></div>`:''}${renderFilterBar(kind)}${tableHtml}`;
    $('#new').onclick=()=>editor(kind,null);$('#export-current-xlsx').onclick=()=>exportRowsFromCurrent(kind,rows,'xlsx');$('#export-current-csv').onclick=()=>exportRowsFromCurrent(kind,rows,'csv');
    document.querySelectorAll('.edit').forEach(b=>b.onclick=()=>editor(kind,rows[b.dataset.i]));if(kind==='vehicles')document.querySelectorAll('.vehicle-detail').forEach(b=>b.onclick=()=>vehicleDetailView(rows[b.dataset.i].ID_Vehiculo));
    if(kind==='users'){document.querySelectorAll('.password').forEach(b=>b.onclick=()=>passwordEditor(rows[b.dataset.i]));document.querySelectorAll('.close-sessions').forEach(b=>b.onclick=async()=>{const u=rows[b.dataset.i];if(!confirm(`¿Cerrar todas las sesiones activas de ${u.Nombre||u.Email}?`))return;try{await call('closeUserSessions',{id:u.ID_Usuario});toast('Sesiones cerradas.')}catch(e){err(e)}})}
    if(kind==='housing'){document.querySelectorAll('.housing-detail').forEach(b=>b.onclick=()=>housingDetailView(rows[b.dataset.i].ID_Vivienda));document.querySelectorAll('.housing-vehicles').forEach(b=>b.onclick=()=>{const h=rows[b.dataset.i];state.cache.tablePreset={kind:'vehicles',filters:{__Vivienda:h.ID_Vivienda}};go('vehicles')});}
    if(kind==='vehicles'){
      document.querySelectorAll('.vehicle-history').forEach(b=>b.onclick=()=>vehicleHistoryView(rows[b.dataset.i].ID_Vehiculo));
      document.querySelectorAll('.replace-vehicle').forEach(b=>b.onclick=()=>replaceVehicleView(rows[b.dataset.i]));
      document.querySelectorAll('.qr').forEach(b=>b.onclick=()=>showQr(rows[b.dataset.i]));
      document.querySelectorAll('.periods').forEach(b=>b.onclick=()=>temporaryPeriodsPanel(rows[b.dataset.i],()=>manager('vehicles')));
      document.querySelectorAll('.renew').forEach(b=>b.onclick=async()=>{if(!confirm('El QR anterior dejará de ser válido. ¿Continuar?'))return;try{await call('renewQr',{id:rows[b.dataset.i].ID_Vehiculo});invalidateClientParkingData();toast('QR renovado.');manager(kind)}catch(e){err(e)}});
      bindRequestLinks();bindIncidentLinks();const all=$('#bulk-all');if(all)all.onchange=()=>{document.querySelectorAll('.bulk-vehicle').forEach(x=>{x.checked=all.checked&&!x.closest('tr')?.classList.contains('hide')});all.indeterminate=false};;$('#bulk-print-qr')&&($('#bulk-print-qr').onclick=()=>printSelectedVehicleQrs(rows));$('#bulk-suspend')&&($('#bulk-suspend').onclick=()=>runBulkVehicleAction('SUSPENDER'));$('#bulk-revoke')&&($('#bulk-revoke').onclick=()=>runBulkVehicleAction('REVOCAR_QR'));$('#bulk-low')&&($('#bulk-low').onclick=()=>runBulkVehicleAction('BAJA'));
    }
    if(kind==='users'){
      document.querySelectorAll('.user-sort-th').forEach(th=>{
        th.onclick=()=>{
          const key=th.dataset.userSort;
          const current=state.cache.userSort||{key:'ViviendasAsignadas',dir:'asc'};
          state.cache.userSort={
            key,
            dir:current.key===key
              ? (current.dir==='asc'?'desc':'asc')
              : 'asc'
          };
          manager('users');
        };
      });
    }
    bindTableFilters(kind,rows);

    if(kind==='vehicles'){
      const bulkToggle=$('#bulk-vehicle-toggle');
      const bulkActions=$('#bulk-vehicle-actions');

      if(bulkToggle&&bulkActions){
        bulkActions.classList.add('mobile-bulk-collapsed');
        bulkToggle.onclick=()=>{
          const collapsed=bulkActions.classList.toggle('mobile-bulk-collapsed');
          bulkToggle.textContent=collapsed?'Mostrar':'Ocultar';
        };
      }
    }
  }catch(e){err(e)}
}

async function housingVehicles(h){
  try{
    const data=await call('managerData',{kind:'vehicles'}),rows=data.rows.filter(v=>v.ID_Vivienda===h.ID_Vivienda),opts=data.options;
    state.cache.vehicles=data.rows;state.cache.adminRequests=data.requests||[];state.cache.adminIncidents=data.incidents||[];if(opts)state.cache.formOptions=opts;
    const owner=(opts?.owners||[]).find(u=>u.Email===h.Responsable),ownerName=owner?.Nombre||h.Responsable||'Sin responsable';
    const active=rows.filter(v=>v.Estado==='Activo'&&v.Tipo!=='Moto'&&['1','2'].includes(String(v.Slot||''))).length,motos=rows.filter(v=>v.Estado==='Activo'&&v.Tipo==='Moto').length;
    $('#main').innerHTML=`<div class="head"><div><h1>Vehículos · ${esc(housingShort(h))}</h1><div class="muted">${esc(ownerName)} · ${active}/2 slots ocupados · ${motos} motos activas · ${rows.length} registrados</div></div><div class="actions"><button class="secondary" id="housing-back">← Viviendas</button><button id="housing-new-vehicle">＋ Nuevo vehículo</button></div></div><div id="editor"></div><div class="tablebox compact-table admin-data-view"><table class="table responsive-data-table"><thead><tr><th>Matrícula habitual</th><th>Matrícula temporal</th><th>Vigencia temporal</th><th>Vivienda</th><th>Slot</th><th>Clase</th><th>Estado</th><th>QR</th><th>Solicitudes</th><th>Incidencias</th><th>Acciones</th></tr></thead><tbody>${rows.map((v,i)=>{const tmp=v.PeriodoTemporalActual,hasSlot=v.Tipo!=='Moto'&&['1','2'].includes(String(v.Slot||''));return `<tr><td data-label="Matrícula habitual"><b>${esc(v.MatriculaHabitual||'—')}</b></td><td data-label="Matrícula temporal">${tmp?`<b class="temp-active">${esc(tmp.MatriculaTemporal)}</b>`:'—'}</td><td data-label="Vigencia temporal">${tmp?`${esc(dateEs(tmp.Desde))} → ${esc(dateEs(tmp.Hasta))}`:'—'}</td><td data-label="Vivienda">${esc(housingShort(h))}</td><td data-label="Slot">${esc(v.Tipo==='Moto'?'No aplica':hasSlot?'Slot '+v.Slot:'Sin slot')}</td><td data-label="Clase">${v.Tipo==='Moto'?'Moto':'Vehículo'}</td><td data-label="Estado"><span class="status ${v.Estado==='Activo'?'':'bad'}">${esc(v.Estado||'—')}</span></td><td data-label="QR">${esc(v.Tipo==='Moto'?'No aplica':(v.QR_Estado||'—'))}</td><td data-label="Solicitudes">${requestSummaryForVehicle(v.ID_Vehiculo)}</td><td data-label="Incidencias">${incidentSummaryForVehicle(v.ID_Vehiculo)}</td><td data-label="Acciones">${actionMenuHtml(`<button class="secondary hv-edit" data-i="${i}">Editar</button><button class="secondary hv-periods" data-i="${i}">Temporales</button>${v.Tipo==='Moto'?'':`<button class="secondary hv-qr" data-i="${i}">QR</button>${v.Estado==='Activo'&&hasSlot&&v.QR_Estado==='Revocado'?`<button class="secondary hv-renew" data-i="${i}">Renovar QR</button>`:''}`}`)}</td></tr>`}).join('')}</tbody></table>${rows.length?'':'<div class="empty">Esta vivienda todavía no tiene vehículos registrados.</div>'}</div>`;
    $('#housing-back').onclick=housing;
    $('#housing-new-vehicle').onclick=()=>vehicleEditor(null,h);
    document.querySelectorAll('.hv-edit').forEach(b=>b.onclick=()=>vehicleEditor(rows[b.dataset.i],h));
    document.querySelectorAll('.hv-periods').forEach(b=>b.onclick=()=>temporaryPeriodsPanel(rows[b.dataset.i],()=>housingVehicles(h)));
    document.querySelectorAll('.hv-qr').forEach(b=>b.onclick=()=>showQr(rows[b.dataset.i],()=>housingVehicles(h)));
    document.querySelectorAll('.hv-renew').forEach(b=>b.onclick=async()=>{if(!confirm('El QR anterior dejará de ser válido. ¿Continuar?'))return;try{await call('renewQr',{id:rows[b.dataset.i].ID_Vehiculo});invalidateClientParkingData();toast('QR renovado.');housingVehicles(h)}catch(e){err(e)}});
    bindRequestLinks();bindIncidentLinks();const all=$('#bulk-all');if(all)all.onchange=()=>{document.querySelectorAll('.bulk-vehicle').forEach(x=>{x.checked=all.checked&&!x.closest('tr')?.classList.contains('hide')});all.indeterminate=false};;$('#bulk-suspend')&&($('#bulk-suspend').onclick=()=>runBulkVehicleAction('SUSPENDER'));$('#bulk-revoke')&&($('#bulk-revoke').onclick=()=>runBulkVehicleAction('REVOCAR_QR'));$('#bulk-low')&&($('#bulk-low').onclick=()=>runBulkVehicleAction('BAJA'));
  }catch(e){err(e)}
}
function passwordEditor(user){
  $('#editor').innerHTML=`
    <div class="card">
      <div class="head">
        <div>
          <h2>Acceso de ${esc(user.Nombre||user.Email)}</h2>
          <p class="muted">El método recomendado es enviar a <b>${esc(user.Email)}</b> un enlace seguro para crear o restablecer su contraseña.</p>
        </div>
      </div>
      <div class="actions">
        <button type="button" id="password-reset-link">Enviar enlace para crear/restablecer contraseña</button>
        <button type="button" class="secondary" id="password-cancel">Cancelar</button>
      </div>
    </div>
    <div class="card" style="margin-top:1rem">
      <h2>Acceso asistido</h2>
      <p class="muted">Si el propietario necesita ayuda, podés generar una contraseña temporal. Se mostrará una sola vez para comunicarla manualmente y no se enviará por correo.</p>
      <div class="actions"><button type="button" class="secondary" id="password-temp">Generar contraseña temporal</button></div>
      <div id="temporary-password-result"></div>
    </div>`;

  $('#password-cancel').onclick=()=>$('#editor').innerHTML='';

  $('#password-reset-link').onclick=async e=>{
    if(!confirm(`¿Enviar a ${user.Email} un enlace para crear/restablecer su contraseña?`))return;
    const b=e.currentTarget;busy(b);
    try{
      const out=await call('adminSendPasswordReset',{id:user.ID_Usuario});
      toast(out?.resetEmailSent?`Enlace enviado a ${out.email||user.Email}.`:'No se pudo confirmar el envío del enlace.',!out?.resetEmailSent);
    }catch(x){toast(x.message,true)}finally{busy(b,false)}
  };

  $('#password-temp').onclick=async e=>{
    if(!confirm(`¿Generar una contraseña temporal para ${user.Email}?\n\nLa contraseña actual dejará de ser válida.`))return;
    const b=e.currentTarget;busy(b);
    try{
      const out=await call('adminGenerateTemporaryPassword',{id:user.ID_Usuario});
      const password=String(out?.temporaryPassword||'');
      if(!password)throw new Error('No se recibió la contraseña temporal.');
      $('#temporary-password-result').innerHTML=`<div class="message" style="margin-top:1rem"><b>Contraseña temporal generada.</b><p class="muted">Copiala ahora. No quedará visible después de cerrar esta pantalla.</p><div class="actions"><code style="font-size:1.05rem">${esc(password)}</code><button type="button" class="secondary" id="copy-temporary-password">Copiar</button></div></div>`;
      $('#copy-temporary-password').onclick=async()=>{try{await navigator.clipboard.writeText(password);toast('Contraseña copiada.')}catch(_){toast('No se pudo copiar automáticamente.',true)}};
      toast('Contraseña temporal generada.');
    }catch(x){toast(x.message,true)}finally{busy(b,false)}
  };

  $('#editor').scrollIntoView({behavior:'smooth'});
}

function field([name,label,type],row={}){const val=esc(row[name]||'');if(type==='roles'){const selected=String(row[name]||'').split(',');return `<div class="field wide"><label>${label}</label><div class="actions">${['ADMIN','CONTROL','PROPIETARIO'].map(role=>`<label class="btn secondary" style="cursor:pointer"><input class="role-check" type="checkbox" value="${role}" ${selected.includes(role)?'checked':''}> ${role}</label>`).join('')}</div><span class="muted" style="font-size:.8rem">Uno, dos o tres perfiles. ADMIN + CONTROL requiere también PROPIETARIO.</span></div>`}if(type==='owner'){const options=(state.cache.formOptions?.owners||[]).map(u=>`<option value="${esc(u.Email)}" ${u.Email===row[name]?'selected':''}>${esc(ownerLabel(u))}</option>`).join('');return `<div class="field"><label>${label}</label><select name="${name}"><option value="">Sin responsable</option>${options}</select></div>`}if(type==='housing'){const options=(state.cache.formOptions?.housing||[]).map(h=>`<option value="${esc(h.ID_Vivienda)}" ${h.ID_Vivienda===row[name]?'selected':''}>${esc(housingLabel(h))}</option>`).join('');return `<div class="field wide"><label>${label}</label><select name="${name}" required><option value="">Selecciona vivienda</option>${options}</select></div>`}if(type.startsWith('select:'))return `<div class="field"><label>${label}</label><select name="${name}">${type.slice(7).split('|').map(o=>`<option ${o===row[name]?'selected':''}>${o}</option>`).join('')}</select></div>`;if(type==='textarea')return `<div class="field"><label>${label}</label><textarea name="${name}">${val}</textarea></div>`;return `<div class="field"><label>${label}</label><input name="${name}" type="${type}" value="${val}"></div>`}
function editor(kind,row){if(kind==='vehicles')return vehicleEditor(row);const c=configs[kind],housingInfo=kind==='users'&&row?(()=>{const hs=userAssignedHousing(row);return `<div class="field wide"><label>Viviendas asignadas</label><div class="message">${hs.length?hs.map(h=>`<b>${esc(housingShort(h))}</b>`).join(' · '):'Sin viviendas asignadas.'}</div><span class="muted" style="font-size:.8rem">La asignación se gestiona desde Viviendas mediante el propietario responsable.</span></div>`})():'';$('#editor').innerHTML=`<form class="card form" id="edit-form"><h2 class="wide">${row?'Editar':'Nuevo'} ${c.title.toLowerCase()}</h2>${c.fields.map(f=>field(f,row||{})).join('')}${housingInfo}<div class="wide actions"><button>Guardar</button><button type="button" class="secondary" id="cancel">Cancelar</button></div></form>`;$('#cancel').onclick=()=>$('#editor').innerHTML='';$('#edit-form').onsubmit=async e=>{e.preventDefault();const b=e.submitter;busy(b);const data=Object.fromEntries(new FormData(e.target));if(kind==='users'){const roles=[...e.target.querySelectorAll('.role-check:checked')].map(x=>x.value);if(!roles.length||roles.length>3){toast('Selecciona entre uno y tres perfiles.',true);busy(b,false);return}if(roles.length===2&&roles.includes('ADMIN')&&roles.includes('CONTROL')){toast('ADMIN + CONTROL requiere también PROPIETARIO.',true);busy(b,false);return}data.Rol=roles.join(',')}if(row)data[c.id]=row[c.id];try{const out=await call(c.save,data);toast(kind==='users'&&out?.created&&out?.inviteEmailSent?'Usuario creado. Invitación enviada por correo.':'Datos guardados.');manager(kind)}catch(x){toast(x.message,true);busy(b,false)}};$('#editor').scrollIntoView({behavior:'smooth'})}
function availableSlotsClient(housingId,excludeId=''){const used=(state.cache.vehicles||[]).filter(v=>v.ID_Vivienda===housingId&&v.Estado==='Activo'&&v.Tipo!=='Moto'&&v.ID_Vehiculo!==excludeId).map(v=>String(v.Slot));return ['1','2'].filter(x=>!used.includes(x))}
function vehicleEditor(row,contextHousing=null){
  const hOpts=state.cache.formOptions?.housing||[],base=row||{},selectedHousing=base.ID_Vivienda||contextHousing?.ID_Vivienda||'',housingOptions=hOpts.map(h=>`<option value="${esc(h.ID_Vivienda)}" ${h.ID_Vivienda===selectedHousing?'selected':''}>${esc(housingLabel(h))}</option>`).join('');
  if(!row){
    $('#editor').innerHTML=`<form class="card form" id="edit-form"><h2 class="wide">Nuevo vehículo</h2><div class="message wide"><b>Asignación automática de slot:</b> se utilizará primero el Slot 1 y luego el Slot 2. Si ambos están ocupados, el vehículo quedará <b>Desasignado</b>. Las motos no ocupan slot.</div><div class="field wide"><label>Vivienda</label><select name="ID_Vivienda" id="veh-housing" required><option value="">Selecciona vivienda</option>${housingOptions}</select></div><div class="field"><label>Tipo</label><select name="Tipo" id="veh-type">${['Particular','Empresa','Alquiler','Moto','Otro'].map(x=>`<option>${x}</option>`).join('')}</select></div>${[['MatriculaHabitual','Matrícula habitual','text'],['Marca','Marca','text'],['Modelo','Modelo','text'],['Observaciones','Observaciones','textarea']].map(f=>field(f,base)).join('')}<div class="wide" id="auto-slot-preview"></div><div class="wide actions"><button>Crear vehículo</button><button type="button" class="secondary" id="cancel">Cancelar</button></div></form>`;
    const preview=()=>{const hid=$('#veh-housing').value,type=$('#veh-type').value,free=availableSlotsClient(hid,''),host=$('#auto-slot-preview');if(type==='Moto')host.innerHTML='<div class="message">La moto quedará <b>Activa</b> y no ocupará slot ni utilizará QR.</div>';else if(free.length)host.innerHTML=`<div class="message">Al guardar se asignará automáticamente el <b>Slot ${esc(free[0])}</b> y se generará su QR.</div>`;else host.innerHTML='<div class="message">Los dos slots están ocupados. El vehículo quedará <b>Desasignado</b>, sin plaza pero con su QR permanente.</div>'};
    $('#veh-housing').onchange=preview;$('#veh-type').onchange=preview;preview();$('#cancel').onclick=()=>contextHousing?housingVehicles(contextHousing):$('#editor').innerHTML='';$('#edit-form').onsubmit=async e=>{e.preventDefault();const b=e.submitter;busy(b);const data=Object.fromEntries(new FormData(e.target));try{const out=await call('saveVehicle',data);invalidateClientParkingData();toast(out.Tipo==='Moto'?'Moto creada.':out.Slot?`Vehículo creado y asignado automáticamente al Slot ${out.Slot}.`:'Vehículo creado. No había slot libre y quedó Desasignado.');contextHousing?housingVehicles(contextHousing):manager('vehicles')}catch(x){toast(x.message,true);busy(b,false)}};$('#editor').scrollIntoView({behavior:'smooth'});return;
  }
  $('#editor').innerHTML=`<form class="card form" id="edit-form"><h2 class="wide">Editar vehículo</h2><div class="field wide"><label>Vivienda</label><select name="ID_Vivienda" id="veh-housing" required><option value="">Selecciona vivienda</option>${housingOptions}</select></div><div class="field"><label>Estado</label><select name="Estado" id="veh-state">${['Activo','Desasignado','Suspendido','Baja'].map(x=>`<option ${x===(base.Estado||'Desasignado')?'selected':''}>${x}</option>`).join('')}</select></div><div class="field"><label>Tipo</label><select name="Tipo" id="veh-type">${['Particular','Empresa','Alquiler','Moto','Otro'].map(x=>`<option ${x===(base.Tipo||'Particular')?'selected':''}>${x}</option>`).join('')}</select></div><div class="field"><label>Slot</label><select name="Slot" id="veh-slot"></select><span class="muted" id="slot-help" style="font-size:.78rem"></span></div>${[['MatriculaHabitual','Matrícula habitual','text'],['Marca','Marca','text'],['Modelo','Modelo','text'],['Observaciones','Observaciones','textarea']].map(f=>field(f,base)).join('')}<div class="field"><label>Estado QR</label><select name="QR_Estado" id="veh-qr"><option value="" ${!base.QR_Estado?'selected':''}>Sin QR</option><option value="Activo" ${base.QR_Estado==='Activo'?'selected':''}>Activo</option><option value="Revocado" ${base.QR_Estado==='Revocado'?'selected':''}>Revocado</option></select></div><div class="wide message">Las matrículas temporales se gestionan desde el botón <b>Temporales</b> del vehículo y admiten varios períodos.</div><div class="wide actions"><button>Guardar</button><button type="button" class="secondary" id="cancel">Cancelar</button></div></form>`;
  const refresh=()=>{const hid=$('#veh-housing').value,stateVal=$('#veh-state').value,type=$('#veh-type').value,slot=$('#veh-slot'),qr=$('#veh-qr'),free=availableSlotsClient(hid,row.ID_Vehiculo),moto=type==='Moto';if(stateVal==='Desasignado'){slot.innerHTML='<option value="">Sin slot</option>';slot.disabled=true;qr.value='';qr.disabled=true;$('#slot-help').textContent='Desasignado: sin plaza, conserva su QR propio.';return}if(stateVal!=='Activo'){slot.innerHTML='<option value="">Liberado</option>';slot.disabled=true;qr.value='';qr.disabled=true;$('#slot-help').textContent='Suspendido/Baja: sin slot y sin QR asignado. La vuelta al circuito requiere una solicitud de activación aprobada.';return}if(moto){slot.innerHTML='<option value="">No aplica</option>';slot.disabled=true;qr.value='';qr.disabled=true;$('#slot-help').textContent='Las motos no ocupan slot y se controlan por matrícula.'}else{slot.disabled=false;const current=row.Estado==='Activo'&&row.ID_Vivienda===hid&&row.Tipo!=='Moto'?String(row.Slot||''):'';slot.innerHTML=free.map(x=>`<option value="${x}" ${x===current?'selected':''}>Slot ${x}</option>`).join('');if(current&&!free.includes(current))slot.insertAdjacentHTML('afterbegin',`<option value="${current}" selected>Slot ${current}</option>`);$('#slot-help').textContent=free.length?'Activo requiere slot. Libres: '+free.map(x=>'Slot '+x).join(', '):'No hay slots libres. Cambia el estado a Desasignado para registrarlo sin plaza.';qr.disabled=false;if(!qr.value)qr.value='Activo'}};
  $('#veh-housing').onchange=refresh;$('#veh-state').onchange=refresh;$('#veh-type').onchange=refresh;refresh();$('#cancel').onclick=()=>contextHousing?housingVehicles(contextHousing):$('#editor').innerHTML='';$('#edit-form').onsubmit=async e=>{e.preventDefault();const b=e.submitter;busy(b);const data=Object.fromEntries(new FormData(e.target));if($('#veh-slot').disabled)data.Slot='';if($('#veh-qr').disabled)data.QR_Estado=$('#veh-qr').value;data.ID_Vehiculo=row.ID_Vehiculo;try{await call('saveVehicle',data);invalidateClientParkingData();toast('Datos guardados.');contextHousing?housingVehicles(contextHousing):manager('vehicles')}catch(x){toast(x.message,true);busy(b,false)}};$('#editor').scrollIntoView({behavior:'smooth'})
}

async function showQr(v,backFn=null){if(v.Tipo==='Moto'){toast('Las motos se controlan por matrícula y no utilizan QR.',true);return}const valid=['Activo','Desasignado'].includes(v.Estado)&&v.QR_Estado==='Activo'&&!!v.QR_Token;$('#main').innerHTML=`<div class="head"><h1>QR del vehículo</h1><button class="secondary" id="back-list">Volver</button></div><div class="grid qr-print-layout" data-print-plate="${esc(v.MatriculaHabitual||'—')}"><div class="card result ${valid?'':'bad'}"><span class="status ${valid?'':'bad'}">${esc(v.Estado)} · QR ${esc(v.QR_Estado)}</span>${qrVehicleIdentityHtml(v)}<div class="actions" style="justify-content:center;margin-top:1rem"><button class="secondary" id="qr-view-vehicle">Ver vehículo</button>${hasUiRole('ADMIN')&&v.Estado==='Activo'&&['1','2'].includes(String(v.Slot||''))?`${v.QR_Estado==='Revocado'?'<button class="secondary" id="qr-renew">Renovar QR</button>':''}${v.QR_Estado==='Activo'?'<button class="danger" id="qr-revoke">Revocar QR</button>':''}`:''}</div></div><div class="card" style="text-align:center"><h2>Código QR</h2>${valid?`<div id="qr"><div class="spinner"></div></div><p class="muted">Este QR identifica al vehículo; solo autoriza estacionar si está Activo con plaza asignada.</p><button id="print">Imprimir</button>`:`<div class="message bad">Este vehículo no tiene un QR disponible. Los Desasignados conservan su QR, pero no pueden estacionar.</div>`}</div></div>`;$('#back-list').onclick=backFn||vehicles;$('#qr-view-vehicle').onclick=()=>vehicleDetailView(v.ID_Vehiculo,backFn||(()=>go('vehicles')));if($('#qr-renew'))$('#qr-renew').onclick=async()=>{if(!confirm('El QR anterior dejará de ser válido. ¿Generar uno nuevo?'))return;try{const out=await call('renewQr',{id:v.ID_Vehiculo});invalidateClientParkingData();toast('QR renovado.');showQr(out,backFn)}catch(e){err(e)}};if($('#qr-revoke'))$('#qr-revoke').onclick=async()=>{if(!confirm('El QR quedará revocado y dejará de autorizar accesos. ¿Continuar?'))return;try{const out=await call('saveVehicle',Object.assign({},v,{QR_Estado:'Revocado'}));invalidateClientParkingData();toast('QR revocado.');showQr(out,backFn)}catch(e){err(e)}};if(!valid)return;$('#print').onclick=async()=>{
  const img=$('#qr img');
  try{
    if(img&&!img.complete){
      await new Promise((resolve,reject)=>{
        img.addEventListener('load',resolve,{once:true});
        img.addEventListener('error',reject,{once:true});
      });
    }
    if(img?.decode){
      try{await img.decode()}catch(_){}
    }
  }finally{
    window.print();
  }
};try{const size=qrSize();const url=await qrPngDataUrl(v.QR_Token);$('#qr').innerHTML=`<img src="${url}" alt="QR" style="width:${size}px;height:${size}px;max-width:100%">`}catch(e){$('#qr').innerHTML=`<div class="message bad">${esc(e.message)}</div>`}}

// 1.2.11.2: persistencia de filtros al refrescar y después de acciones
function bindTableFilters(kind,rows){const search=$('#table-search'),selects=[...document.querySelectorAll('[data-filter]')],clear=$('#clear-filters'),body=$('#data-body'),count=$('#filter-count'),block=$('#filter-block'),housingSelect=$('#filter-housing');if(!body||!search)return;const housingById=new Map(housingFilterOptions().map(h=>[h.ID_Vivienda,h])),saved=viewUiState(kind);search.value=saved.search||'';selects.forEach(s=>{s.value=(saved.filters&&saved.filters[s.dataset.filter])||''});const refreshHousingOptions=()=>{if(!housingSelect)return;const selected=housingSelect.value,selectedBlock=block?.value||'';[...housingSelect.options].forEach((o,i)=>{if(i===0)return;o.hidden=!!selectedBlock&&o.dataset.block!==selectedBlock});if(selected&&housingSelect.selectedOptions[0]?.hidden)housingSelect.value=''};const preset=state.cache.tablePreset&&state.cache.tablePreset.kind===kind?state.cache.tablePreset:null;if(preset){search.value=preset.search||'';selects.forEach(s=>s.value=(preset.filters&&preset.filters[s.dataset.filter])||'');delete state.cache.tablePreset}refreshHousingOptions();const matchesFilter=(r,s)=>{if(!s.value)return true;if(s.dataset.filter==='Rol')return String(r.Rol||'').split(',').includes(s.value);if(s.dataset.filter==='__Bloque'){const h=kind==='housing'?r:housingById.get(r.ID_Vivienda);return String(h?.Bloque||'')===s.value}if(s.dataset.filter==='__Vivienda')return String(r.ID_Vivienda||'')===s.value;if(s.dataset.filter==='__Clase')return s.value==='Moto'?r.Tipo==='Moto':r.Tipo!=='Moto';if(s.dataset.filter==='__Slot'){const has=r.Tipo!=='Moto'&&['1','2'].includes(String(r.Slot||''));return s.value==='Con slot'?has:!has}if(s.dataset.filter==='__SolicitudesPendientes'){const has=(state.cache.adminRequests||[]).some(x=>x.ID_Vehiculo===r.ID_Vehiculo&&x.Estado==='Abierta');return s.value==='Con abiertas'?has:!has}if(s.dataset.filter==='__IncidenciasPendientes'){const has=(state.cache.adminIncidents||[]).some(x=>x.ID_Vehiculo===r.ID_Vehiculo&&x.Estado!=='Cerrada');return s.value==='Con abiertas'?has:!has}if(s.dataset.filter==='__Temporal'){if(!r.PeriodoTemporalActual)return false;if(s.value==='Vigente')return true;if(s.value==='Vence en 7 días'){const today=new Date().toISOString().slice(0,10),limit=new Date(Date.now()+7*86400000).toISOString().slice(0,10);return r.PeriodoTemporalActual.Hasta>=today&&r.PeriodoTemporalActual.Hasta<=limit}}return String(r[s.dataset.filter]||'')===s.value};const persist=()=>saveViewUiState(kind,{search:search.value,filters:Object.fromEntries(selects.map(s=>[s.dataset.filter,s.value]))});const render=()=>{refreshHousingOptions();persist();const q=search.value.trim().toLowerCase(),active=selects.some(s=>s.value)||q;const filtered=rows.map((r,i)=>({r,i})).filter(({r})=>rowSearchText(kind,r).includes(q)&&selects.every(s=>matchesFilter(r,s)));state.cache.currentFilteredRows=filtered.map(x=>x.r);body.querySelectorAll('tr').forEach(tr=>tr.classList.toggle('hide',!filtered.some(x=>String(x.i)===tr.dataset.i)));if(kind==='vehicles'){const visibleChecks=[...body.querySelectorAll('tr:not(.hide) .bulk-vehicle')];body.querySelectorAll('tr.hide .bulk-vehicle').forEach(x=>x.checked=false);const all=$('#bulk-all');if(all){all.checked=!!visibleChecks.length&&visibleChecks.every(x=>x.checked);all.indeterminate=visibleChecks.some(x=>x.checked)&&!all.checked}}count.textContent=`Mostrando ${filtered.length} de ${rows.length}`;clear.classList.toggle('hide',!active)};search.oninput=render;selects.forEach(s=>s.onchange=()=>{if(s===block)refreshHousingOptions();render()});clear.onclick=()=>{search.value='';selects.forEach(s=>s.value='');refreshHousingOptions();render()};render()}
function trendText(t){if(!t)return '';const d=(Number(t.current)||0)-(Number(t.previous)||0);return `${d===0?'=':d>0?'▲':'▼'} ${Math.abs(d)} vs. 30 días anteriores`}
async function globalSearchView(initial=''){
  $('#main').innerHTML=`<section class="hero"><h1>Búsqueda global</h1><p>Busca matrículas, viviendas, propietarios, incidencias y solicitudes.</p></section><section class="card"><form id="global-search-form" class="actions"><input id="global-search-input" class="search" placeholder="Matrícula, vivienda, propietario, incidencia..." value="${esc(initial)}" minlength="2" required><button>Buscar</button></form></section><div id="global-search-results" style="margin-top:1rem"></div>`;
  const run=async()=>{const q=$('#global-search-input').value.trim();if(q.length<2)return;$('#global-search-results').innerHTML='<div class="spinner"></div>';try{const rows=await call('globalSearch',{q});$('#global-search-results').innerHTML=rows.length?`<div class="grid">${rows.map((r,i)=>`<article class="card"><span class="status">${esc(r.type)}</span><h3>${esc(r.title)}</h3><p class="muted">${esc(r.detail||'')}</p><button class="secondary global-result" data-i="${i}">Abrir</button></article>`).join('')}</div>`:'<div class="card empty">No se encontraron resultados.</div>';document.querySelectorAll('.global-result').forEach(b=>b.onclick=()=>openGlobalResult(rows[Number(b.dataset.i)]))}catch(e){err(e)}};
  $('#global-search-form').onsubmit=e=>{e.preventDefault();run()};if(initial)run();
}
function openGlobalResult(r){if(!r)return;if(r.view==='housingDetail'){housingDetailView(r.id);return}if(r.view==='vehicleDetail'){vehicleDetailView(r.id,()=>globalSearchView(r.search||r.title));return}if(r.view==='vehicles'){state.cache.tablePreset={kind:'vehicles',search:r.search||r.title};go('vehicles');return}if(r.view==='incidents'){state.cache.incidentFocus=r.id;go('incidents');return}if(r.view==='requests'){state.cache.requestFocus=r.id;go('requests');return}go(r.view||'dashboard')}


async function vehicleHistoryView(id,backFn=null){
  renderLoading('vehicles');try{const d=await call('vehicleHistory',{id}),v=d.vehicle,events=d.events||[];$('#main').innerHTML=`<div class="head"><div><h1>Historial · ${esc(v.MatriculaHabitual)}</h1><div class="muted">${esc(v.Marca||'')} ${esc(v.Modelo||'')} · ${esc(v.Estado)}</div></div><button class="secondary" id="vh-back">Volver</button></div><section class="card"><div class="details"><div><small>Clase</small>${esc(v.Tipo==='Moto'?'Moto':'Vehículo')}</div><div><small>Slot</small>${esc(v.Tipo==='Moto'?'No aplica':v.Slot||'Liberado')}</div><div><small>QR</small>${esc(v.Tipo==='Moto'?'No aplica':v.QR_Estado||'—')}</div><div><small>Temporal actual</small>${esc(v.PeriodoTemporalActual?.MatriculaTemporal||'—')}</div></div></section><section class="card" style="margin-top:1rem"><h2>Línea de tiempo</h2>${events.map(e=>`<div class="attention-item"><div><strong>${esc(e.type)} · ${esc(e.title)}</strong><span>${esc(shortDateTime(e.date))}${e.user?' · '+esc(e.user):''}<br>${esc(e.detail||'')}</span></div></div>`).join('')||'<div class="empty">No hay movimientos registrados.</div>'}</section>`;$('#vh-back').onclick=backFn||(()=>go('vehicles'))}catch(e){err(e)}
}

function selectedVehicleIds(){return [...document.querySelectorAll('.bulk-vehicle:checked')].map(x=>x.value)}
async function runBulkVehicleAction(action){
  const ids=selectedVehicleIds();if(!ids.length){toast('Selecciona al menos un vehículo.',true);return}
  try{const p=await call('bulkVehiclePreview',{ids,action}),label={SUSPENDER:'Suspender',BAJA:'Dar de baja',REVOCAR_QR:'Revocar QR'}[action]||action;
    const lines=[`${p.selected} seleccionado(s): ${p.cars} vehículo(s) con slot y ${p.motos} moto(s).`];
    if(p.stateChanges)lines.push(`${p.stateChanges} cambiarán de estado.`);if(p.slotsReleased)lines.push(`${p.slotsReleased} slot(s) serán liberados.`);if(p.qrRevoked)lines.push(`${p.qrRevoked} QR serán revocados.`);if(p.qrRemoved)lines.push(`${p.qrRemoved} QR dejarán de estar asignados.`);if(p.temporalsAnnulled)lines.push(`${p.temporalsAnnulled} temporal(es) vigente(s) serán anulados.`);if(p.qrSkippedMotos)lines.push(`${p.qrSkippedMotos} moto(s) se omitirán porque no usan QR.`);
    if(!confirm(`${label}\n\n${lines.join('\n')}\n\n¿Confirmar operación?`))return;
    const out=await call('bulkVehicleAction',{ids,action});invalidateClientParkingData();toast(`${out.changed} vehículo(s) actualizados.`);manager('vehicles')
  }catch(e){err(e)}
}

function exportRowsFromCurrent(kind,rows,format='xlsx'){const filtered=state.cache.currentFilteredRows||rows||[],date=new Date().toISOString().slice(0,10);if(format==='csv')downloadCsv(`parking_${kind}_${date}.csv`,filtered);else return downloadXlsx(`parking_${kind}_${date}.xlsx`,filtered,null,kind).catch(err)}


async function consistencyReviewView(){
  renderLoading('dataReview');try{const d=await call('consistencyReport'),items=d.items||[];
  $('#main').innerHTML=`<div class="head"><div><h1>Revisión de datos</h1><div class="muted">Solo muestra incoherencias de datos. Los pendientes operativos se gestionan desde Resumen.</div></div><button class="secondary" id="review-refresh">Revisar nuevamente</button></div><div class="summary-grid"><article class="summary-card ${d.errors?'alert':''}"><b>${esc(d.errors)}</b><span>Errores de integridad</span></article><article class="summary-card ${d.warnings?'alert':''}"><b>${esc(d.warnings)}</b><span>Inconsistencias</span></article><article class="summary-card"><b>${esc(items.length)}</b><span>Total detectado</span></article></div><section class="card" style="margin-top:1rem"><div class="tablebox compact-table"><table class="table responsive-data-table"><thead><tr><th>Nivel</th><th>Comprobación</th><th>Detalle</th><th>Acción</th></tr></thead><tbody>${items.map((x,i)=>{const fix=['MOTO_CON_SLOT','MOTO_QR_ACTIVO','TEMPORAL_NO_ACTIVO','MATRICULA_DUPLICADA'].includes(x.code);return `<tr><td><span class="status ${x.severity==='Error'?'bad':''}">${esc(x.severity)}</span></td><td><b>${esc(x.label)}</b><span class="subtle">${esc(x.code)}</span></td><td>${esc(x.detail||'—')}</td><td><div class="actions"><button class="secondary review-open" data-i="${i}">Ir al registro</button>${fix?`<button class="review-fix" data-i="${i}">Corregir</button>`:''}</div></td></tr>`}).join('')}</tbody></table>${items.length?'':'<div class="empty">No se detectaron inconsistencias.</div>'}</div></section>`;
  $('#review-refresh').onclick=consistencyReviewView;document.querySelectorAll('.review-open').forEach(b=>b.onclick=()=>openConsistencyItem(items[Number(b.dataset.i)]));document.querySelectorAll('.review-fix').forEach(b=>b.onclick=async()=>{const x=items[Number(b.dataset.i)],msg={MOTO_CON_SLOT:'Quitar el slot asignado a esta moto',MOTO_QR_ACTIVO:'Revocar el QR de esta moto',TEMPORAL_NO_ACTIVO:'Anular el temporal vigente',MATRICULA_DUPLICADA:'Consolidar los registros duplicados de esta matrícula (se creará backup)'}[x.code]||'Aplicar corrección';if(!confirm(`${msg}.\n\nSe registrará en Auditoría. ¿Continuar?`))return;busy(b);try{const out=await call('consistencyFix',{code:x.code,vehicleId:x.vehicleId});invalidateClientParkingData();toast(out.message||'Corrección aplicada.');consistencyReviewView()}catch(e){err(e);busy(b,false)}});
  }catch(e){err(e)}
}
function openConsistencyItem(x){if(!x)return;if(x.view==='requests'){go('requests');return}if(x.view==='incidents'){go('incidents');return}if(x.housingId&&x.view==='housing'){housingDetailView(x.housingId);return}if(x.vehicleId){state.cache.tablePreset={kind:'vehicles',search:''};go('vehicles');setTimeout(()=>{const input=$('#table-search');if(input){input.value=x.vehicleId;input.dispatchEvent(new Event('input'))}},50);return}go('vehicles')}

function replaceVehicleView(v){
  const host=$('#editor');if(!host)return;host.innerHTML=`<form class="card form" id="replace-vehicle-form"><h2 class="wide">Reemplazar vehículo · ${esc(v.MatriculaHabitual)}</h2><div class="message wide">El vehículo actual pasará a <b>Baja</b>, su QR quedará revocado y cualquier temporal vigente será anulado. El nuevo vehículo conservará la misma vivienda. Si corresponde, conservará el slot liberado.</div><div class="field"><label>Nueva matrícula habitual</label><input name="MatriculaHabitual" required></div><div class="field"><label>Tipo</label><select name="Tipo">${['Particular','Empresa','Alquiler','Moto','Otro'].map(x=>`<option ${x===v.Tipo?'selected':''}>${x}</option>`).join('')}</select></div><div class="field"><label>Marca</label><input name="Marca"></div><div class="field"><label>Modelo</label><input name="Modelo"></div><div class="field wide"><label>Observaciones</label><textarea name="Observaciones"></textarea></div><div class="wide actions"><button>Revisar y reemplazar</button><button type="button" class="secondary" id="replace-cancel">Cancelar</button></div></form>`;
  $('#replace-cancel').onclick=()=>host.innerHTML='';$('#replace-vehicle-form').onsubmit=async e=>{e.preventDefault();const data=Object.fromEntries(new FormData(e.target)),moto=data.Tipo==='Moto',slotText=v.Tipo==='Moto'&&!moto?'Se asignará el primer slot libre disponible.':v.Tipo!=='Moto'&&!moto?`El nuevo vehículo conservará el Slot ${v.Slot}.`:'No utilizará slot.';if(!confirm(`REEMPLAZO DE VEHÍCULO\n\nAnterior: ${v.MatriculaHabitual} → Baja\nNuevo: ${data.MatriculaHabitual}\n${slotText}\n${v.PeriodoTemporalActual?'El temporal vigente será anulado.\n':''}\n¿Confirmar?`))return;const b=e.submitter;busy(b);try{const out=await call('replaceVehicle',Object.assign({ID_Vehiculo:v.ID_Vehiculo},data));invalidateClientParkingData();toast(`Vehículo reemplazado por ${out.newVehicle.MatriculaHabitual}.`);manager('vehicles')}catch(x){toast(x.message,true);busy(b,false)}};host.scrollIntoView({behavior:'smooth'})
}


async function vehicleDetailView(id,backFn=null){
  renderLoading('vehicles');
  try{
    const data=await call('managerData',{kind:'vehicles'}),v=(data.rows||[]).find(x=>x.ID_Vehiculo===id);if(!v)throw new Error('Vehículo no encontrado.');
    state.cache.vehicles=data.rows||[];if(data.options)state.cache.formOptions=data.options;state.cache.adminRequests=data.requests||[];state.cache.adminIncidents=data.incidents||[];
    const h=(data.options?.housing||[]).find(x=>x.ID_Vivienda===v.ID_Vivienda),isMoto=v.Tipo==='Moto',temp=v.PeriodoTemporalActual,requestStat=(data.requestStats&&data.requestStats[v.ID_Vehiculo])||{total:0,open:0,history:0,lastAt:'',lastType:'',lastState:''};
    $('#main').innerHTML=`<div class="head"><div><h1>${esc(v.MatriculaHabitual)}</h1><div class="muted">Ficha del vehículo · ${esc(h?housingShort(h):v.ID_Vivienda||'')}</div></div><button class="secondary" id="vd-back">Volver</button></div>
      <section class="card"><div class="details"><div><small>Clase / tipo</small>${esc(isMoto?'Moto':v.Tipo||'Vehículo')}</div><div><small>Estado</small>${esc(v.Estado)}</div><div><small>Slot</small>${esc(isMoto?'No aplica':v.Slot||'Liberado')}</div><div><small>QR</small>${esc(isMoto?'No aplica':v.QR_Estado||'—')}</div><div><small>Marca/modelo</small>${esc([v.Marca,v.Modelo].filter(Boolean).join(' ')||'—')}</div><div><small>Temporal vigente</small>${temp?`${esc(temp.MatriculaTemporal)} · hasta ${esc(dateEs(temp.Hasta))}`:'—'}</div></div>
      <div class="actions" style="margin-top:1rem"><button id="vd-edit">Editar</button><button class="secondary" id="vd-temporals">Temporales</button>${!isMoto?`<button class="secondary" id="vd-qr">QR</button>`:''}<button class="secondary" id="vd-history">Historial</button>${v.Estado==='Activo'?`<button class="secondary" id="vd-suspend">Suspender</button><button class="danger" id="vd-low">Dar de baja</button>`:''}<button class="secondary" id="vd-replace">Reemplazar</button></div></section>
      <section class="card vehicle-request-dossier-summary" style="margin-top:1rem"><div class="head"><div><h2>Solicitudes</h2><div class="muted">Expediente de solicitudes asociado a este vehículo.</div></div>${requestStat.total?'<button class="secondary" id="vd-requests">Ver expediente</button>':'<button class="secondary" id="vd-requests">Abrir Solicitudes</button>'}</div><div class="request-dossier-metrics vehicle-request-metrics"><div><b>${requestStat.open||0}</b><span>Abiertas</span></div><div><b>${requestStat.history||0}</b><span>Históricas</span></div><div><b>${requestStat.total||0}</b><span>Total</span></div><div><b>${requestStat.lastAt?esc(shortDateTime(requestStat.lastAt)):'—'}</b><span>Última actividad</span></div></div>${requestStat.total?`<div class="message"><b>Última solicitud:</b> ${esc(requestTypeLabel(requestStat.lastType))} · <span class="status ${['Abierta','Pendiente'].includes(requestStat.lastState)?'bad':''}">${esc(['Abierta','Pendiente'].includes(requestStat.lastState)?'Abierta':requestStat.lastState||'—')}</span></div>`:'<div class="empty compact">Este vehículo todavía no tiene solicitudes registradas.</div>'}</section><div id="editor" style="margin-top:1rem"></div>`;
    $('#vd-back').onclick=backFn||(()=>go('vehicles'));$('#vd-edit').onclick=()=>vehicleEditor(v);$('#vd-temporals').onclick=()=>temporaryPeriodsPanel(v,()=>vehicleDetailView(v.ID_Vehiculo,backFn));$('#vd-history').onclick=()=>vehicleHistoryView(v.ID_Vehiculo,()=>vehicleDetailView(v.ID_Vehiculo,backFn));$('#vd-replace').onclick=()=>replaceVehicleView(v);
    $('#vd-requests').onclick=()=>{if(requestStat.total){state.cache.requestViewMode='dossiers';state.cache.requestDossierFocus=`vehicle:${v.ID_Vehiculo}`}go('requests')};
    if($('#vd-qr'))$('#vd-qr').onclick=()=>showQr(v,()=>vehicleDetailView(v.ID_Vehiculo,backFn));
    if($('#vd-suspend'))$('#vd-suspend').onclick=()=>quickVehicleState(v,'Suspendido',backFn);if($('#vd-low'))$('#vd-low').onclick=()=>quickVehicleState(v,'Baja',backFn);
  }catch(e){err(e)}
}
async function quickVehicleState(v,newState,backFn){const impact=[newState==='Suspendido'?'El vehículo quedará suspendido.':'El vehículo será dado de baja.',v.Tipo==='Moto'?'No ocupa slot.':v.Slot?`Se liberará el Slot ${v.Slot}.`:'',v.Tipo==='Moto'?'':'El vehículo quedará sin QR asignado.',v.PeriodoTemporalActual?`Se anulará el temporal ${v.PeriodoTemporalActual.MatriculaTemporal}.`:''].filter(Boolean).join('\n');if(!confirm(`${impact}\n\n¿Confirmar?`))return;try{await call('saveVehicle',Object.assign({},v,{Estado:newState}));invalidateClientParkingData();toast(`Vehículo ${newState.toLowerCase()}.`);vehicleDetailView(v.ID_Vehiculo,backFn)}catch(e){err(e)}}


// 1.2.12 - ficha operativa de vivienda


// 1.2.12.2 - ficha de vivienda unificada; Vehículos reutiliza la pantalla principal filtrada
async function housingDetailView(id){
  renderLoading('housing');
  try{
    const d=await call('housingDetail',{id}),h=d.housing,o=d.owner||{},vs=d.vehicles||[],incs=d.incidents||[],reqs=d.requests||[];if(d.complianceRules)parkingComplianceSetRules(d.complianceRules);
    const openInc=incs.filter(x=>(x.Estado||'Abierta')!=='Cerrada');
    const pendingReq=reqs.filter(x=>x.Estado==='Abierta');
    const ownerIncs=d.ownerIncidents||[];
    const scoreCases=[...new Map([...incs,...ownerIncs].map(x=>[x.ID_Incidencia,x])).values()];
    const ownerScope=parkingOwnerScoreScope({ID_Vivienda:h.ID_Vivienda},scoreCases,d.ownerDwellings||[],h.ResponsableUserId||'');
    const homeScore=parkingScore(incs),ownerScore=ownerScope.ownerId?parkingScore(ownerScope.owned):null;
    const now=Date.now(),withinDays=(x,n)=>{const t=Date.parse(x.FechaHora||'');return Number.isFinite(t)&&t<=now&&t>=now-n*86400000};
    const historic=(items,openTest)=>({
      total:items.length,
      open:items.filter(openTest).length,
      last30:items.filter(x=>withinDays(x,30)).length,
      last90:items.filter(x=>withinDays(x,90)).length,
      last365:items.filter(x=>withinDays(x,365)).length
    });
    const houseStats=historic(incs,x=>x.Estado!=='Cerrada');
    const ownerStats=historic(ownerIncs,x=>x.Estado!=='Cerrada');
    const historicRequests=reqs.filter(x=>!['Abierta','Pendiente'].includes(x.Estado));
    const incidentHistory=incs.slice().sort((a,b)=>Date.parse(b.FechaHora||0)-Date.parse(a.FechaHora||0));
    const requestHistory=reqs.slice().sort((a,b)=>Date.parse(b.FechaHora||0)-Date.parse(a.FechaHora||0));
    const typeCounts=items=>Object.entries(items.reduce((memo,x)=>{const key=x.Tipo||'Otro';memo[key]=(memo[key]||0)+1;return memo},{})).sort((a,b)=>b[1]-a[1]);
    const typeList=items=>typeCounts(items).map(([name,count])=>`<li>${esc(name)}: <b>${count}</b></li>`).join('')||'<li>Sin incidencias atribuidas.</li>';
    const incidentTable=incidentHistory.map(x=>`<tr><td>${esc(shortDateTime(x.FechaHora))}</td><td>${esc(x.Tipo)}</td><td>${esc(x.MatriculaInfraccion||x.MatriculaObservada||'—')}</td><td>${esc(x.Prioridad||'Normal')}</td><td>${esc(x.Estado)}</td><td><button type="button" class="secondary hd-incident" data-id="${esc(x.ID_Incidencia)}">Ver</button></td></tr>`).join('');
    const requestTable=requestHistory.map(x=>`<tr><td>${esc(shortDateTime(x.FechaHora))}</td><td>${esc(requestTypeLabel(x.Tipo))}</td><td>${esc(x.MatriculaHabitual||'—')}</td><td>${esc(x.Estado)}</td><td><button type="button" class="secondary hd-request" data-id="${esc(x.ID_Solicitud)}">Ver</button></td></tr>`).join('');
    const tmp=vs.filter(v=>v.PeriodoTemporalActual);
    const activeSlots=vs.filter(v=>v.Estado==='Activo'&&v.Tipo!=='Moto'&&['1','2'].includes(String(v.Slot||'')));
    const motos=vs.filter(v=>v.Estado==='Activo'&&v.Tipo==='Moto');
    const slot=n=>activeSlots.find(v=>String(v.Slot)===String(n));
    const card=(value,label,detail='',action='',alert=false)=>`<article class="summary-card ${action?'clickable':''} ${alert?'alert':''}" ${action?`data-hd-action="${action}"`:''}><b>${esc(value)}</b><span>${esc(label)}</span>${detail?`<small>${esc(detail)}</small>`:''}</article>`;
    $('#main').innerHTML=`<div class="head"><div><h1>${esc(housingShort(h))}</h1><div class="muted">Ficha operativa de vivienda</div></div><div class="actions"><button class="secondary" id="hd-back">← Viviendas</button><button id="hd-add">＋ Vehículo</button></div></div>
      <section class="summary-section"><div class="head"><h2>Estado general</h2></div><div class="summary-grid">
        ${card(slot(1)?.MatriculaHabitual||'Libre','Slot 1',slot(1)?.Estado||'Disponible','slot1')}
        ${card(slot(2)?.MatriculaHabitual||'Libre','Slot 2',slot(2)?.Estado||'Disponible','slot2')}
        ${card(vs.length,'Vehículos registrados',`${activeSlots.length}/2 slots ocupados · ${motos.length} moto${motos.length===1?'':'s'}`,'vehicles')}
        ${card(tmp.length,'Temporales vigentes','Ver vehículos','vehicles')}
      </div></section>
      <section class="summary-section"><div class="head"><h2>Pendientes</h2></div><div class="summary-grid">
        ${card(openInc.length,'Incidencias abiertas','Pendientes de resolución','incidents',openInc.length>0)}
        ${card(pendingReq.length,'Solicitudes abiertas','Requieren revisión','requests',pendingReq.length>0)}
      </div></section>
      <section class="card housing-detail-card"><div class="head"><h2>Vivienda y propietario</h2></div><div class="details">
        <div><small>Vivienda</small>${esc(housingShort(h))}</div><div><small>Estado</small>${esc(h.Estado||'—')}</div><div><small>Responsable</small>${esc(o.Nombre||'Sin responsable')}</div><div><small>Email</small>${esc(o.Email||h.Responsable||'—')}</div>
      </div><div class="actions" style="margin-top:1rem"><button class="secondary" id="hd-open-vehicles">Abrir vehículos de esta vivienda</button></div></section>
      <section class="summary-section"><div class="head"><h2>Índice de cumplimiento</h2></div><div class="summary-grid">
${card(homeScore.score+"/100","Puntuación vivienda",homeScore.open+" abiertas · "+homeScore.closed+" cerradas con actuación · "+homeScore.followups+" seguimientos")}
${card(ownerScore?ownerScore.score+"/100":"Sin datos","Puntuación propietario",ownerScore?ownerScore.open+" abiertas · "+ownerScore.closed+" cerradas con actuación · "+ownerScore.followups+" seguimientos":"Sin atribución verificada")}
${ownerScope.aligned?'<p class="muted"><b>Vivienda única:</b> el índice del propietario coincide con el de la vivienda, incluyendo matrículas regularizadas. No supone responsabilidad histórica por cada hecho.</p>':ownerScope.ownerId?'<p class="muted"><b>Propietario con varias viviendas:</b> índice conjunto de sus '+ownerScope.ownerDwellingCount+' viviendas actuales; se cuentan las incidencias vinculadas por matrícula una sola vez. No atribuye responsabilidad histórica.</p>':''}
</div></section>
<section class="summary-section"><div class="head"><h2>Historial y reincidencias</h2></div><div class="summary-grid">
        ${card(houseStats.total,'Incidencias históricas',`${houseStats.open} abiertas · ${houseStats.total-houseStats.open} cerradas`,'history-incidents')}
        ${card(houseStats.last30,'Últimos 30 días',`${houseStats.last90} en 90 días · ${houseStats.last365} en 365 días`,'history-incidents')}
        ${card(ownerStats.total,'Por propietario (viviendas actuales)',`${ownerStats.last365} en 365 días · ${ownerStats.open} abiertas`,'owner-history')}
        ${card(reqs.length,'Solicitudes históricas',`${pendingReq.length} abiertas · ${historicRequests.length} resueltas`,'history-requests')}
      </div></section>
      <section class="card housing-detail-card"><div class="head"><h2>Reincidencias registradas</h2></div><div class="details">
        <div><small>Por vivienda</small><b>${houseStats.total} incidencias</b><ul>${typeList(incs)}</ul></div>
        <div><small>Por propietario responsable al hecho</small><b>${ownerStats.total} incidencias</b><ul>${typeList(ownerIncs)}</ul></div>
      </div><p class="subtle">Estos recuentos no constituyen penalizaciones automáticas. Las incidencias históricas sin atribución verificada no se imputan al propietario actual.</p></section>
      <section class="card housing-detail-card"><div class="head"><h2>Historial completo de incidencias</h2></div><div class="tablebox compact-table"><table><thead><tr><th>Fecha</th><th>Tipo</th><th>Matrícula</th><th>Prioridad</th><th>Estado</th><th>Acción</th></tr></thead><tbody>${incidentTable||'<tr><td colspan="6">Sin incidencias.</td></tr>'}</tbody></table></div></section>
      <section class="card housing-detail-card"><div class="head"><h2>Historial completo de solicitudes</h2></div><div class="tablebox compact-table"><table><thead><tr><th>Fecha</th><th>Tipo</th><th>Matrícula</th><th>Estado</th><th>Acción</th></tr></thead><tbody>${requestTable||'<tr><td colspan="5">Sin solicitudes.</td></tr>'}</tbody></table></div></section>`;
    const openVehicles=()=>{state.cache.tablePreset={kind:'vehicles',filters:{__Vivienda:h.ID_Vivienda}};go('vehicles')};
    $('#hd-back').onclick=()=>go('housing');
    $('#hd-add').onclick=openVehicles;
    $('#hd-open-vehicles').onclick=openVehicles;
    document.querySelectorAll('.hd-incident').forEach(b=>b.onclick=()=>{state.cache.incidentFocus=b.dataset.id;go('incidents')});
    document.querySelectorAll('.hd-request').forEach(b=>b.onclick=()=>{state.cache.requestFocus=b.dataset.id;go('requests')});
    document.querySelectorAll('[data-hd-action]').forEach(el=>el.onclick=()=>{
      const a=el.dataset.hdAction;
      if(a==='vehicles'){openVehicles();return}
      if(a==='history-incidents'||a==='owner-history'){state.cache.incidentPreset={housingId:a==='history-incidents'?h.ID_Vivienda:'',ownerId:a==='owner-history'?h.ResponsableUserId:'',status:''};go('incidents');return}
      if(a==='history-requests'){state.cache.requestPreset={housingId:h.ID_Vivienda,status:''};go('requests');return}
      if(a==='incidents'){state.cache.incidentPreset={housingId:h.ID_Vivienda,status:'Abierta'};go('incidents');return}
      if(a==='requests'){state.cache.requestPreset={housingId:h.ID_Vivienda,status:'Abierta'};go('requests');return}
      if(a==='slot1'||a==='slot2'){const v=slot(a==='slot1'?1:2);if(v){state.cache.tablePreset={kind:'vehicles',filters:{__Vivienda:h.ID_Vivienda},search:v.MatriculaHabitual||''};go('vehicles')}}
    });
  }catch(e){err(e)}
}

// 1.2.12.4 - búsqueda global desde cabecera + configuración ADMIN
function closeGlobalSearchOverlay(){document.querySelector('#global-search-overlay')?.remove()}
async function openGlobalSearchOverlay(initial=''){
  closeGlobalSearchOverlay();
  const overlay=document.createElement('div');overlay.id='global-search-overlay';overlay.className='global-search-overlay';
  overlay.innerHTML=`<section class="global-search-dialog" role="dialog" aria-modal="true" aria-label="Búsqueda global"><div class="global-search-head"><div><h2>Buscar</h2><p class="muted">Matrículas, viviendas, propietarios, incidencias y solicitudes.</p></div><button type="button" class="secondary compact" id="global-search-close">Cerrar</button></div><form id="global-search-modal-form" class="global-search-form"><input id="global-search-modal-input" class="search" autocomplete="off" placeholder="Matrícula, vivienda, propietario, incidencia…" value="${esc(initial)}" minlength="2" required><button>Buscar</button></form><div id="global-search-modal-results" class="global-search-modal-results"><div class="empty">Escribe al menos 2 caracteres.</div></div></section>`;
  document.body.appendChild(overlay);
  const input=overlay.querySelector('#global-search-modal-input'),results=overlay.querySelector('#global-search-modal-results');
  const run=async()=>{const q=input.value.trim();if(q.length<2){results.innerHTML='<div class="empty">Escribe al menos 2 caracteres.</div>';return}results.innerHTML='<div class="spinner"></div>';try{const rows=await call('globalSearch',{q});results.innerHTML=rows.length?rows.map((r,i)=>`<button type="button" class="global-search-row" data-i="${i}"><span class="status">${esc(r.type)}</span><span class="global-search-row-main"><b>${esc(r.title)}</b><small>${esc(r.detail||'')}</small></span><span aria-hidden="true">›</span></button>`).join(''):'<div class="empty">No se encontraron resultados.</div>';results.querySelectorAll('.global-search-row').forEach(b=>b.onclick=()=>{const r=rows[Number(b.dataset.i)];closeGlobalSearchOverlay();openGlobalResult(r)})}catch(e){results.innerHTML=`<div class="message bad">${esc(e.message||e)}</div>`}};
  overlay.querySelector('#global-search-close').onclick=closeGlobalSearchOverlay;
  overlay.addEventListener('click',e=>{if(e.target===overlay)closeGlobalSearchOverlay()});
  overlay.querySelector('#global-search-modal-form').onsubmit=e=>{e.preventDefault();run()};
  document.addEventListener('keydown',function escClose(e){if(e.key==='Escape'){closeGlobalSearchOverlay();document.removeEventListener('keydown',escClose)}});
  requestAnimationFrame(()=>input.focus());if(initial)run();
}


function colorHex(r,g,b){return '#'+[r,g,b].map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('')}
function colorMix(a,b,t){
  const p=x=>[parseInt(x.slice(1,3),16),parseInt(x.slice(3,5),16),parseInt(x.slice(5,7),16)],A=p(a),B=p(b);
  return colorHex(A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t,A[2]+(B[2]-A[2])*t)
}
function colorDistance(a,b){return Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])}
async function suggestColorsFromLogo(url){
  if(!url)throw new Error('Primero indica la URL del logo.');
  const img=new Image();img.crossOrigin='anonymous';img.referrerPolicy='no-referrer';
  await new Promise((ok,ko)=>{img.onload=ok;img.onerror=()=>ko(new Error('No se pudo cargar el logo para analizar sus colores.'));img.src=url+(url.includes('?')?'&':'?')+'_color='+Date.now()});
  const c=document.createElement('canvas'),ctx=c.getContext('2d',{willReadFrequently:true}),size=96;c.width=size;c.height=size;
  const s=Math.min(size/img.naturalWidth,size/img.naturalHeight),w=img.naturalWidth*s,h=img.naturalHeight*s;
  ctx.clearRect(0,0,size,size);ctx.drawImage(img,(size-w)/2,(size-h)/2,w,h);
  let data;try{data=ctx.getImageData(0,0,size,size).data}catch(e){throw new Error('El servidor del logo no permite analizar sus colores. Prueba con otra URL de imagen.');}
  const bins=new Map();
  for(let i=0;i<data.length;i+=16){
    const a=data[i+3];if(a<100)continue;let r=data[i],g=data[i+1],b=data[i+2];
    const max=Math.max(r,g,b),min=Math.min(r,g,b),sat=max-min,lum=(r+g+b)/3;
    if(lum>242||lum<18||sat<16)continue;
    r=Math.round(r/24)*24;g=Math.round(g/24)*24;b=Math.round(b/24)*24;
    const k=`${r},${g},${b}`,v=bins.get(k)||{rgb:[r,g,b],count:0,sat:0};v.count++;v.sat+=sat;bins.set(k,v);
  }
  const ranked=[...bins.values()].map(v=>({...v,score:v.count*(1+Math.min(1,v.sat/Math.max(1,v.count)/90))})).sort((a,b)=>b.score-a.score);
  if(!ranked.length)throw new Error('No se detectaron colores suficientes en el logo.');
  const mainRgb=ranked[0].rgb,main=colorHex(...mainRgb);
  const alt=ranked.find(v=>colorDistance(v.rgb,mainRgb)>95);
  let secondary=alt?colorHex(...alt.rgb):colorMix(main,'#102f2d',0.68);
  const secRgb=[parseInt(secondary.slice(1,3),16),parseInt(secondary.slice(3,5),16),parseInt(secondary.slice(5,7),16)];
  const secLum=(secRgb[0]*299+secRgb[1]*587+secRgb[2]*114)/1000;
  if(secLum>145)secondary=colorMix(main,'#102f2d',0.72);
  const accent=colorMix(main,'#ffffff',0.86);
  return {ColorPrincipal:main,ColorSecundario:secondary,ColorAcento:accent};
}

async function logoFileData(file){
  if(!file)throw new Error('Selecciona una imagen.');
  if(!/^image\/(png|jpe?g|webp|gif)$/i.test(file.type||''))throw new Error('Usa un archivo PNG, JPG, WEBP o GIF.');
  if(file.size>6*1024*1024)throw new Error('El archivo original no puede superar 6 MB.');
  try{
    const bitmap=await createImageBitmap(file),max=1200,scale=Math.min(1,max/Math.max(bitmap.width,bitmap.height));
    const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));
    const ctx=canvas.getContext('2d');ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);if(bitmap.close)bitmap.close();
    let data=canvas.toDataURL('image/png');
    if(data.length>4*1024*1024)data=canvas.toDataURL('image/webp',.9);
    if(data.length>4*1024*1024)throw new Error('El logo sigue siendo demasiado grande después de optimizarlo.');
    return data;
  }catch(e){
    if(e&&/demasiado grande/.test(e.message||''))throw e;
    return fileData(file);
  }
}
async function configurationView(initialTab='identity'){
  renderLoading('config');
  try{
    const editable=canConfigure();
    const systemAccess=canViewSystem();
    if(!editable)initialTab='data';
    if(initialTab==='system'&&!systemAccess)initialTab=editable?'identity':'data';
    if(initialTab==='compliance'&&!editable)initialTab='data';
    const s=editable?await call('getSettings'):appSettings();
    $('#main').innerHTML=`<div class="head"><div><div class="eyebrow">CONFIGURACIÓN</div><h1>Configuración</h1><div class="muted">${systemAccess?'Identidad, carga inicial de datos y estado técnico del sistema.':editable?'Identidad y carga inicial de viviendas y propietarios.':'Carga inicial de viviendas y propietarios.'}</div></div></div>
      <div class="config-tabs" role="tablist" aria-label="Configuración">
        ${editable?'<button type="button" class="config-tab" data-config-tab="identity">Identidad</button>':''}
        ${editable?'<button type="button" class="config-tab" data-config-tab="compliance">Índice de Cumplimiento</button>':''}
        <button type="button" class="config-tab" data-config-tab="data">Datos</button>
        ${systemAccess?'<button type="button" class="config-tab" data-config-tab="system">Sistema</button>':''}
      </div>
      <div id="config-panel"></div>`;
    const panel=$('#config-panel'),tabs=[...document.querySelectorAll('[data-config-tab]')];
    const setActive=tab=>tabs.forEach(b=>b.classList.toggle('active',b.dataset.configTab===tab));

    async function renderIdentity(){
      if(!editable)return renderData();
      setActive('identity');
      panel.innerHTML=`<form id="configuration-form" class="settings-layout">
        <section class="card settings-main"><h2>Identidad de la comunidad</h2><p class="muted">Datos generales e identidad visual. Los cambios se aplican al login y a la cabecera.</p><div class="form">
          <div class="field"><label>Nombre oficial</label><input name="NombreOficial" value="${esc(s.NombreOficial||'Parking Comunidad')}" required></div>
          <div class="field"><label>Descripción</label><input name="Descripcion" value="${esc(s.Descripcion||s.NombreCorto||'Gestión de acceso y parking de la comunidad')}" placeholder="Gestión de acceso y parking de la comunidad"></div>
          <div class="field"><label>Correo de contacto</label><input type="email" name="EmailContacto" value="${esc(s.EmailContacto||'')}"></div>
          <div class="field"><label>Dirección</label><input name="Direccion" value="${esc(s.Direccion||'')}"></div>
          <div class="field wide"><label>URL del logo <span class="muted">(opcional)</span></label><input name="LogoUrl" id="settings-logo-url" type="url" value="${esc(s.LogoUrl||'')}" placeholder="Puedes pegar una URL o subir un archivo desde el panel de Logo"></div>
        </div><hr><h3>Incidencias</h3><p class="muted">La prioridad sube automáticamente según la cantidad de intentos diarios registrados. El intento inicial cuenta como 1.</p><div class="form incident-thresholds"><div class="field"><label>Atención desde</label><input type="number" min="2" name="IncidenciaAtencionDesde" value="${esc(s.IncidenciaAtencionDesde||3)}"></div><div class="field"><label>Alta desde</label><input type="number" min="3" name="IncidenciaAltaDesde" value="${esc(s.IncidenciaAltaDesde||5)}"></div><div class="field"><label>Crítica desde</label><input type="number" min="4" name="IncidenciaCriticaDesde" value="${esc(s.IncidenciaCriticaDesde||7)}"></div></div><hr><h3>${esc(t('common.deadlineConfigTitle'))}</h3><p class="muted">Solo muestra propuestas orientativas a ADMIN/ROOT. No cierra incidencias, no genera emails ni activa ninguna tarea automática. Desactivado inicialmente.</p><div class="form"><div class="field"><label>${esc(t('common.deadlineConfigEnabled'))}</label><select name="IncidenciaPlazoPropuestaActiva"><option value="false" ${String(s.IncidenciaPlazoPropuestaActiva||'false')!=='true'?'selected':''}>Desactivado</option><option value="true" ${String(s.IncidenciaPlazoPropuestaActiva)==='true'?'selected':''}>Activado (solo lectura)</option></select></div><div class="field"><label>${esc(t('common.deadlineConfigDays'))}</label><input type="number" name="IncidenciaPlazoPropuestaDias" min="1" max="90" step="1" required value="${esc(s.IncidenciaPlazoPropuestaDias||7)}"></div><div class="field wide"><label>${esc(t('common.qrAutoRegularizationLabel'))}</label><select name="IncidenciaAutoRegularizacionQRActiva"><option value="false" ${String(s.IncidenciaAutoRegularizacionQRActiva||'false')!=='true'?'selected':''}>${esc(t('common.qrAutoDisabled'))}</option><option value="true" ${String(s.IncidenciaAutoRegularizacionQRActiva)==='true'?'selected':''}>${esc(t('common.qrAutoEnabled'))}</option></select><small>${esc(t('common.qrAutoHelp'))}</small></div><div class="field wide"><label>${esc(t('common.vehicleAutoRegularizationLabel'))}</label><select name="IncidenciaAutoRegularizacionVehiculoActiva"><option value="false" ${String(s.IncidenciaAutoRegularizacionVehiculoActiva||'false')!=='true'?'selected':''}>${esc(t('common.qrAutoDisabled'))}</option><option value="true" ${String(s.IncidenciaAutoRegularizacionVehiculoActiva)==='true'?'selected':''}>${esc(t('common.qrAutoEnabled'))}</option></select><small>${esc(t('common.vehicleAutoHelp'))}</small></div></div></section>
        <aside class="settings-side">
          <section class="card settings-logo"><h2>Logo</h2><p class="muted">Puedes subir una imagen desde tu equipo o utilizar una URL. Se usa en el login y en la cabecera.</p><div class="settings-logo-preview" id="settings-logo-preview">${s.LogoUrl?`<img src="${esc(s.LogoUrl)}" alt="Logo de la comunidad">`:'<span>Sin logo</span>'}</div><div class="settings-logo-actions"><label class="button-like secondary" for="settings-logo-file">Elegir logo</label><input id="settings-logo-file" type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden><button type="button" class="danger-link" id="settings-logo-remove">Quitar</button></div><div class="muted settings-logo-hint" id="settings-logo-hint">PNG, JPG, WEBP o GIF. Máximo 6 MB.</div></section>
          <section class="card settings-colors"><h2>Colores</h2><p class="muted">Puedes elegirlos manualmente o sugerirlos automáticamente a partir del logo.</p>${[['ColorPrincipal','Principal',s.ColorPrincipal||'#087f6b'],['ColorSecundario','Secundario',s.ColorSecundario||'#0d302f'],['ColorAcento','Acento',s.ColorAcento||'#e1f2ef']].map(([n,l,v])=>`<div class="color-setting"><label>${l}</label><div><input type="color" data-color-name="${n}" value="${esc(v)}"><input name="${n}" data-color-text="${n}" value="${esc(v)}" maxlength="7" pattern="#[0-9A-Fa-f]{6}"></div></div>`).join('')}<button type="button" class="secondary settings-color-suggest" id="settings-colors-suggest">Sugerir desde logo</button><div class="muted settings-color-hint" id="settings-color-hint">La sugerencia no se guarda hasta pulsar “Guardar configuración”.</div></section>
        </aside><div class="settings-save"><button type="submit">Guardar configuración</button></div>
      </form>`;
      const form=$('#configuration-form'),logo=$('#settings-logo-url'),preview=$('#settings-logo-preview');
      logo.addEventListener('input',()=>{const u=logo.value.trim();preview.innerHTML=u?`<img src="${esc(u)}" alt="Logo de la comunidad" onerror="this.parentElement.innerHTML='<span>Logo no disponible</span>'">`:'<span>Sin logo</span>'});
      const logoFile=$('#settings-logo-file'),logoRemove=$('#settings-logo-remove'),logoHint=$('#settings-logo-hint');
      if(logoFile)logoFile.onchange=async e=>{const file=e.target.files&&e.target.files[0];if(!file)return;const choose=document.querySelector('label[for="settings-logo-file"]');busy(choose);try{if(logoHint)logoHint.textContent='Optimizando y subiendo logo…';const dataUrl=await logoFileData(file);preview.innerHTML=`<img src="${dataUrl}" alt="Vista previa del logo">`;const out=await call('uploadLogo',{dataUrl});logo.value=out.url||'';preview.innerHTML=`<img src="${esc(out.url||'')}" alt="Logo de la comunidad">`;if(logoHint)logoHint.textContent='Logo subido. Pulsa “Guardar configuración” para aplicarlo.';toast('Logo subido correctamente.')}catch(x){toast(x.message||x,true);if(logoHint)logoHint.textContent='No se pudo subir el logo.'}finally{busy(choose,false);logoFile.value=''}};
      if(logoRemove)logoRemove.onclick=()=>{logo.value='';preview.innerHTML='<span>Sin logo</span>';if(logoHint)logoHint.textContent='El logo se quitará al guardar la configuración.'};
      document.querySelectorAll('[data-color-name]').forEach(c=>{const n=c.dataset.colorName,t=document.querySelector(`[data-color-text="${n}"]`);c.oninput=()=>{t.value=c.value};t.oninput=()=>{if(/^#[0-9a-fA-F]{6}$/.test(t.value))c.value=t.value}});
      const suggest=$('#settings-colors-suggest');if(suggest)suggest.onclick=async()=>{busy(suggest);try{const colors=await suggestColorsFromLogo(logo.value.trim());Object.entries(colors).forEach(([n,v])=>{const c=document.querySelector(`[data-color-name="${n}"]`),t=document.querySelector(`[data-color-text="${n}"]`);if(c)c.value=v;if(t)t.value=v});const hint=$('#settings-color-hint');if(hint)hint.textContent='Colores sugeridos desde el logo. Revísalos y guarda para aplicarlos.';toast('Colores sugeridos desde el logo.')}catch(x){toast(x.message||x,true)}finally{busy(suggest,false)}};
      form.onsubmit=async e=>{e.preventDefault();const b=e.submitter;busy(b);try{const fd=new FormData(form),payload=Object.fromEntries(fd.entries()),out=await call('saveSettings',payload);Object.assign(s,out||{});state.cache.bootstrap.settings=out;applyParkingSettings(out);toast('Configuración guardada.');shell();go('config')}catch(x){toast(x.message,true);busy(b,false)}};
    }

    async function renderData(){
      setActive('data');
      panel.innerHTML=`<section class="card"><div class="system-status-head"><div><h2>Importación de viviendas y propietarios</h2><p class="muted">Carga inicial o actualización controlada de viviendas, propietarios y correos. La importación siempre muestra una previsualización antes de aplicar cambios.</p></div></div><div class="actions"><button type="button" class="secondary" id="owner-template-config">Plantilla viviendas/propietarios</button><button type="button" id="owner-import-config">Importar viviendas/propietarios</button></div><p class="muted" style="margin-top:.8rem">La plantilla puede utilizar viviendas existentes o crear las que falten si activas esa opción durante la importación. Los cambios se registran en Auditoría.</p></section><div id="editor"></div>`;
      $('#owner-template-config').onclick=downloadOwnerImportTemplate;
      $('#owner-import-config').onclick=openOwnerImporter;
    }

    async function renderCompliance(){
      if(!editable)return renderData();
      setActive('compliance');
      const current=await call('getComplianceRules');
      const rules=parkingComplianceSetRules(current);
      const fields=[
        ['open_normal','Abierta · Normal'],['open_attention','Abierta · Atención'],['open_high','Abierta · Alta'],['open_critical','Abierta · Crítica'],
        ['closed_normal','Cerrada confirmada · Normal'],['closed_attention','Cerrada confirmada · Atención'],['closed_high','Cerrada confirmada · Alta'],['closed_critical','Cerrada confirmada · Crítica'],
        ['followup_normal','Seguimiento · Normal'],['followup_attention','Seguimiento · Atención'],['followup_high','Seguimiento · Alta'],['followup_critical','Seguimiento · Crítica']
      ];
      const numeric=(key,label,min,max)=>`<div class="field"><label>${esc(label)}</label><input type="number" name="${esc(key)}" min="${min}" max="${max}" value="${esc(rules[key])}" required></div>`;
      panel.innerHTML=`<form id="compliance-rules-form" class="settings-layout compliance-settings">
        <section class="card settings-main"><div class="head"><div><h2>Índice de Cumplimiento</h2><p class="muted">Reglas compartidas por Incidencias, Solicitudes, vivienda y propietario. Versión activa: <b>v${esc(rules.version||0)}</b>.</p></div><span class="system-pill ok">0–100</span></div>
          <p class="message">Las solicitudes no descuentan puntos. La prioridad inicial determina el descuento base; los seguimientos usan la prioridad alcanzada, evitando volver a aplicar la repetición sobre el descuento base. Al cerrar se congela la versión y el descuento del expediente.</p>
          <h3>Descuentos por expediente</h3><div class="form compliance-weight-grid">${fields.map(([key,label])=>numeric(key,label,0,100)).join('')}</div>
          <h3>Límites y ventana</h3><div class="form">${numeric('max_followups','Seguimientos computables por expediente',0,20)}${numeric('window_days','Ventana de cálculo (días)',30,3650)}</div>
          <h3>Recuperación sin nuevas detecciones</h3><div class="form">${numeric('recovery_1_days','Primer hito (días)',1,3650)}${numeric('recovery_1_points','Puntos del primer hito',0,100)}${numeric('recovery_2_days','Segundo hito (días)',2,3650)}${numeric('recovery_2_points','Puntos del segundo hito',0,100)}${numeric('recovery_3_days','Tercer hito (días)',3,3650)}${numeric('recovery_3_points','Puntos del tercer hito',0,100)}${numeric('recovery_extra_every_days','Intervalo adicional (días)',1,3650)}${numeric('recovery_extra_points','Puntos por intervalo adicional',0,100)}${numeric('recovery_cap_points','Máximo recuperable',0,100)}</div>
          <div class="field wide"><label>Motivo del cambio</label><textarea name="reason" minlength="8" maxlength="500" required placeholder="Explica por qué se modifica la regla y quién lo autorizó"></textarea></div>
        </section>
        <aside class="settings-side"><section class="card"><h2>Vista previa</h2><p class="muted">La simulación no escribe en la base de datos.</p><div id="compliance-rule-preview"></div></section><section class="card"><h2>Trazabilidad</h2><p><b>Versión actual:</b> v${esc(rules.version||0)}</p><p><b>Motivo:</b> ${esc(rules.reason||'Reglas iniciales')}</p><p><b>Creada:</b> ${rules.created_at?esc(shortDateTime(rules.created_at)):'—'}</p><p class="subtle">Cada guardado crea una versión nueva y una entrada de Auditoría. No existen ajustes manuales de puntuación.</p></section></aside>
        <div class="settings-save"><button type="submit">Guardar nueva versión</button></div>
      </form>`;
      const form=$('#compliance-rules-form'),preview=$('#compliance-rule-preview');
      const values=()=>{const data=Object.fromEntries(new FormData(form));const out={};Object.keys(PARKING_COMPLIANCE_DEFAULTS).forEach(key=>out[key]=Number(data[key]));return parkingComplianceRules(out)};
      const renderPreview=()=>{const proposed=values(),sample=[{ID_Incidencia:'preview',ID_Evento:'preview',FechaHora:new Date().toISOString(),Estado:'Abierta',PrioridadInicial:'Normal',Prioridad:'Alta',Intentos:5,Tipo:'Ejemplo'}],open=parkingScore(sample,{rules:proposed}),closed=parkingScore(sample,{rules:proposed,closeId:'preview',action:'Aviso al propietario'}),excluded=parkingScore(sample,{rules:proposed,closeId:'preview',action:'Sin actuación'});preview.innerHTML=`<div class="summary-grid"><article class="summary-card"><b>${open.score}/100</b><span>Abierta con 5 intentos</span><small>−${open.raw} puntos</small></article><article class="summary-card"><b>${closed.score}/100</b><span>Cierre confirmado</span><small>−${closed.raw} puntos</small></article><article class="summary-card"><b>${excluded.score}/100</b><span>Cierre infundado/sin actuación</span><small>0 puntos</small></article></div><p class="subtle">Ejemplo: prioridad inicial Normal, prioridad alcanzada Alta y cuatro seguimientos. Resultado actual → resultante sin persistir cambios.</p>`};
      form.addEventListener('input',renderPreview);renderPreview();
      form.onsubmit=async event=>{event.preventDefault();const button=event.submitter;busy(button);try{const data=Object.fromEntries(new FormData(form));const saved=await call('saveComplianceRules',{rules:values(),reason:data.reason});parkingComplianceSetRules(saved);toast(`Reglas guardadas como versión ${saved.version}.`);await renderCompliance()}catch(error){toast(error.message||String(error),true);busy(button,false)}};
    }

    async function renderSystem(){
      if(!systemAccess)return editable?renderIdentity():renderData();
      setActive('system');
      panel.innerHTML=`<section class="card system-status-card"><div class="system-status-head"><div><h2>Sistema</h2><p class="muted">Comprobando plataforma, mantenimiento e integraciones.</p></div></div><div class="system-loading"><div class="spinner"></div><span>Comprobando sistema…</span></div></section>`;
      const resultBox=()=>$('#diag-result');
      const rowsHtml=r=>(r.tests||[]).map(x=>`<div class="diagnostic-row"><div><span class="system-dot"></span><b>${esc(x.label)}</b><small>${esc(x.detail||'')}</small></div><span class="perf-badge ${esc(x.level||'good')}">${Number(x.ms||0)} ms</span></div>`).join('');
      const DIRECT_LEGACY_COMMANDS=new Set(['documents:workerStatus','documents:driveStatus']);
      const integrationCard=(title,data,domain)=>{
        const bridge=data?.bridgeWorker||{},ready=!!bridge.ready,queue=data?.queue||{},worker=bridge.lastHeartbeat?.worker||{},drive=data?.drive||bridge.lastHeartbeat?.drive||{};
        const badge=ready?'BRIDGE OK':'BRIDGE NO LISTO',badgeClass=ready?'ok':'legacy';
        const status=`<div class="legacy-integration-status"><span><b>Cola</b> ${Number(queue.pending||0)} pendiente(s) · ${Number(queue.failed||0)} fallido(s)</span><span><b>Worker documental</b> ${worker.installed?'ACTIVO':'NO CONFIRMADO'}</span><span><b>Drive</b> ${drive.ok?esc(drive.rootName||'estructura correcta'):'sin verificar'}</span><span><b>Heartbeat</b> ${ready?`${Number(bridge.ageSec||0)} s`:'sin heartbeat reciente'}</span></div>`;
        const buttons=[['configureFolder','Configurar carpeta'],['verifyDrive','Verificar Drive'],['driveStatus','Estado Drive'],['testDocs','Probar Google Docs'],['installWorker','Activar worker'],['workerStatus','Estado worker'],['uninstallWorker','Desactivar worker'],['generateMissing','Generar faltantes'],['regenerateAll','Regenerar diseño'],['processQueue','Procesar pendientes']];
        const last=state.cache?.legacyBridgeLastResult?.[domain],hasBridge=!!data&&Object.keys(data).length>0;
        const resultHtml=last?`<div class="message ${last.ok?'':'bad'}"><b>${last.ok?'Completado':'Error'}</b> · ${esc(last.message||'')} ${last.completedAt?`<span class="subtle">· ${esc(shortDateTime(last.completedAt))}</span>`:''}</div>`:`<span>${ready?'Las acciones se ejecutan con la identidad Google del bridge worker.':hasBridge?'Bridge disponible; el worker todavía no está confirmado.':'Consultando bridge Apps Script en segundo plano…'}</span>`;
        return `<section class="card legacy-integration-card" data-legacy-card="${domain}"><div class="system-status-head"><div><h2>${esc(title)}</h2><p class="muted">${esc(data?.detail||'Integración documental.')}</p></div><span class="system-pill ${badgeClass}">${badge}</span></div>${status}<div class="legacy-integration-actions">${buttons.map(([command,label])=>{const direct=DIRECT_LEGACY_COMMANDS.has(`${domain}:${command}`),enabled=direct?hasBridge:ready;return `<button type="button" class="secondary legacy-action" data-domain="${domain}" data-command="${command}" ${enabled?'':'disabled'}>${esc(label)}</button>`}).join('')}</div><div id="legacy-${domain}-result" class="system-legacy-note">${resultHtml}</div></section>`;
      };
      const rememberLegacyResult=(domain,row)=>{state.cache.legacyBridgeLastResult=Object.assign({},state.cache.legacyBridgeLastResult||{},{[domain]:row})};
      const legacyBridgeCache=()=>state.cache?.legacyBridgeStatus||null;
      const legacyBridgeIntegrations=()=>legacyBridgeCache()?.bridge||{};
      const legacyCommandLabel=(domain,command)=>{const labels={documents:{configureFolder:'Carpeta de Drive configurada',verifyDrive:'Estructura de Drive verificada',driveStatus:'Estado de Drive consultado',testDocs:'Prueba de Google Docs completada',installWorker:'Worker documental activado',workerStatus:'Estado del worker documental consultado',uninstallWorker:'Worker documental desactivado',generateMissing:'Documentos faltantes puestos en cola',regenerateAll:'Regeneración de documentos puesta en cola',processQueue:'Cola documental procesada'}};return labels[domain]?.[command]||'Acción completada'};
      const legacyCommandMessage=(domain,cmd)=>{const r=cmd?.result||{},base=legacyCommandLabel(domain,cmd?.command);if(domain==='documents'&&cmd?.command==='verifyDrive')return `${base}${r.rootName?`: ${r.rootName}`:''}`;if(domain==='documents'&&cmd?.command==='testDocs')return `${base}: documento creado y eliminado correctamente`;return `${base} · ${Number(cmd?.durationMs||0)} ms`};
      const legacyDirectMessage=(domain,command,integrations)=>{const data=integrations?.[domain]||{},bridge=data.bridgeWorker||{},worker=bridge.lastHeartbeat?.worker||{};if(command==='workerStatus')return `Worker documental: ${worker.installed?'activo':'no confirmado'} · heartbeat ${bridge.ready?`${Number(bridge.ageSec||0)} s`:'no reciente'}`;if(domain==='documents'&&command==='driveStatus'){const drive=data.drive||bridge.lastHeartbeat?.drive||{};return `Drive: ${drive.ok?(drive.rootName||'estructura correcta'):'sin verificar'}`};return legacyCommandLabel(domain,command)};
      const renderBridgeService=(ok,detail,ms)=>{const box=$('#system-bridge-service');if(!box)return;box.className=`system-service ${ok?'ok':'bad'}`;box.innerHTML=`<span class="system-dot"></span><div><b>Bridge · Apps Script</b><small>${esc(detail||'')}</small>${Number.isFinite(ms)?`<span class="perf-badge ${ms>1500?'warn':'good'}">${Math.round(ms)} ms</span>`:''}</div>`};
      const renderBridgeIntegrations=(integrations)=>{const host=$('#system-integrations');if(!host)return;host.innerHTML=`${integrationCard('Google Drive / Docs',integrations?.documents,'documents')}`;bindLegacyActions(integrations||{})};
      async function refreshBridgeStatus(){const started=performance.now(),service=$('#system-bridge-service');if(service){service.className='system-service';service.innerHTML='<span class="system-dot"></span><div><b>Bridge · Apps Script</b><small>Comprobando en segundo plano…</small></div>'}try{const out=await call('systemLegacyBridgeStatus'),ms=Math.max(1,Math.round(performance.now()-started)),integrations=out?.bridge||{};state.cache.legacyBridgeStatus={bridge:integrations,ms,checkedAt:new Date().toISOString()};renderBridgeService(true,'Bridge firmado disponible',ms);renderBridgeIntegrations(integrations)}catch(e){const ms=Math.max(1,Math.round(performance.now()-started)),message=e.message||String(e);state.cache.legacyBridgeStatus={bridge:{},ms,checkedAt:new Date().toISOString(),error:message};renderBridgeService(false,message,ms);renderBridgeIntegrations({})}finally{renderSessionCalls()}}


      async function refreshBackupStatus(){
        const box=$('#system-backup-card');
        if(!box)return;

        box.innerHTML=`
          <div class="system-loading">
            <div class="spinner"></div>
            <span>Consultando backup…</span>
          </div>
        `;

        try{
          const out=await call('systemBackupStatus');
          if(!box.isConnected)return;
          const backup=out?.backup?.data||out?.backup||{};
          const automatic=backup.automatic||{};
          const last=backup.last||{};

          const installed=!!automatic.installed;
          const lastOk=last.status==='OK';

          box.innerHTML=`
            <div class="system-status-head">
              <div>
                <h2>Backup Supabase</h2>
                <p class="muted">
                  Copia automática de la base de datos en Google Drive.
                </p>
              </div>

              <span class="system-pill ${lastOk?'ok':'legacy'}">
                ${lastOk?'BACKUP OK':'SIN BACKUP'}
              </span>
            </div>

            <div class="legacy-integration-status">
              <span>
                <b>Último backup</b>
                ${last.at?esc(shortDateTime(last.at)):'—'}
              </span>

              <span>
                <b>Automático</b>
                ${installed?'ACTIVO · 03:00':'NO INSTALADO'}
              </span>

              <span>
                <b>Retención</b>
                ${Number(backup.retentionDays||30)} días
              </span>

              <span>
                <b>Archivo</b>
                ${last.fileName?esc(last.fileName):'—'}
              </span>
            </div>

            <div class="legacy-integration-actions">
              <button
                type="button"
                id="backup-run-now"
              >
                Ejecutar backup ahora
              </button>

              ${
                last.fileUrl
                  ? `<a
                       class="button secondary"
                       href="${esc(last.fileUrl)}"
                       target="_blank"
                       rel="noopener"
                     >
                       Abrir último backup
                     </a>`
                  : ''
              }
            </div>

            <div
              id="backup-result"
              class="system-legacy-note"
            ></div>
          `;

          const runButton=$('#backup-run-now');

          if(runButton){
            runButton.onclick=async()=>{
              if(!confirm(
                '¿Ejecutar ahora una copia completa de Supabase en Google Drive?'
              ))return;

              const result=$('#backup-result');

              busy(runButton,true);

              if(result){
                result.textContent='Ejecutando backup…';
              }

              try{
                const response=await call('systemBackupRunNow');

                const completed=
                  response?.backup?.data||
                  response?.backup||
                  {};

                if(result){
                  result.innerHTML=`
                    <div class="message">
                      <b>Completado</b>
                      ${
                        completed.fileName
                          ? ` · ${esc(completed.fileName)}`
                          : ''
                      }
                    </div>
                  `;
                }

                toast('Backup completado');

                await refreshBackupStatus();

              }catch(e){
                const message=e.message||String(e);

                if(result){
                  result.innerHTML=`
                    <div class="message bad">
                      ${esc(message)}
                    </div>
                  `;
                }

                toast(message,true);

              }finally{
                busy(runButton,false);
              }
            };
          }

        }catch(e){
          box.innerHTML=`
            <div class="message bad">
              No se pudo consultar el estado del backup:
              ${esc(e.message||String(e))}
            </div>
          `;
        }
      }
      const legacyArgs=(domain,command,integrations)=>{
        if(domain==='documents'&&command==='configureFolder'){const folder=prompt('Pega el ID o enlace de la carpeta principal de Google Drive:','');if(folder===null)return null;return {folder:folder.trim()}}
        const confirmations={installWorker:'¿Activar el worker documental con la cuenta del bridge?',uninstallWorker:'¿Desactivar el worker documental? El bridge seguirá disponible para volver a activarlo.',processQueue:'¿Procesar ahora la cola documental pendiente?',generateMissing:'¿Buscar documentos faltantes en la BBDD legacy y ponerlos en cola?',regenerateAll:'¿Poner en cola todos los documentos legacy para regenerar su diseño?',testDocs:'¿Crear y eliminar un Google Doc de prueba?',verifyDrive:'¿Verificar/preparar la estructura de Google Drive?'};
        if(confirmations[command]&&!confirm(confirmations[command]))return null;
        return {};
      };
      const waitLegacyCommand=async(id,domain,btn)=>{const box=$(`#legacy-${domain}-result`);for(let i=0;i<80;i++){await sleep(1500);const r=await call('systemLegacyBridgeCommandStatus',{id}),cmd=r?.command||r;if(cmd?.state==='DONE'){if(cmd.ok){const message=legacyCommandMessage(domain,cmd);rememberLegacyResult(domain,{ok:true,message,completedAt:cmd.completedAt||new Date().toISOString(),command:cmd.command});if(box)box.innerHTML=`<div class="message"><b>Completado</b> · ${esc(message)}</div>`;toast(message);await refreshBridgeStatus()}else{const message=cmd.error||'La acción heredada falló.';rememberLegacyResult(domain,{ok:false,message,completedAt:cmd.completedAt||new Date().toISOString(),command:cmd.command});if(box)box.innerHTML=`<div class="message bad"><b>Error</b> · ${esc(message)}</div>`;toast(message,true);await refreshBridgeStatus()}return}}const message='El comando sigue pendiente. Actualizá el estado en unos segundos para comprobar el resultado.';rememberLegacyResult(domain,{ok:false,message,completedAt:new Date().toISOString(),command:'pending'});if(box)box.innerHTML=`<div class="message bad">${esc(message)}</div>`;busy(btn,false)};
      function bindLegacyActions(integrations){document.querySelectorAll('.legacy-action').forEach(btn=>btn.onclick=async()=>{const domain=btn.dataset.domain,command=btn.dataset.command,key=`${domain}:${command}`,box=$(`#legacy-${domain}-result`);if(DIRECT_LEGACY_COMMANDS.has(key)){busy(btn);const message=legacyDirectMessage(domain,command,integrations);rememberLegacyResult(domain,{ok:true,message,completedAt:new Date().toISOString(),command});if(box)box.innerHTML=`<div class="message"><b>Consultado</b> · ${esc(message)}</div>`;toast(message);busy(btn,false);return}const args=legacyArgs(domain,command,integrations);if(args===null)return;busy(btn);if(box)box.textContent='Enviando comando seguro a Apps Script…';try{const out=await call('systemLegacyBridgeAction',{domain,command,args}),cmd=out?.command||out,id=cmd?.id;if(!id)throw new Error('Apps Script no devolvió ID de comando.');if(box)box.textContent=`Comando ${id} en cola. Esperando al bridge worker…`;await waitLegacyCommand(id,domain,btn)}catch(e){if(box)box.innerHTML=`<span class="message bad">${esc(e.message||String(e))}</span>`;toast(e.message||String(e),true);busy(btn,false)}})}
      async function loadStatus(force=false){
        try{
          const st=await call('systemStatus',{force}),counts=st.counts||{},maintenance=st.maintenance||{},integrations=legacyBridgeIntegrations(),cachedBridge=legacyBridgeCache();
          const coreServiceCards=(st.services||[]).map(x=>`<div class="system-service ${x.ok?'ok':'bad'}"><span class="system-dot"></span><div><b>${esc(x.label)}</b><small>${esc(x.detail||'')}</small><span class="perf-badge ${esc(x.level||'good')}">${Number(x.ms||0)} ms</span></div></div>`).join('');
          const bridgeServiceCard=cachedBridge?`<div id="system-bridge-service" class="system-service ${cachedBridge.error?'bad':'ok'}"><span class="system-dot"></span><div><b>Bridge · Apps Script</b><small>${esc(cachedBridge.error||'Último estado disponible; actualizando en segundo plano…')}</small>${Number.isFinite(cachedBridge.ms)?`<span class="perf-badge ${cachedBridge.ms>1500?'warn':'good'}">${Math.round(cachedBridge.ms)} ms</span>`:''}</div></div>`:`<div id="system-bridge-service" class="system-service"><span class="system-dot"></span><div><b>Bridge · Apps Script</b><small>Comprobando en segundo plano…</small></div></div>`;
          const serviceCards=coreServiceCards+bridgeServiceCard;
          const checked=st.checkedAt?(()=>{try{return new Intl.DateTimeFormat('es-ES',{timeZone:'Europe/Madrid',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date(st.checkedAt)).replace(',','')}catch(_e){return shortDateTime(st.checkedAt)}})():'—';
          panel.innerHTML=`
            <section class="card system-info"><div class="system-status-head"><div><div class="eyebrow">SISTEMA</div><h2>Plataforma</h2><p class="muted">Estado real de la aplicación Supabase publicada en GitHub Pages.</p></div><span class="system-pill ${st.ok?'ok':'bad'}">${st.ok?'Disponible':'Revisar'}</span></div><div class="system-meta-grid"><div><span>Frontend</span><b>${esc(APP_FRONTEND_VERSION)}</b></div><div><span>Backend</span><b>${esc(st.backendVersion||'—')}</b></div><div><span>Entorno</span><b>${esc(st.environment||'—')}</b></div><div><span>Hosting</span><b>${esc(st.hosting||'GitHub Pages')}</b></div><div><span>Repositorio</span><b>${esc(st.repository||'floresderiviera/parking-comunidad')}</b></div><div><span>Última comprobación</span><b>${esc(checked)}</b></div></div></section>
            <section class="card system-status-card"><div class="system-status-head"><div><h2>Estado técnico</h2><p class="muted">Base de datos, autenticación, RLS y Edge Functions.</p></div><button type="button" class="secondary" id="system-refresh">Actualizar estado</button></div><div class="system-service-grid">${serviceCards}</div><div class="system-summary ${st.ok?'ok':'bad'}">${st.ok?'Sistema disponible.':'Hay elementos que requieren revisión.'} · ${Number(st.performance?.totalMs||0)} ms</div></section>
            <section class="card system-data-card"><div class="system-status-head"><div><h2>Datos</h2><p class="muted">Conteos actuales de Supabase. No son valores hardcodeados.</p></div></div><div class="system-data-grid"><div><b>${Number(counts.profiles||0)}</b><span>Usuarios normales</span></div><div><b>${Number(counts.rootProfiles||0)}</b><span>ROOT técnico</span></div><div><b>${Number(counts.dwellings||0)}</b><span>Viviendas</span></div><div><b>${Number(counts.vehicles||0)}</b><span>Vehículos</span></div><div><b>${Number(counts.legacyAuditRows||0)}</b><span>Auditoría histórica</span></div><div><b>${Number(counts.auditRows||0)}</b><span>Auditoría total</span></div></div></section>
            <section class="card maintenance-admin-card ${maintenance.enabled?'is-active':''}"><div class="system-status-head"><div><h2>Modo mantenimiento</h2><p class="muted">Bloquea la aplicación y el escáner para usuarios normales durante el cutover. ROOT conserva el acceso.</p></div><span class="system-pill ${maintenance.enabled?'bad':'ok'}">${maintenance.enabled?'ACTIVADO':'DESACTIVADO'}</span></div><div class="field"><label>Mensaje visible</label><textarea id="maintenance-message">${esc(maintenance.message||'Sistema temporalmente en mantenimiento. Volveremos a estar disponibles en breve.')}</textarea></div><div class="actions" style="margin-top:.8rem"><button type="button" class="${maintenance.enabled?'secondary':''}" id="maintenance-toggle">${maintenance.enabled?'Desactivar mantenimiento':'Activar mantenimiento'}</button></div><p class="muted system-legacy-note">El cambio queda registrado en Auditoría.</p></section>
            <div class="system-integrations-grid" id="system-integrations">
              ${integrationCard('Google Drive / Docs',integrations.documents,'documents')}
            </div>
            <section
              id="system-backup-card"
              class="card legacy-integration-card"
            >
              <div class="system-loading">
                <div class="spinner"></div>
                <span>Consultando backup…</span>
              </div>
            </section>
            <section class="card consistency-card"><div class="system-status-head"><div><h2>Consistencia</h2><p class="muted">Comprueba slots, QR, temporales y relaciones operativas protegidas por Supabase.</p></div><button type="button" class="secondary" id="system-consistency">Ejecutar diagnóstico</button></div><div id="consistency-result" class="diagnostic-empty"><span>Sin comprobación ejecutada.</span></div></section>
            <section class="card performance-card"><div class="system-status-head"><div><h2>Diagnóstico</h2><p class="muted">Comprueba Supabase Auth, RLS, base de datos y Edge Functions. No envía correos ni modifica datos.</p></div></div><div class="performance-actions"><button type="button" id="diag-quick">Prueba rápida</button><button type="button" class="secondary" id="diag-full">Diagnóstico completo</button><button type="button" class="secondary" id="diag-roundtrip">Rendimiento</button><button type="button" class="secondary" id="diag-concurrency">Concurrencia</button></div><div id="diag-result" class="diagnostic-empty"><b>Sin prueba ejecutada</b><span>Selecciona una comprobación.</span></div><div id="diag-calls" class="diagnostic-empty"><b>Llamadas de esta sesión</b><span>Resumen de llamadas realizadas por este navegador.</span></div></section>`;
          $('#system-refresh').onclick=()=>loadStatus(true);
          $('#maintenance-toggle').onclick=async()=>{const btn=$('#maintenance-toggle'),enabled=!maintenance.enabled,message=$('#maintenance-message').value.trim();if(enabled&&!confirm('¿Activar modo mantenimiento? Los usuarios normales y el escáner quedarán bloqueados hasta que ROOT lo desactive.'))return;busy(btn);try{await call('systemSetMaintenance',{enabled,message});toast(enabled?'Modo mantenimiento activado.':'Modo mantenimiento desactivado.');await loadStatus(true)}catch(e){toast(e.message||String(e),true);busy(btn,false)}};
          bindLegacyActions(integrations);
          refreshBridgeStatus();
          refreshBackupStatus();
          $('#system-consistency').onclick=runConsistency;
          $('#diag-quick').onclick=()=>runDiagnostic('quick');$('#diag-full').onclick=()=>runDiagnostic('full');$('#diag-roundtrip').onclick=runRoundTrip;$('#diag-concurrency').onclick=runConcurrency;
          renderSessionCalls();
        }catch(e){
          if(!panel.isConnected)return;
          panel.innerHTML=`<section class="card"><div class="message bad">${esc(e.message||String(e))}</div><button type="button" class="secondary" id="system-retry">Reintentar</button></section>`;
          const retry=panel.querySelector('#system-retry');
          if(retry)retry.onclick=()=>loadStatus(true);
        }
      }
      async function runDiagnostic(mode){const box=resultBox();box.className='diagnostic-running';box.innerHTML='<div class="spinner"></div><span>Ejecutando diagnóstico…</span>';try{const r=await call('systemDiagnostics',{mode});box.className='diagnostic-result';box.innerHTML=`<div class="diagnostic-summary"><div><b>${mode==='full'?'Diagnóstico completo':'Prueba rápida'}</b><span>${esc(r.checkedAt?shortDateTime(r.checkedAt):'')}</span></div><span class="perf-badge ${esc(r.level||'good')}">${Number(r.totalMs||0)} ms</span></div><div class="diagnostic-grid">${rowsHtml(r)}</div>`}catch(e){box.className='diagnostic-result';box.innerHTML=`<div class="message bad">${esc(e.message||String(e))}</div>`}finally{renderSessionCalls()}}
      async function runConsistency(){const box=$('#consistency-result');box.className='diagnostic-running';box.innerHTML='<div class="spinner"></div><span>Comprobando consistencia…</span>';try{const r=await call('consistencyReport'),items=Array.isArray(r?.items)?r.items:[],errors=Number(r?.errors||0),warnings=Number(r?.warnings||0);box.className='diagnostic-result';box.innerHTML=`<div class="diagnostic-summary"><div><b>${errors||warnings?'Requiere revisión':'Sin inconsistencias detectadas'}</b><span>${errors} error(es) · ${warnings} aviso(s)</span></div><span class="system-pill ${errors?'bad':'ok'}">${errors?'REVISAR':'OK'}</span></div>${items.length?`<div class="diagnostic-grid">${items.slice(0,12).map(x=>`<div class="diagnostic-row"><div><b>${esc(x.label||x.code||'Observación')}</b><small>${esc(x.detail||'')}</small></div><span class="status ${x.severity==='Error'?'bad':''}">${esc(x.severity||'Aviso')}</span></div>`).join('')}</div>`:'<div class="system-summary ok">Las reglas de consistencia no detectaron incidencias.</div>'}` }catch(e){box.className='diagnostic-result';box.innerHTML=`<div class="message bad">${esc(e.message||String(e))}</div>`}}
      async function runRoundTrip(){const box=resultBox();box.className='diagnostic-running';box.innerHTML='<div class="spinner"></div><span>Midiendo latencia…</span>';try{const samples=[];for(let i=0;i<3;i++){const t=performance.now(),r=await call('systemRoundTripPing',{seq:i+1}),total=Math.max(1,Math.round(performance.now()-t)),serverMs=Number(r.serverMs||0);samples.push({total,serverMs,overhead:Math.max(0,total-serverMs)})}const avg=k=>Math.round(samples.reduce((a,x)=>a+x[k],0)/samples.length),total=avg('total'),server=avg('serverMs'),over=avg('overhead');box.className='diagnostic-result';box.innerHTML=`<div class="diagnostic-summary"><div><b>Rendimiento</b><span>Promedio de 3 muestras</span></div><span class="perf-badge">${total} ms</span></div><div class="diagnostic-grid"><div class="diagnostic-row"><div><b>Respuesta total</b></div><span>${total} ms</span></div><div class="diagnostic-row"><div><b>RPC Supabase</b></div><span>${server} ms</span></div><div class="diagnostic-row"><div><b>Navegador / transporte</b></div><span>${over} ms</span></div></div>`}catch(e){box.className='diagnostic-result';box.innerHTML=`<div class="message bad">${esc(e.message||String(e))}</div>`}finally{renderSessionCalls()}}
      async function runConcurrency(){if(!confirm('Se ejecutarán lotes de 5, 10 y 20 lecturas simultáneas desde este navegador. ¿Continuar?'))return;const box=resultBox();box.className='diagnostic-running';box.innerHTML='<div class="spinner"></div><span>Ejecutando concurrencia controlada…</span>';try{const batches=[];for(const n of [5,10,20]){const started=performance.now(),jobs=Array.from({length:n},(_,i)=>call('systemRoundTripPing',{seq:i+1}).then(()=>({ok:true})).catch(()=>({ok:false}))),r=await Promise.all(jobs),ms=Math.max(1,Math.round(performance.now()-started));batches.push({n,ms,fails:r.filter(x=>!x.ok).length})}const ok=batches.every(x=>!x.fails);box.className='diagnostic-result';box.innerHTML=`<div class="diagnostic-summary"><div><b>Concurrencia controlada</b><span>Desde un único navegador</span></div><span class="system-pill ${ok?'ok':'bad'}">${ok?'Correcta':'Revisar'}</span></div><div class="diagnostic-grid">${batches.map(x=>`<div class="diagnostic-row"><div><b>${x.n} simultáneas</b><small>${x.fails?x.fails+' fallo(s)':'Sin fallos'}</small></div><span>${x.ms} ms</span></div>`).join('')}</div>`}catch(e){box.className='diagnostic-result';box.innerHTML=`<div class="message bad">${esc(e.message||String(e))}</div>`}finally{renderSessionCalls()}}
      function renderSessionCalls(){
        const box=$('#diag-calls');
        if(!box)return;

        const summary=clientObservability();
        const rows=clientCallSummary().slice(0,10);

        if(!summary.total){
          box.className='diagnostic-empty';
          box.innerHTML='<b>Observabilidad del navegador</b><span>Todavía no hay llamadas registradas.</span>';
          return;
        }

        const errorsHtml=summary.recentErrors.length
          ? `<div class="diagnostic-grid">${summary.recentErrors.map(x=>`
              <div class="diagnostic-row">
                <div>
                  <b>${esc(x.action||'—')}</b>
                  <small>${esc(x.error||'Error sin detalle')} · ${esc(shortDateTime(new Date(x.at).toISOString()))}</small>
                </div>
                <span class="perf-badge warn">${Number(x.ms||0)} ms</span>
              </div>`).join('')}</div>`
          : '<div class="system-summary ok">No hay errores registrados en las últimas operaciones.</div>';

        box.className='diagnostic-result';
        box.innerHTML=`
          <div class="diagnostic-summary">
            <div>
              <b>Observabilidad del navegador</b>
              <span>Últimas ${summary.total} operaciones conservadas en este dispositivo</span>
            </div>
            <button type="button" class="secondary" id="clear-client-observability">Limpiar métricas</button>
          </div>

          <div class="system-data-grid">
            <div><b>${summary.successRate}%</b><span>Éxito</span></div>
            <div><b>${summary.errors}</b><span>Errores</span></div>
            <div><b>${summary.avg} ms</b><span>Media</span></div>
            <div><b>${summary.p95} ms</b><span>P95</span></div>
            <div><b>${summary.slow}</b><span>&gt; 2 segundos</span></div>
            <div><b>${summary.total}</b><span>Operaciones</span></div>
          </div>

          <div class="incident-dossier-section" style="margin-top:1rem">
            <div class="incident-dossier-section-head">
              <h3>Operaciones con mayor impacto</h3>
              <span>${rows.length}</span>
            </div>
            <div class="call-stats-grid">
              ${rows.map(x=>`
                <div class="call-stat">
                  <b>${esc(x.action)}</b>
                  <span>
                    ${x.count} llamada${x.count===1?'':'s'}
                    · media ${x.avg} ms
                    · P95 ${x.p95} ms
                    · máx. ${x.max} ms
                    ${x.errors?' · '+x.errors+' error(es)':''}
                  </span>
                </div>`).join('')}
            </div>
          </div>

          <div class="incident-dossier-section" style="margin-top:1rem">
            <div class="incident-dossier-section-head">
              <h3>Últimos errores</h3>
              <span>${summary.recentErrors.length}</span>
            </div>
            ${errorsHtml}
          </div>`;

        const clear=$('#clear-client-observability');
        if(clear)clear.onclick=()=>{
          if(!confirm('¿Limpiar las métricas técnicas guardadas en este navegador?'))return;
          clearClientObservability();
          renderSessionCalls();
        };
      }
      loadStatus();
    }
    tabs.forEach(b=>b.onclick=()=>{const tab=b.dataset.configTab;if(tab==='system')return renderSystem();if(tab==='compliance')return renderCompliance();if(tab==='data')return renderData();return renderIdentity()});
    if(initialTab==='system')await renderSystem();else if(initialTab==='compliance')await renderCompliance();else if(initialTab==='data')await renderData();else await renderIdentity();
  }catch(e){err(e)}
}
function controlScannerUrl(){return EXTERNAL_SCANNER_URL}
async function control(token=''){
  if(token){
    $('#main').innerHTML=`<section class="hero"><h1>Control de acceso</h1><p>Comprobando el código escaneado.</p></section><div id="control-body"><section class="card loading-state"><div class="spinner"></div><h2>Comprobando QR…</h2><p class="muted">Validando vehículo y autorización de acceso.</p></section></div>`;
    await lookupQr(token);
    return;
  }
  const scannerUrl=controlScannerUrl();
  $('#main').innerHTML=`<section class="hero"><h1>Control de acceso</h1><p>Escanea, comprueba y registra en pocos segundos.</p></section><div id="control-body" class="grid"><a class="btn big" id="scan" href="${esc(scannerUrl)}" target="_top">▣ ESCANEAR QR</a><button class="big" id="plate">⌕ BUSCAR MATRÍCULA</button><button class="big secondary" id="open-inc">! INCIDENCIAS ABIERTAS</button><button class="big secondary" id="new-inc">＋ REGISTRAR INCIDENCIA</button></div>`;
  $('#plate').onclick=plateSearch;$('#open-inc').onclick=incidents;$('#new-inc').onclick=()=>{state.scanResult=null;incidentForm({source:'Manual',status:'Registro manual',manualEntry:true})};
  if(location.hash==='#control-plate-search'){history.replaceState(null,'',location.pathname+location.search);plateSearch()}
}
async function startScanner(){
  $('#control-body').innerHTML=`<div class="card wide"><div class="head"><h2>Escanear QR</h2><button class="secondary" id="cback">Volver</button></div><div id="qr-reader" style="width:100%;min-height:260px"></div><div id="qr-file-reader" class="hide"></div><div id="camera-error"><div class="spinner"></div></div><div class="actions" style="margin-top:1rem"><button class="secondary" id="retry-camera" type="button">Reintentar cámara</button><label class="btn secondary" for="qr-file">Leer desde una foto</label><input id="qr-file" type="file" accept="image/*" capture="environment" class="hide"><button class="secondary" id="manual-code" type="button">Introducir código</button></div></div>`;
  $('#cback').onclick=()=>control();$('#retry-camera').onclick=startScanner;$('#manual-code').onclick=manualQr;
  $('#qr-file').onchange=async e=>{const file=e.target.files[0];if(!file)return;stopScanner();$('#camera-error').innerHTML='<div class="spinner"></div>';try{await ensureScanner();const fileReader=new Html5Qrcode('qr-file-reader');const text=await fileReader.scanFile(file,true);lookupQr(text)}catch(x){$('#camera-error').innerHTML=`<div class="message bad">${esc(x.message.includes('componente')?x.message:'No se pudo leer el QR de la imagen. Acércate más, evita reflejos y vuelve a intentarlo.')}</div>`}};
  try{
    await ensureScanner();state.scanner=new Html5Qrcode('qr-reader');
    await state.scanner.start({facingMode:'environment'},{fps:12,qrbox:(w,h)=>{const size=Math.floor(Math.min(w,h)*.72);return {width:size,height:size}},aspectRatio:1.333},text=>{const scanner=state.scanner;state.scanner=null;if(scanner)scanner.stop().catch(()=>{});navigator.vibrate?.(120);lookupQr(text)},()=>{});
    $('#camera-error').innerHTML='<div class="message">Apunta al QR y mantenlo dentro del recuadro.</div>';
  }catch(e){state.scanner=null;$('#camera-error').innerHTML=`<div class="message bad">No se pudo iniciar la cámara en directo. Revisa el permiso del navegador o usa “Leer desde una foto”.</div>`}
}
function manualQr(){const value=uiPrompt('Pega la URL del QR o escribe su token:');if(value&&value.trim())lookupQr(value.trim())}
async function lookupQr(value){try{const r=await call('scanQr',{token:value});resultCard(r)}catch(e){err(e)}}
function plateSearch(){$('#control-body').innerHTML=`<div class="card wide"><div class="head"><h2>Buscar matrícula</h2><button class="secondary" id="cback">Volver</button></div><form id="search-form" class="actions"><input class="search" name="plate" placeholder="1234 ABC" required><button>Buscar</button></form></div>`;$('#cback').onclick=()=>control();$('#search-form').onsubmit=async e=>{e.preventDefault();try{resultCard(await call('searchPlate',{plate:new FormData(e.target).get('plate')}))}catch(x){err(x)}}}



// 1.2.12 - resultado de Control centrado en la decisión operativa

// 1.2.13.14 ESTABLE - sincronizado con la implementación efectiva del bundle.
// 1.2.13.6 - Control: incidencias abiertas, seguimiento diario y contexto habitual/temporal

function controlOpenIncidentsMarkup(r){
  const rows=r.openIncidents||[];if(!rows.length)return '';
  return `<section class="control-open-incidents"><h3>Incidencias abiertas (${rows.length})</h3>${rows.map(x=>`<div class="control-open-incident"><div><b>${esc(x.Tipo)}</b>${x.Situacion?`<span class="subtle"> · ${esc(x.Situacion)}</span>`:''}${Number(x.linkedCount||0)>1?`<span class="subtle"> · Evento vinculado (${esc(x.linkedCount)})</span>`:''}</div><div class="subtle">Abierta ${esc(shortDateTime(x.FechaHora))} · Intentos ${esc(x.Intentos||1)} · Prioridad ${esc(x.Prioridad||'Normal')}</div><div class="actions"><button type="button" class="secondary control-view-incident" data-id="${esc(x.ID_Incidencia)}">Ver incidencia</button>${x.canFollowup?`<button type="button" class="control-follow-incident" data-id="${esc(x.ID_Incidencia)}">Registrar seguimiento</button>`:`<span class="subtle">${x.createdToday?'Creada hoy: seguimiento disponible mañana':x.followedToday?'Seguimiento de hoy ya registrado':''}</span>`}</div></div>`).join('')}</section>`;
}

function controlFollowupPlanText(plan){
  const ops=plan?.operations||[],lines=[];
  ops.forEach(op=>{
    const detail=[op.Tipo,op.Situacion].filter(Boolean).join(' · '),plate=op.Matricula?` · ${op.Matricula}`:'';
    if(op.action==='FOLLOWUP')lines.push(`• Seguimiento · ${op.ID_Incidencia} · ${detail}${plate}`);
    else if(op.action==='CREATE')lines.push(`• Nueva incidencia · ${detail}${plate}`);
    else if(op.action==='SKIP_TODAY')lines.push(`• Sin cambios · ${op.ID_Incidencia} · ya registrada/seguida hoy`);
    else if(op.action==='SKIP_RESOLVED')lines.push(`• Sin cambios · ${op.ID_Incidencia} · incidencia vinculada resuelta`);
  });
  const s=plan?.summary||{};
  return `Se registrará el evento de la siguiente forma:\n\n${lines.join('\n')}\n\nSeguimientos: ${s.followups||0} · Nuevas incidencias: ${s.created||0}${(s.skippedToday||s.skippedResolved)?` · Sin cambios: ${(s.skippedToday||0)+(s.skippedResolved||0)}`:''}\n\n¿Continuar?`;
}

function controlFollowupForm(r,incident){
  const host=$('#control-body'),v=r.vehicle||{},linked=incident.linkedOpenIncidents||[],plate=incident.MatriculaObservada||r.query||r.currentPlate||v.MatriculaHabitual||'';
  const linkedInfo=linked.length>1?`<div class="message wide"><b>Evento vinculado · ${esc(linked.length)} incidencias abiertas</b><br><span class="subtle">Al registrar el seguimiento se reevaluará el evento completo. Si la matrícula observada corresponde a otro vehículo, las incidencias existentes recibirán seguimiento y las patas nuevas se crearán como incidencias nuevas.</span><ul>${linked.map(x=>`<li>${esc(x.ID_Incidencia)} · ${esc(x.Tipo)}${x.Situacion?` · ${esc(x.Situacion)}`:''}${x.MatriculaInfraccion?` · ${esc(x.MatriculaInfraccion)}`:''}</li>`).join('')}</ul></div>`:'';
  document.body.classList.add('incident-entry-mode');
  host.innerHTML=`<form class="card form incident-create-form" id="control-followup-form"><h2 class="wide">Registrar seguimiento</h2><div class="message wide"><b>${esc(incident.Tipo)}</b>${incident.Situacion?` · ${esc(incident.Situacion)}`:''}<br><span class="subtle">Incidencia ${esc(incident.ID_Incidencia)} · intento actual ${esc(incident.Intentos||1)}</span></div>${linkedInfo}<div class="field"><label>Matrícula observada</label><input name="MatriculaObservada" value="${esc(plate)}" required></div><div class="field wide"><label>Observación (opcional)</label><textarea name="Observacion" placeholder="Describe lo observado en este nuevo intento..."></textarea></div><div class="field wide"><label>Fotos / evidencias * <span class="muted">(máx. 5)</span></label><div class="actions"><label class="btn secondary" for="follow-camera">Sacar foto</label><label class="btn secondary" for="follow-photo">Elegir de galería</label></div><input id="follow-camera" type="file" accept="image/*" capture="environment" style="position:absolute;width:1px;height:1px;opacity:0" aria-label="Sacar foto"><input id="follow-photo" type="file" accept="image/*" multiple style="position:absolute;width:1px;height:1px;opacity:0" aria-label="Elegir de galería"><span class="subtle">Puedes sacar varias fotos seguidas. Se acumulan hasta 5 fotografías y puedes quitar cualquiera antes de registrar.</span><div id="follow-photo-status" class="subtle" role="status" aria-live="polite"></div><div id="follow-photo-preview" class="incident-photo-preview" style="display:flex;flex-wrap:wrap;gap:12px" aria-label="Fotos seleccionadas"></div></div><input type="hidden" name="Foto"><input type="hidden" name="FotosJson"><div class="wide actions"><button type="submit">REGISTRAR SEGUIMIENTO</button><button type="button" class="secondary" id="cancel-followup">Cancelar</button></div></form>`;
  $('#cancel-followup').onclick=()=>{document.body.classList.remove('incident-entry-mode');resultCard(r)};
  const followupPhotos=[];
  let followupPhotoUploading=false;
  const followupPhotoInputs=[$('#follow-camera'),$('#follow-photo')];
  const photoStatus=$('#follow-photo-status');
  const photoPreview=$('#follow-photo-preview');
  const submitButton=$('#control-followup-form button[type=submit]');
  const photoKey=file=>[file.name,file.size,file.lastModified].join(':');
  function refreshPhotos(){
    const urls=followupPhotos.map(photo=>photo.url);
    $('#control-followup-form [name=Foto]').value=urls[0]||'';
    $('#control-followup-form [name=FotosJson]').value=JSON.stringify(urls);
    photoPreview.innerHTML=followupPhotos.map((photo,index)=>`<div class="incident-photo-item" style="width:118px;max-width:100%;display:flex;flex-direction:column;gap:5px"><img src="${esc(photo.preview)}" alt="Foto ${index+1}" style="width:118px;height:96px;object-fit:cover;border-radius:6px"><button type="button" class="secondary compact followup-photo-remove" data-index="${index}" aria-label="Quitar foto ${index+1}">Quitar</button></div>`).join('');
    photoStatus.textContent=followupPhotoUploading?'Subiendo fotografías…':`${urls.length} de 5 fotografías listas para registrar.`;
    followupPhotoInputs.forEach(input=>{input.disabled=followupPhotoUploading||urls.length>=5});
  }
  photoPreview.addEventListener('click',event=>{
    const button=event.target.closest('.followup-photo-remove');
    if(!button||followupPhotoUploading)return;
    const index=Number(button.dataset.index);
    if(!Number.isInteger(index)||index<0||index>=followupPhotos.length)return;
    followupPhotos.splice(index,1);
    refreshPhotos();
  });
  async function addFollowupPhotos(event){
    const input=event.target;
    const selected=[...(input.files||[])];
    input.value=''; // Allow selecting/capturing the same filename again.
    if(!selected.length||followupPhotoUploading)return;
    const pending=selected.filter(file=>!followupPhotos.some(photo=>photo.key===photoKey(file)));
    if(!pending.length){toast('Las fotografías seleccionadas ya están añadidas.');return}
    if(followupPhotos.length+pending.length>5){toast('Puedes adjuntar un máximo de 5 fotografías.',true);return}
    if(pending.some(file=>file.size>12*1024*1024||!file.type.startsWith('image/'))){
      toast('Cada foto debe ser una imagen de 12 MB como máximo.',true);return;
    }
    followupPhotoUploading=true;
    busy(submitButton);
    refreshPhotos();
    try{
      for(const file of pending){
        const preview=await optimizedImageData(file);
        const result=await call('uploadPhoto',{dataUrl:preview});
        if(!result?.url)throw new Error('No se pudo guardar la fotografía.');
        followupPhotos.push({url:result.url,preview,key:photoKey(file)});
      }
    }catch(error){
      // Keep successful uploads already added if a later image fails.
      err(error);
    }finally{
      followupPhotoUploading=false;
      busy(submitButton,false);
      refreshPhotos();
    }
  }
  followupPhotoInputs.forEach(input=>input.onchange=addFollowupPhotos);
  refreshPhotos();
  $('#control-followup-form').onsubmit=async e=>{
    e.preventDefault();if(followupPhotoUploading){toast('Termina de subir las fotografías antes de registrar.',true);return}const b=e.submitter,data=Object.fromEntries(new FormData(e.target));try{data.Fotos=JSON.parse(data.FotosJson||'[]')}catch(_){data.Fotos=[]}if(!data.Fotos.length){toast('Debes adjuntar al menos una fotografía al seguimiento.',true);return}data.Foto=data.Fotos[0];
    const payload={anchorId:incident.ID_Incidencia,autoEvent:true,Observacion:data.Observacion,Foto:data.Foto,Fotos:data.Fotos,MatriculaObservada:data.MatriculaObservada,OrigenControl:incident.OrigenControl||r.source||'MATRICULA',EstadoOrigen:incident.EstadoOrigen||r.status||''};
    busy(b);try{
      const plan=await call('previewIncidentFollowup',payload);
      if(!plan.canSave){toast(plan.summary?.skippedToday?'Las incidencias vinculadas ya fueron registradas o seguidas hoy.':'No hay incidencias abiertas disponibles para seguimiento.',true);busy(b,false);return}
      if(!confirm(controlFollowupPlanText(plan))){busy(b,false);return}
      const out=await call('saveIncidentFollowup',payload),u=(out.updated||[]).length,c=(out.created||[]).length;
      toast(c?`Evento registrado: ${u} seguimiento${u===1?'':'s'} y ${c} incidencia${c===1?' nueva':'s nuevas'}.`:`Seguimiento registrado en ${u} incidencia${u===1?'':'s'} vinculada${u===1?'':'s'}.`);
      document.body.classList.remove('incident-entry-mode');
      if(r.source==='QR'&&r.vehicle?.QR_Token)lookupQr(r.vehicle.QR_Token);else if(data.MatriculaObservada)resultCard(await call('searchPlate',{plate:data.MatriculaObservada}));else control();
    }catch(x){toast(x.message,true);busy(b,false)}
  };
}

function resultCard(r){
  state.scanResult=r;const v=r.vehicle||{},h=r.housing||{},o=r.owner||{},good=r.status==='AUTORIZADO',query=r.query||'',temp=v.MatriculaTemporal&&v.Estado==='Activo'&&r.isTemporary,habitualNotCurrent=r.status==='MATRICULA HABITUAL NO VIGENTE'&&v.MatriculaTemporal,validPlate=temp?v.MatriculaTemporal:habitualNotCurrent?v.MatriculaTemporal:(r.currentPlate||query||v.MatriculaHabitual||''),title=good?'ACCESO AUTORIZADO':r.status;
  $('#control-body').innerHTML=`<article class="card result wide ${good?'':'bad'}"><h2 class="control-result-title">${esc(title)}</h2>${validPlate?`<div class="control-current-label">${habitualNotCurrent?'Matrícula válida actualmente':'Matrícula comprobada'}</div><div class="plate ${good||habitualNotCurrent?'control-valid-plate':''}">${esc(validPlate)}</div>`:''}${habitualNotCurrent?`<div class="message bad"><b>La matrícula habitual ${esc(v.MatriculaHabitual||query)} no está vigente para el acceso.</b><br>Temporal vigente: <b>${esc(v.MatriculaTemporal)}</b>${v.TemporalHasta?` hasta ${esc(dateEs(v.TemporalHasta))}`:''}.</div>`:''}${v.ID_Vehiculo?`<div class="details control-secondary-info"><div><small>Vivienda</small>${esc(housingShort(h))}</div><div><small>Slot</small>${esc(v.Tipo==='Moto'?'No aplica':v.Slot||'Sin slot')}</div><div><small>Tipo</small>${esc(v.Tipo==='Moto'?'Moto':'Vehículo')}</div><div><small>Estado</small>${esc(v.Estado||'—')}</div>${v.MatriculaHabitual?`<div><small>Matrícula habitual</small>${esc(v.MatriculaHabitual)}</div>`:''}${v.MatriculaTemporal?`<div><small>Matrícula temporal</small>${esc(v.MatriculaTemporal)}${v.TemporalHasta?`<span class="subtle ${temp||habitualNotCurrent?'temp-active':''}">Vigente hasta ${esc(dateEs(v.TemporalHasta))}</span>`:''}</div>`:''}${v.Marca||v.Modelo?`<div><small>Marca / modelo</small>${esc([v.Marca,v.Modelo].filter(Boolean).join(' '))}</div>`:''}<div><small>Propietario</small>${esc(o.Nombre||h.Responsable||'—')}</div>${v.Tipo==='Moto'?'':`<div><small>QR</small>${esc(v.QR_Estado||'—')}</div>`}${r.longStay?`<div><small>Permanencia autorizada</small>${esc(dateEs(r.longStay.FechaInicio))} → ${esc(dateEs(r.longStay.FechaFin))}</div>`:''}</div>`:''}${controlOpenIncidentsMarkup(r)}<div class="actions" style="justify-content:center;margin-top:1rem"><button id="incident-result">Registrar nueva incidencia</button></div><div class="control-result-quick-actions"><a class="btn secondary" id="scan-again" href="${esc(controlScannerUrl())}" target="_top">${esc(t('scanner.title'))}</a><button type="button" class="secondary" id="plate-again">${esc(t('scanner.searchPlate'))}</button></div></article>`;
  $('#plate-again').onclick=plateSearch;$('#incident-result').onclick=()=>incidentForm(Object.assign({},r,{query:query||validPlate}));
  document.querySelectorAll('.control-view-incident').forEach(b=>b.onclick=()=>incidents(b.dataset.id));
  document.querySelectorAll('.control-follow-incident').forEach(b=>b.onclick=()=>{const i=(r.openIncidents||[]).find(x=>x.ID_Incidencia===b.dataset.id);if(i)controlFollowupForm(r,i)});
}
function requestDossierPlate(row){return String(row?.MatriculaHabitual||row?.MatriculaOrigen||'SIN MATRÍCULA').trim()||'SIN MATRÍCULA'}
function requestDossierKey(row){row=row||{};if(row.ID_Vehiculo)return `vehicle:${row.ID_Vehiculo}`;const rawPlate=requestDossierPlate(row),plate=rawPlate==='SIN MATRÍCULA'?'':normalizePlateClient(rawPlate);if(plate)return `plate:${plate}`;if(row.ID_Vivienda)return `housing:${row.ID_Vivienda}`;return `request:${row.ID_Solicitud||'unknown'}`}
function requestActivityTs(row){const raw=row?.FechaResolucion||row?.FechaHora||'';const t=new Date(raw).getTime();return Number.isFinite(t)?t:0}
function requestIsOpenClient(row){return ['Abierta','Pendiente'].includes(String(row?.Estado||''))}
function requestDisplayState(row){return requestIsOpenClient(row)?'Abierta':String(row?.Estado||'')}
function requestMatchesState(row,state){return !state||(state==='Abierta'?requestIsOpenClient(row):String(row?.Estado||'')===state)}

// Vista contextual de Solicitudes. Sin cambios en las acciones ni en los datos almacenados.
function parkingRequestStructuredDetails(row,part='all'){
  const r=row||{},renewal=r.Tipo==='RENOVACION_QR',activation=r.Tipo==='REACTIVACION_VEHICULO',stay=r.Tipo==='PERMANENCIA_PROLONGADA';
  const moto=r.TipoVehiculo==='Moto'||r.TipoVehiculoOrigen==='Moto';
  const field=(name,value,{applicable=true}={})=>{
    const hasValue=value!==null&&value!==undefined&&String(value).trim()!=='';
    const shown=!applicable?'No aplica':hasValue?String(value):'No informado';
    return `<div><small>${esc(name)}</small><b${name==='Expediente'&&r.ID_Solicitud?` title="${esc(r.ID_Solicitud)}"`:''}>${esc(shown)}</b></div>`;
  };
  const group=(heading,fields)=>`<section class="request-case-section parking-case-section">
    <h4>${esc(heading)}</h4><div class="details incident-primary-grid">${fields.join('')}</div></section>`;
  const dwelling=[r.Bloque,r.Planta,r.Apartamento].filter(x=>x!==null&&x!==undefined&&String(x).trim()).join(' · ');
  const base=`<details class="parking-case-section parking-case-extra"><summary>Identificación de la solicitud</summary>
    <div class="details incident-primary-grid">${[
      field('Solicitante',r.NombreSolicitante||r.Usuario),
      field('Vivienda',dwelling||null),
      field('Matrícula',requestDossierPlate(r)==='SIN MATRÍCULA'?null:requestDossierPlate(r)),
      field('Fecha de solicitud',r.FechaHora?shortDateTime(r.FechaHora):null)
    ].join('')}</div></details>`;
  const vehicle=group('Estado actual del vehículo',[
    field('Tipo de vehículo',moto?'Moto':r.TipoVehiculo||r.TipoVehiculoOrigen),
    field('Estado actual',r.EstadoVehiculo),
    ...(!moto&&renewal?[field('QR actual',r.EstadoQR)]:[]),
    ...(!moto&&(activation||renewal)&&r.SlotActual?[field('Slot actual',r.SlotActual)]:[])
  ])+`<details class="parking-case-section parking-case-extra"><summary>Datos originales al solicitar</summary>
    <div class="details incident-primary-grid">${[
      field('Estado al solicitar',r.EstadoVehiculoOrigen),
      ...(!moto&&renewal?[field('QR al solicitar',r.QREstadoOrigen)]:[]),
      ...(!moto&&activation?[field('Slot al solicitar',r.SlotOrigen)]:[])
    ].join('')}</div></details>`;
  const period=stay?group('Periodo de permanencia solicitado',[
    field('Inicio',r.FechaInicio?dateEs(r.FechaInicio):null),field('Fin previsto',r.FechaFin?dateEs(r.FechaFin):null)
  ]):'';
  const noVehicleData=!r.EstadoVehiculoOrigen&&!r.EstadoVehiculo;
  const note=noVehicleData?'<p class="muted" style="margin:.4rem 0">Los estados no están informados en este expediente. No se interpretan como estados inactivos.</p>':'';
  const reason=group('Motivo y observaciones',[
    field('Motivo declarado',r.Motivo),
    ...(r.Observaciones?[field('Observaciones',r.Observaciones)]:[])
  ]);
  const resolution=!requestIsOpenClient(r)?group('Resolución y trazabilidad',[
    field('Decisión',requestDisplayState(r)),field('Fecha de resolución',r.FechaResolucion?shortDateTime(r.FechaResolucion):null),
    field('Resuelta por',r.NombreResolucion||r.UsuarioResolucion),
    field('Observaciones de resolución',r.ObservacionesResolucion)
  ]):'';
  if(part==='main')return base+reason+period;
  if(part==='side')return vehicle+note+resolution;
  return base+vehicle+note+period+reason+resolution;
}
function parkingRequestRelatedContext(row,requestsRows,ownerId){
  const owner=ownerId||row.ID_PropietarioAlHecho||'';
  const related=(requestsRows||[]).filter(r=>r.ID_Solicitud!==row.ID_Solicitud&&(
    (owner&&r.ID_PropietarioAlHecho===owner)||(row.ID_Vivienda&&r.ID_Vivienda===row.ID_Vivienda)
  )).sort((a,b)=>(Date.parse(b.FechaResolucion||b.FechaHora||0)||0)-(Date.parse(a.FechaResolucion||a.FechaHora||0)||0));
  const sameHome=related.filter(r=>r.ID_Vivienda===row.ID_Vivienda).length;
  const otherHomes=owner?related.filter(r=>r.ID_Vivienda!==row.ID_Vivienda&&r.ID_PropietarioAlHecho===owner).length:0;
  const items=related.slice(0,8).map(r=>`<li>${esc(shortDateTime(r.FechaHora))} · ${esc(requestTypeLabel(r.Tipo))} · ${esc(requestDisplayState(r))}${r.ID_Vivienda!==row.ID_Vivienda?' · otra vivienda':''}</li>`).join('');
  return `<section class="card request-case-section" style="margin:1rem 0"><h3>Historial de solicitudes relacionadas</h3>
    <p class="muted">${sameHome} de esta vivienda${owner?` · ${otherHomes} de otras viviendas del propietario`:''}. Las solicitudes no restan puntos al índice.</p>
    <details><summary>Consultar historial de solicitudes (${related.length})</summary>${items?`<ul>${items}</ul>`:'<p class="muted">Sin otras solicitudes relacionadas.</p>'}${related.length>8?'<p class="muted">Mostrando las 8 más recientes.</p>':''}</details>
  </section>`;
}

// Resolución guiada: presentación solamente. No cambia ni estado ni contrato de RPC.
function parkingRequestResolutionDialog(row, decision, effect){
  return new Promise(resolve=>{
    const dialog=document.createElement('dialog');
    dialog.className='parking-request-resolution-dialog';
    dialog.setAttribute('aria-label','Confirmar resolución de solicitud');
    dialog.style.cssText='border:1px solid var(--border,#ccd5dd);border-radius:16px;padding:0;max-width:min(560px,calc(100vw - 32px));width:100%;box-shadow:0 22px 70px #0005;';
    const plate=requestDossierPlate(row);
    const heading=decision==='Aprobada'?'Aprobar solicitud':'Rechazar solicitud';
    const names=decision==='Aprobada'?'Confirmar aprobación':'Confirmar rechazo';
    const warning=decision==='Aprobada'?effect:'Se rechazará la solicitud sin modificar el vehículo.';
    dialog.innerHTML=`<form method="dialog" style="padding:1.25rem;display:grid;gap:1rem;">
      <div><div class="eyebrow">RESOLUCIÓN DE SOLICITUD</div><h3 style="margin:.25rem 0">${esc(heading)}</h3><div class="muted">${esc(requestTypeLabel(row.Tipo))} · ${esc(plate)}</div></div>
      <div class="details incident-primary-grid"><div><small>Vivienda</small><b>${esc(`Bloque ${row.Bloque||'—'}, ${row.Planta||''} ${row.Apartamento||''}`)}</b></div><div><small>Solicitante</small><b>${esc(row.NombreSolicitante||row.Usuario||'No informado')}</b></div><div><small>Estado actual</small><b>${esc(requestDisplayState(row))}</b></div><div><small>Fecha de solicitud</small><b>${esc(shortDateTime(row.FechaHora))}</b></div></div>
      ${row.Motivo?`<div><small>Motivo declarado</small><p style="margin:.25rem 0">${esc(row.Motivo)}</p></div>`:''}
      <div class="message"><b>Efecto de la decisión</b><p style="margin:.35rem 0 0">${esc(warning)}</p></div>
      <div class="field"><label for="request-resolution-notes">Observaciones de resolución (opcionales)</label><textarea id="request-resolution-notes" rows="3" placeholder="Justificación, comprobaciones o información para el historial..."></textarea></div>
      <div class="muted" style="font-size:.85em">El responsable y la fecha de resolución se registran automáticamente. Esta acción conserva el flujo y los efectos actuales.</div>
      <div class="actions" style="display:flex;gap:.6rem;justify-content:flex-end;flex-wrap:wrap"><button type="button" class="secondary" data-request-cancel>Cancelar</button><button type="submit" value="confirm">${esc(names)}</button></div>
    </form>`;
    let settled=false;
    const finish=answer=>{if(settled)return;settled=true;dialog.close();dialog.remove();resolve(answer)};
    dialog.querySelector('[data-request-cancel]').onclick=()=>finish(null);
    dialog.addEventListener('cancel',e=>{e.preventDefault();finish(null)});
    dialog.querySelector('form').addEventListener('submit',e=>{e.preventDefault();finish(dialog.querySelector('#request-resolution-notes').value.trim())});
    document.body.appendChild(dialog);
    if(typeof dialog.showModal==='function')dialog.showModal();else {dialog.setAttribute('open','');dialog.style.position='fixed';dialog.style.top='12vh';dialog.style.left='50%';dialog.style.transform='translateX(-50%)';dialog.style.zIndex='9999'}
    dialog.querySelector('#request-resolution-notes').focus();
  });
}

async function requests(openId=''){
  try{
    const focusId=openId||state.cache.requestFocus||'';delete state.cache.requestFocus;
    const navPreset=state.cache.requestPreset||null;delete state.cache.requestPreset;
    const forcedView=state.cache.requestViewMode||'';delete state.cache.requestViewMode;
    const dossierFocus=state.cache.requestDossierFocus||'';delete state.cache.requestDossierFocus;
    const [rows,incidentResponse]=await Promise.all([call('listRequests'),call('listIncidentsPayload')]);const incidentRows=Array.isArray(incidentResponse)?incidentResponse:(incidentResponse?.rows||[]);if(incidentResponse?.complianceRules)parkingComplianceSetRules(incidentResponse.complianceRules);const ui=viewUiState('requests');let page=navPreset?.resetFilters?1:(ui.page||1),sortKey=ui.sortKey||'FechaHora',sortDir=ui.sortDir||'desc',viewMode=navPreset?.resetFilters?'list':((forcedView==='dossiers'||dossierFocus)?'dossiers':(forcedView==='list'?'list':(ui.viewMode==='list'?'list':'dossiers')));
    let groupByHousing=ui.groupMode?ui.groupMode==='housing':ui.groupByHousing!==false,groupByOwner=ui.groupMode==='owner';
    const requestOwnerLabel=r=>r.NombrePropietarioAlHecho||'Propietario sin atribución verificada';
    const dossierKeyFor=r=>groupByOwner?(r.ID_PropietarioAlHecho?`owner:${r.ID_PropietarioAlHecho}`:`request:${r.ID_Solicitud}`):groupByHousing?`housing:${r.ID_Vivienda||'unassigned'}`:requestDossierKey(r);
    const rowsForDossier=key=>rows.filter(r=>dossierKeyFor(r)===key).sort((a,b)=>requestActivityTs(b)-requestActivityTs(a));
    $('#main').innerHTML=`<div class="head requests-head"><div><h1>Solicitudes</h1><div class="muted">Bandeja de gestión agrupada por vivienda o vehículo/matrícula. Expedientes y lista comparten los mismos filtros.</div></div>${exportButtonsHtml('requests-export')}</div><div id="request-detail"></div><div id="request-dossier"></div><div class="request-overview" id="request-overview"><div class="card request-stat-card"><span>Solicitudes abiertas</span><b id="req-stat-open">0</b><small>Solicitudes por resolver</small></div><div class="card request-stat-card"><span>Expedientes abiertos</span><b id="req-stat-dossiers">0</b><small>Vehículos o matrículas con solicitudes abiertas</small></div><div class="card request-stat-card"><span>Viviendas afectadas</span><b id="req-stat-housing">0</b><small>Con solicitudes abiertas</small></div><div class="card request-stat-card"><span>Solicitudes resueltas</span><b id="req-stat-resolved">0</b><small>Aprobadas o rechazadas</small></div></div><div class="mobile-filter-toggle-wrap">
      <button type="button" class="secondary mobile-filter-toggle" id="request-filter-toggle">
        Filtros
      </button>
    </div><div class="request-viewbar incident-viewbar"><div class="request-view-tabs incident-view-tabs"><button type="button" class="secondary" id="request-view-dossiers">Por matrícula</button><button type="button" class="secondary" id="request-view-housing">Por vivienda</button><button type="button" class="secondary" id="request-view-owner">Por propietario</button><button type="button" class="secondary" id="request-view-list">Lista de solicitudes</button></div><span class="count" id="req-count"></span></div><div class="filterbar admin-record-filterbar admin-request-filters"><div class="field filter-search"><label>Buscar</label><input id="req-search" class="search" placeholder="Matrícula, vivienda, solicitante o tipo..."></div>${periodFilterFields('req')}<div class="field"><label>Estado</label><select id="req-state"><option value="Abierta" selected>Abiertas</option><option value="">Todas</option><option>Aprobada</option><option>Rechazada</option></select></div><div class="field"><label>Tipo</label><select id="req-type"><option value="">Todos</option><option value="REACTIVACION_VEHICULO">Activación</option><option value="RENOVACION_QR">Renovación QR</option><option value="PERMANENCIA_PROLONGADA">Permanencia prolongada</option></select></div></div><div id="request-dossier-list" class="request-dossier-list"></div><div id="request-flat-list" class="tablebox compact-table admin-record-tablebox hide"><table class="table responsive-data-table admin-record-table admin-request-table"><thead><tr><th class="sortable-th" data-sort="FechaHora">Fecha</th><th class="sortable-th" data-sort="MatriculaHabitual">Matrícula</th><th class="sortable-th" data-sort="Vivienda">Vivienda</th><th class="sortable-th" data-sort="NombreSolicitante">Solicitante</th><th class="sortable-th" data-sort="Tipo">Tipo</th><th class="sortable-th" data-sort="Estado">Estado</th><th>Acciones</th></tr></thead><tbody id="req-body"></tbody></table><div id="req-empty" class="empty hide">No hay solicitudes.</div></div><div id="req-pager"></div>`
    bindPeriodVisibility('req');
    const homeOwners=new Map((state.cache.formOptions?.housing||[]).map(x=>[x.ID_Vivienda,x.ResponsableUserId||'']));
    const requestOwnerId=r=>r.ID_PropietarioAlHecho||homeOwners.get(r.ID_Vivienda)||'';

    const filtered=()=>{const q=$('#req-search').value.trim().toLowerCase(),st=$('#req-state').value,tp=$('#req-type').value,period=$('#req-period').value,from=$('#req-from').value,to=$('#req-to').value,housingId=navPreset?.housingId||'';saveViewUiState('requests',{q,st,tp,period,from,to,page,sortKey,sortDir,viewMode,groupByHousing,groupMode:groupByOwner?'owner':groupByHousing?'housing':'plate',v:'1.2.13.14-FIX11.25'});const val=(r,k)=>k==='Vivienda'?`Bloque ${r.Bloque}, ${r.Planta} ${r.Apartamento}`:k==='MatriculaHabitual'?requestDossierPlate(r):k==='NombreSolicitante'?(r.NombreSolicitante||r.Usuario||''):k==='Tipo'?requestTypeLabel(r.Tipo):k==='Estado'?requestDisplayState(r):r[k]||'';return rows.filter(r=>(!housingId||r.ID_Vivienda===housingId)&&requestMatchesState(r,st)&&(!tp||r.Tipo===tp)&&periodMatches(r.FechaHora,period,from,to)&&[...Object.values(r),requestDossierPlate(r),`Bloque ${r.Bloque||''}, ${r.Planta||''} ${r.Apartamento||''}`,requestTypeLabel(r.Tipo)].join(' ').toLowerCase().includes(q)).sort((a,b)=>{const c=String(val(a,sortKey)).localeCompare(String(val(b,sortKey)),'es',{numeric:true,sensitivity:'base'});return sortDir==='asc'?c:-c})};

    const detail=r=>{
      const host=$('#request-detail'),isMoto=r.TipoVehiculo==='Moto',reactivation=r.Tipo==='REACTIVACION_VEHICULO',renewal=r.Tipo==='RENOVACION_QR',longstay=r.Tipo==='PERMANENCIA_PROLONGADA',canApproveReactivation=true;
      const approvalLabel=reactivation?'APROBAR ACTIVACIÓN':renewal?'APROBAR Y RENOVAR QR':longstay?'APROBAR PERMANENCIA':'APROBAR';
      host.innerHTML=`<section class="card detail-panel incident-detail-v2 parking-official-case parking-case-v4">
        <style>
/* parking-real-ux-v4: styles scoped to the administrative case, not the whole application */
.parking-case-v4{--case-green:#155e4c;--case-ink:#19352e;--case-line:#e1e9e5;--case-muted:#61756f;padding:0!important;overflow:hidden;background:#fbfcfb!important}
.parking-case-v4 .parking-case-hero{background:linear-gradient(115deg,#145846,#237c62);padding:23px 25px 21px;color:#fff;display:flex;justify-content:space-between;gap:16px;align-items:flex-start}
.parking-case-v4 .parking-case-hero small,.parking-case-v4 .parking-case-hero .eyebrow{color:#cceadf!important;font-size:10px;letter-spacing:.095em;font-weight:750}
.parking-case-v4 .parking-case-hero h3{color:#fff!important;font-size:21px!important;line-height:1.25;margin:8px 0 10px!important}
.parking-case-v4 .parking-case-hero .status{display:inline-block;background:#effbf4;color:#1c644d;border-radius:6px;padding:4px 9px;font-size:12px}
.parking-case-v4 .parking-case-hero .incident-priority{background:#fff2d1;color:#684800;padding:4px 9px;border-radius:6px}
.parking-case-v4 .parking-case-hero .incident-header-status{display:flex;flex-wrap:wrap;align-items:center;gap:9px;color:#e1f6ed;font-size:12px}
.parking-case-v4 .parking-case-hero .actions,.parking-case-v4 .parking-case-hero .parking-case-hero-actions{display:flex;gap:7px;flex-wrap:wrap;justify-content:flex-end;align-items:center}
.parking-case-v4 .parking-case-hero button{background:#e7f5ef!important;border-color:transparent!important;color:#145846!important;white-space:nowrap}
.parking-case-v4 .parking-case-hero button:not(.secondary){background:#fff!important;color:#114c3a!important}
.parking-case-v4 .parking-case-hero .parking-case-hero-title{min-width:0}
.parking-case-v4 .parking-case-hero .parking-case-hero-code{font-size:11px;color:#ddf4e9;margin-top:7px;overflow-wrap:anywhere}
.parking-case-v4 .parking-case-inner{padding:23px;display:grid;gap:16px}
.parking-case-v4 .parking-case-overview{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.parking-case-v4 .parking-case-overview>div{background:#edf6f1;border:1px solid #d7e9e0;border-radius:10px;padding:11px 13px;min-width:0}
.parking-case-v4 .parking-case-overview small{display:block;color:#628175;font-size:10px;margin-bottom:4px}
.parking-case-v4 .parking-case-overview b{color:#123d2f;font-size:13px;overflow-wrap:anywhere}
.parking-case-v4 .parking-case-columns{display:grid;grid-template-columns:minmax(0,1.26fr) minmax(0,.94fr);gap:16px;align-items:start}
.parking-case-v4 .parking-case-column{min-width:0;display:grid;gap:15px;align-content:start}
.parking-case-v4 .parking-case-section{border:1px solid var(--case-line);background:white;border-radius:12px;padding:16px;min-width:0;margin:0!important}
.parking-case-v4 .parking-case-section>h4,.parking-case-v4 .parking-case-section .incident-section-title h4{color:var(--case-ink);font-weight:750;font-size:13px;margin:0 0 12px!important}
.parking-case-v4 .parking-case-section .incident-section-title{margin:0 0 10px}
.parking-case-v4 .parking-case-section .details,.parking-case-v4 .parking-case-section .incident-primary-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
.parking-case-v4 .parking-case-section .details>div,.parking-case-v4 .parking-case-section .incident-primary-grid>div{background:#f6f9f7;border:1px solid #eef2ef;border-radius:8px;padding:10px 11px;min-width:0}
.parking-case-v4 .parking-case-section small{display:block;font-size:10px;color:var(--case-muted);margin-bottom:5px}
.parking-case-v4 .parking-case-section b{display:block;font-size:12px;line-height:1.4;overflow-wrap:anywhere}
.parking-case-v4 .parking-case-section .incident-narrative{padding:12px;background:#f7faf8;border-radius:8px;margin:0 0 12px;line-height:1.5}
.parking-case-v4 .parking-case-section .incident-technical{margin:0;border:0;background:transparent}
.parking-case-v4 .parking-case-section .incident-technical-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.parking-case-v4 .parking-case-score{min-width:0}.parking-case-v4 .parking-case-score>.card{margin:0!important}
.parking-case-v4 .parking-case-score #incident-compliance-panel,.parking-case-v4 .parking-case-score #incident-compliance-detail-panel{margin:0!important}
.parking-case-v4 .parking-case-score .card,.parking-case-v4 .parking-case-history .card{box-shadow:none;border:1px solid var(--case-line);border-radius:12px;margin:0!important}
.parking-case-v4 .parking-case-history .request-case-section{margin:0!important}
.parking-case-v4 .parking-case-followups .incident-timeline,.parking-case-v4 .parking-case-resolution .incident-resolution{margin:0}
.parking-case-v4 .parking-case-decision{border:1px solid #b9dace;background:#f0faf5;border-radius:12px;padding:15px}
.parking-case-v4 .parking-case-decision .actions{margin-top:12px}
.parking-case-v4 .parking-case-audit{font-size:12px}
@media(max-width:840px){.parking-case-v4 .parking-case-columns{grid-template-columns:1fr}.parking-case-v4 .parking-case-hero{flex-direction:column}.parking-case-v4 .parking-case-hero .actions,.parking-case-v4 .parking-case-hero .parking-case-hero-actions{justify-content:flex-start}}
@media(max-width:560px){.parking-case-v4 .parking-case-inner{padding:12px}.parking-case-v4 .parking-case-hero{padding:16px}.parking-case-v4 .parking-case-hero h3{font-size:18px!important}.parking-case-v4 .parking-case-overview{grid-template-columns:1fr}.parking-case-v4 .parking-case-section .details,.parking-case-v4 .parking-case-section .incident-primary-grid,.parking-case-v4 .parking-case-section .incident-technical-grid{grid-template-columns:1fr}}
/* v6 - information density */
.parking-case-v4 .parking-case-compact{gap:12px}
.parking-case-v4 .parking-case-extra{padding:11px 14px!important}
.parking-case-v4 .parking-case-extra>summary{cursor:pointer;font-size:12px;font-weight:700;color:#27594b}
.parking-case-v4 .parking-case-extra[open]>summary{margin-bottom:12px}
.parking-case-v4 .parking-case-overview{gap:8px}
</style>
        <header class="parking-case-hero">
          <div class="parking-case-hero-title"><small>${esc(appDisplayName()||'Parking Comunidad')} · EXPEDIENTE DE SOLICITUD</small>
            <h3>${esc(requestTypeLabel(r.Tipo))} · ${esc(requestDossierPlate(r))}</h3>
            <span class="status ${requestIsOpenClient(r)?'bad':''}">${esc(requestDisplayState(r))}</span>
            <div class="parking-case-hero-code" title="${esc(r.ID_Solicitud||'')}">${esc(r.ID_Solicitud?'SOL-'+String(r.ID_Solicitud).slice(-8).toUpperCase():'')}</div>
          </div><div class="parking-case-hero-actions"><button class="secondary" id="req-detail-close">Cerrar</button></div>
        </header>
        <div class="parking-case-inner parking-case-compact">
          <div class="parking-case-overview">
            <div><small>Vivienda</small><b>${esc([r.Bloque,r.Planta,r.Apartamento].filter(Boolean).join(' · ')||'No informado')}</b></div>
            <div><small>Solicitante</small><b>${esc(r.NombreSolicitante||r.Usuario||'No informado')}</b></div>
            <div><small>Fecha de solicitud</small><b>${esc(shortDateTime(r.FechaHora))}</b></div>
          </div>
          <div class="parking-case-columns">
            <div class="parking-case-column parking-case-main">${parkingRequestStructuredDetails(r,'main')}</div>
            <aside class="parking-case-column parking-case-side">
              ${parkingRequestStructuredDetails(r,'side')}
              <div class="parking-case-score">${parkingCompliancePanel(r,incidentRows,{ownerId:requestOwnerId(r)})}</div>
              <div class="parking-case-history">${parkingRequestRelatedContext(r,rows,requestOwnerId(r))}</div>
            </aside>
          </div>
          ${requestIsOpenClient(r)?`<div class="parking-case-decision"><div class="message">${reactivation?(isMoto?'La moto quedará activa y seguirá controlándose por matrícula.':'El vehículo quedará Desasignado, registrado sin slot. Después el propietario podrá asignar uno desde Mis vehículos.'):renewal?'Al aprobar, el QR anterior quedará invalidado y se generará uno nuevo.':longstay?'Al aprobar, Control verá este vehículo como permanencia autorizada durante las fechas solicitadas.':'Se aprobará la solicitud.'}</div><div class="actions"><button id="req-detail-approve" ${!canApproveReactivation?'disabled':''}>${approvalLabel}</button><button class="secondary" id="req-detail-reject">RECHAZAR SOLICITUD</button></div></div>`:''}
        </div>
      </section>`;
      $('#req-detail-close').onclick=()=>host.innerHTML='';
      const refreshAfterResolution=()=>{if(viewMode==='dossiers'){state.cache.requestViewMode='dossiers';state.cache.requestDossierFocus=dossierKeyFor(r)}requests(r.ID_Solicitud)};
      if(requestIsOpenClient(r)){
        const approve=$('#req-detail-approve'),reject=$('#req-detail-reject');
        if(approve)approve.onclick=async()=>{
          const plate=requestDossierPlate(r);
          const effect=reactivation?(isMoto?'La moto quedará Activa y seguirá controlándose por matrícula.':'El vehículo quedará Desasignado. Al asignarle un slot pasará a Activo y se generará un QR nuevo.'):renewal?'El QR anterior quedará invalidado y se generará uno nuevo.':longstay?`Se autorizará la permanencia del ${dateEs(r.FechaInicio)} al ${dateEs(r.FechaFin)}.`:'Se aprobará la solicitud.';
          const obs=await parkingRequestResolutionDialog(r,'Aprobada',effect);
          if(obs===null)return;
          const slot='';busy(approve);if(reject)busy(reject);
          try{
            await call('resolveRequest',{id:r.ID_Solicitud,decision:'Aprobada',slot,observaciones:obs});
            invalidateClientParkingData();
            toast(reactivation?'Activación aprobada.':renewal?'QR renovado y solicitud aprobada.':'Permanencia autorizada.');
            refreshAfterResolution();
          }catch(e){err(e);busy(approve,false);if(reject)busy(reject,false)}
        };
        if(reject)reject.onclick=async()=>{
          const obs=await parkingRequestResolutionDialog(r,'Rechazada','Se rechazará la solicitud sin modificar el vehículo.');
          if(obs===null)return;
          busy(reject);if(approve)busy(approve);
          try{
            await call('resolveRequest',{id:r.ID_Solicitud,decision:'Rechazada',observaciones:obs});
            invalidateClientParkingData();toast('Solicitud rechazada.');refreshAfterResolution();
          }catch(e){err(e);busy(reject,false);if(approve)busy(approve,false)}
        };
      }
      host.scrollIntoView({behavior:'smooth',block:'start'});
    };

    const showDossier=key=>{
      const all=rowsForDossier(key);if(!all.length)return;const pending=all.filter(requestIsOpenClient),history=all.filter(r=>!requestIsOpenClient(r)),latest=all[0],plate=requestDossierPlate(latest),house=`Bloque ${latest.Bloque||'—'}, ${latest.Planta||''} ${latest.Apartamento||''}`.replace(/\s+/g,' ').trim(),approved=history.filter(r=>r.Estado==='Aprobada').length,rejected=history.filter(r=>r.Estado==='Rechazada').length,isMoto=(latest.TipoVehiculo||latest.TipoVehiculoOrigen)==='Moto';
      const rowHtml=(r,open)=>`<div class="request-dossier-item ${open?'is-open':'is-history'}"><div class="request-dossier-item-main"><div class="request-dossier-item-title"><b>${esc(requestTypeLabel(r.Tipo))}</b><span class="status ${open?'bad':''}">${esc(requestDisplayState(r))}</span></div><div class="request-dossier-item-meta"><span>Solicitada ${esc(shortDateTime(r.FechaHora))}</span><span>${esc(r.NombreSolicitante||r.Usuario||'—')}</span>${r.FechaInicio?`<span>${esc(dateEs(r.FechaInicio))} → ${esc(dateEs(r.FechaFin))}</span>`:''}</div>${r.Motivo?`<div class="request-dossier-description">${esc(r.Motivo)}</div>`:''}${!open&&r.FechaResolucion?`<div class="subtle">Resuelta ${esc(shortDateTime(r.FechaResolucion))}${r.NombreResolucion||r.UsuarioResolucion?` por ${esc(r.NombreResolucion||r.UsuarioResolucion)}`:''}</div>`:''}</div><button type="button" class="secondary req-dossier-view" data-id="${esc(r.ID_Solicitud)}">${open?'Gestionar':'Ver detalle'}</button></div>`;
      $('#request-dossier').innerHTML=`<section class="card request-dossier-detail"><div class="head"><div><div class="eyebrow">EXPEDIENTE DE SOLICITUDES</div><h2>${esc(groupByOwner?requestOwnerLabel(latest):groupByHousing?house:plate)}</h2><div class="muted">${esc(house)}</div></div><div class="actions">${latest.ID_Vehiculo?'<button class="secondary" id="req-dossier-vehicle">Ver ficha del vehículo</button>':''}<button class="secondary" id="req-dossier-close">Cerrar expediente</button></div></div><div class="request-dossier-current"><div><small>Estado actual</small><b>${esc(latest.EstadoVehiculo||'—')}</b></div><div><small>QR actual</small><b>${esc(isMoto?'No aplica':latest.EstadoQR||'—')}</b></div><div><small>Slot actual</small><b>${esc(isMoto?'No aplica':latest.SlotActual||'—')}</b></div><div><small>Última actividad</small><b>${esc(shortDateTime(latest.FechaResolucion||latest.FechaHora))}</b></div></div><div class="request-dossier-metrics"><div><b>${pending.length}</b><span>Abiertas</span></div><div><b>${history.length}</b><span>Históricas</span></div><div><b>${approved}</b><span>Aprobadas</span></div><div><b>${rejected}</b><span>Rechazadas</span></div></div><div class="request-dossier-section"><div class="request-dossier-section-head"><h3>Solicitudes abiertas</h3><span>${pending.length}</span></div>${pending.length?pending.map(r=>rowHtml(r,true)).join(''):'<div class="empty compact">No hay solicitudes abiertas para este vehículo.</div>'}</div><div class="request-dossier-section"><div class="request-dossier-section-head"><h3>Histórico</h3><span>${history.length}</span></div>${history.length?history.map(r=>rowHtml(r,false)).join(''):'<div class="empty compact">Todavía no hay solicitudes resueltas.</div>'}</div></section>`;
      $('#req-dossier-close').onclick=()=>$('#request-dossier').innerHTML='';
      if($('#req-dossier-vehicle'))$('#req-dossier-vehicle').onclick=()=>vehicleDetailView(latest.ID_Vehiculo,()=>{state.cache.requestViewMode='dossiers';state.cache.requestDossierFocus=key;go('requests')});
      document.querySelectorAll('.req-dossier-view').forEach(b=>b.onclick=()=>detail(rows.find(r=>r.ID_Solicitud===b.dataset.id)));
      $('#request-dossier').scrollIntoView({behavior:'smooth',block:'start'});
    };

    const renderOverview=()=>{const openRows=rows.filter(requestIsOpenClient),openKeys=new Set(openRows.map(dossierKeyFor)),openHousing=new Set(openRows.map(r=>r.ID_Vivienda).filter(Boolean)),resolved=rows.filter(r=>!requestIsOpenClient(r));$('#req-stat-open').textContent=openRows.length;$('#req-stat-dossiers').textContent=openKeys.size;$('#req-stat-housing').textContent=openHousing.size;$('#req-stat-resolved').textContent=resolved.length};

    const renderList=()=>{const list=filtered();state.cache.requestsFiltered=list;const pages=Math.max(1,Math.ceil(list.length/PAGE_SIZE));page=Math.min(page,pages);const slice=list.slice((page-1)*PAGE_SIZE,page*PAGE_SIZE);$('#req-count').textContent=`Mostrando ${slice.length?((page-1)*PAGE_SIZE+1):0}–${Math.min(page*PAGE_SIZE,list.length)} de ${list.length}`;$('#req-body').innerHTML=slice.map(r=>{const plate=requestDossierPlate(r),house=`Bloque ${r.Bloque}, ${r.Planta} ${r.Apartamento}`;return `<tr><td data-label="Fecha">${esc(shortDateTime(r.FechaHora))}</td><td data-label="Matrícula"><b>${esc(plate)}</b></td><td data-label="Vivienda">${esc(house)}</td><td data-label="Solicitante">${esc(r.NombreSolicitante||r.Usuario)}</td><td data-label="Tipo">${esc(requestTypeLabel(r.Tipo))}</td><td data-label="Estado"><span class="status ${requestIsOpenClient(r)?'bad':''}">${esc(requestDisplayState(r))}</span></td><td data-label="Acciones">${actionMenuHtml(`<button class="secondary req-view" data-id="${esc(r.ID_Solicitud)}">Ver</button><button class="secondary req-row-dossier" data-key="${esc(dossierKeyFor(r))}">Expediente</button>`)}</td></tr>`}).join('');$('#req-empty').classList.toggle('hide',!!list.length);$('#req-pager').innerHTML=pagerHtml('req',page,list.length);document.querySelectorAll('.req-view').forEach(b=>b.onclick=()=>detail(rows.find(r=>r.ID_Solicitud===b.dataset.id)));document.querySelectorAll('.req-row-dossier').forEach(b=>b.onclick=()=>{viewMode='dossiers';page=1;renderMode();showDossier(b.dataset.key)});const prev=$('#req-prev'),next=$('#req-next');if(prev)prev.onclick=()=>{page--;renderList()};if(next)next.onclick=()=>{page++;renderList()}};

    const dossierMatches=()=>{const visible=filtered(),keys=[...new Set(visible.map(dossierKeyFor))];return keys.map(key=>{const all=rowsForDossier(key),matching=visible.filter(r=>dossierKeyFor(r)===key),latest=matching.slice().sort((a,b)=>requestActivityTs(b)-requestActivityTs(a))[0]||all[0],openAll=all.filter(requestIsOpenClient);return {key,all,matching,latest,openAll}}).filter(g=>g.matching.length>0).sort((a,b)=>requestActivityTs(b.latest)-requestActivityTs(a.latest)||naturalSort(requestDossierPlate(a.latest),requestDossierPlate(b.latest)))};
    const renderDossiers=()=>{const groups=dossierMatches(),matchingCount=groups.reduce((n,g)=>n+g.matching.length,0),selectedState=$('#req-state').value;const pages=Math.max(1,Math.ceil(groups.length/PAGE_SIZE));page=Math.min(page,pages);const slice=groups.slice((page-1)*PAGE_SIZE,page*PAGE_SIZE);$('#req-count').textContent=`${groups.length} expediente${groups.length===1?'':'s'} · ${matchingCount} solicitud${matchingCount===1?'':'es'}`;$('#request-dossier-list').innerHTML=slice.map(g=>{const latest=g.latest,plate=requestDossierPlate(latest),house=`Bloque ${latest.Bloque||'—'}, ${latest.Planta||''} ${latest.Apartamento||''}`.replace(/\s+/g,' ').trim(),history=g.all.filter(r=>!requestIsOpenClient(r)).length,last=latest.FechaResolucion||latest.FechaHora,tags=[...new Set(g.matching.map(r=>requestTypeLabel(r.Tipo)))],label=selectedState==='Abierta'?`${g.matching.length} abierta${g.matching.length===1?'':'s'}`:selectedState==='Aprobada'?`${g.matching.length} aprobada${g.matching.length===1?'':'s'}`:selectedState==='Rechazada'?`${g.matching.length} rechazada${g.matching.length===1?'':'s'}`:`${g.matching.length} solicitud${g.matching.length===1?'':'es'}`;return `<article class="card request-dossier-card incident-dossier-card ${g.openAll.length?'has-open':''}"><div class="request-dossier-card-main"><div class="request-dossier-card-title"><div><b class="request-dossier-plate">${esc(groupByOwner?requestOwnerLabel(latest):groupByHousing?house:plate)}</b><span class="subtle">${esc(house)}</span></div><span class="status ${selectedState==='Abierta'?'bad':''}">${esc(label)}</span></div><div class="request-dossier-card-metrics"><span><b>${g.matching.length}</b> en la vista</span><span><b>${g.openAll.length}</b> abiertas</span><span><b>${history}</b> históricas</span><span>Última actividad <b>${esc(shortDateTime(last))}</b></span></div><div class="request-dossier-tags">${tags.slice(0,3).map(x=>`<span>${esc(x)}</span>`).join('')}${tags.length>3?`<span>+${tags.length-3}</span>`:''}</div></div><div class="request-dossier-card-action"><button type="button" class="secondary req-open-dossier" data-key="${esc(g.key)}">Ver expediente</button></div></article>`}).join('')||'<div class="card empty">No hay expedientes que coincidan con los filtros.</div>';$('#req-pager').innerHTML=pagerHtml('req',page,groups.length);document.querySelectorAll('.req-open-dossier').forEach(b=>b.onclick=()=>showDossier(b.dataset.key));const prev=$('#req-prev'),next=$('#req-next');if(prev)prev.onclick=()=>{page--;renderDossiers()};if(next)next.onclick=()=>{page++;renderDossiers()}};

    const renderMode=()=>{const dossiers=viewMode==='dossiers';$('#request-dossier-list').classList.toggle('hide',!dossiers);$('#request-flat-list').classList.toggle('hide',dossiers);$('#request-view-dossiers').classList.toggle('active',dossiers&&!groupByHousing&&!groupByOwner);$('#request-view-housing').classList.toggle('active',dossiers&&groupByHousing&&!groupByOwner);$('#request-view-owner').classList.toggle('active',dossiers&&groupByOwner);$('#request-view-list').classList.toggle('active',!dossiers);renderOverview();if(dossiers)renderDossiers();else renderList()};
    $('#requests-export-xlsx').onclick=()=>downloadXlsx(`solicitudes_${new Date().toISOString().slice(0,10)}.xlsx`,viewMode==='dossiers'?dossierMatches().flatMap(g=>g.matching):(state.cache.requestsFiltered||filtered()),null,'Solicitudes').catch(err);$('#requests-export-csv').onclick=()=>downloadCsv(`solicitudes_${new Date().toISOString().slice(0,10)}.csv`,viewMode==='dossiers'?dossierMatches().flatMap(g=>g.matching):(state.cache.requestsFiltered||filtered()));
    $('#req-search').value=navPreset?.resetFilters?'':(navPreset?.search||'');$('#req-state').value=navPreset?.status!==undefined?navPreset.status:'Abierta';$('#req-type').value=navPreset?.resetFilters?'':(navPreset?.type||'');$('#req-period').value=navPreset?.period||'';$('#req-from').value='';$('#req-to').value='';bindPeriodVisibility('req');
    const reset=()=>{page=1;$('#request-dossier').innerHTML='';renderMode()};$('#req-search').oninput=reset;['req-state','req-type','req-period','req-from','req-to'].forEach(id=>$(`#${id}`).onchange=reset);document.querySelectorAll('.sortable-th').forEach(th=>{th.dataset.dir=th.dataset.sort===sortKey?sortDir:'';th.onclick=()=>{const k=th.dataset.sort;sortDir=sortKey===k&&sortDir==='asc'?'desc':'asc';sortKey=k;page=1;document.querySelectorAll('.sortable-th').forEach(x=>x.dataset.dir=x.dataset.sort===sortKey?sortDir:'');if(viewMode==='list')renderList()}});
    const openDefault=()=>{const stateSel=$('#req-state');if(stateSel)stateSel.value='Abierta'};
    $('#request-view-dossiers').onclick=()=>{groupByHousing=false;groupByOwner=false;viewMode='dossiers';openDefault();page=1;$('#request-detail').innerHTML='';$('#request-dossier').innerHTML='';renderMode()};$('#request-view-housing').onclick=()=>{groupByHousing=true;groupByOwner=false;viewMode='dossiers';openDefault();page=1;$('#request-detail').innerHTML='';$('#request-dossier').innerHTML='';renderMode()};$('#request-view-owner').onclick=()=>{groupByHousing=false;groupByOwner=true;viewMode='dossiers';openDefault();page=1;$('#request-detail').innerHTML='';$('#request-dossier').innerHTML='';renderMode()};$('#request-view-list').onclick=()=>{viewMode='list';openDefault();page=1;$('#request-detail').innerHTML='';$('#request-dossier').innerHTML='';renderMode()};
    renderMode();if(dossierFocus)showDossier(dossierFocus);if(focusId){const target=rows.find(r=>r.ID_Solicitud===focusId);if(target)detail(target)}
  }catch(e){err(e)}
}
/* Canonical incident report layout, with injected dependencies. */
async function renderOfficialIncidentPdf(row,housingLabel='',deps={}){
  const {JsPDF,appDisplayName,incidentPdfImage,strictPhotos=false,shortDateTime,parkingScore,
    parkingComplianceActiveRules,parkingMadridDateTime,incidentPhotoUrls}=deps;
  if(typeof JsPDF!=='function')throw new Error('jsPDF constructor required');
  const doc=new JsPDF({unit:'mm',format:'a4',orientation:'portrait'});
  const pageW=210,pageH=297,left=16,right=16,contentW=178,bottom=17;
  const green=[31,103,84],dark=[25,38,48],muted=[100,116,139],line=[226,232,240],soft=[246,248,250],softGreen=[240,248,244];
  const incidentUuid=String(row.ID_Incidencia||'').trim().toUpperCase();
  const shortId=/^[0-9A-F]{8}-[0-9A-F-]{27,}$/.test(incidentUuid)?`${incidentUuid.slice(0,8)}-${incidentUuid.slice(-8)}`:(incidentUuid||'SIN-ID');
  const officialName=String(appDisplayName()||'Parking Comunidad').replace(/^Urbanizacion\b/i,'Urbanización');
  const clean=v=>String(v??'').trim();
  const formatOrigin=v=>{
    const x=clean(v);
    if(x.toUpperCase()==='MATRICULA')return 'Matrícula';
    if(x.toUpperCase()==='QR')return 'QR';
    return x||'Manual';
  };
  let y=16;

  const newPage=(title='')=>{
    doc.addPage();y=16;
    if(title){
      doc.setFont('helvetica','bold');doc.setFontSize(9);doc.setTextColor(...green);
      doc.text(`INC-${shortId} · ${clean(row.MatriculaObservada||row.MatriculaInfraccion||'')}`,left,10);
      doc.setFont('helvetica','normal');doc.setFontSize(7);doc.setTextColor(...muted);
      doc.text(title,pageW-right,10,{align:'right'});
      doc.setDrawColor(...line);doc.line(left,13,pageW-right,13);
      y=21;
    }
  };
  const need=h=>{if(y+h>pageH-bottom)newPage('Continuación del expediente')};

  const heading=(title,subtitle='')=>{
    need(13);
    doc.setFont('helvetica','bold');doc.setFontSize(10);doc.setTextColor(...dark);
    doc.text(String(title).toUpperCase(),left,y);
    if(subtitle){
      doc.setFont('helvetica','normal');doc.setFontSize(7.5);doc.setTextColor(...muted);
      doc.text(subtitle,pageW-right,y,{align:'right'});
    }
    y+=3;doc.setDrawColor(...line);doc.line(left,y,pageW-right,y);y+=6;
  };

  const metricCards=items=>{
    const gap=4,w=(contentW-gap*3)/4,h=18;
    need(h+5);
    items.slice(0,4).forEach((item,i)=>{
      const x=left+i*(w+gap);
      doc.setFillColor(...soft);doc.setDrawColor(...line);
      doc.roundedRect(x,y,w,h,2,2,'FD');
      doc.setFont('helvetica','normal');doc.setFontSize(7);doc.setTextColor(...muted);
      doc.text(String(item[0]),x+3,y+5);
      doc.setFont('helvetica','bold');doc.setFontSize(10);doc.setTextColor(...dark);
      doc.text(doc.splitTextToSize(String(item[1]||''),w-6).slice(0,2),x+3,y+11);
    });
    y+=h+6;
  };

  const fields=(pairs,{cols=2,gap=8}={})=>{
    const colW=(contentW-gap*(cols-1))/cols;
    for(let i=0;i<pairs.length;i+=cols){
      const group=pairs.slice(i,i+cols);
      if(!group.some(p=>clean(p?.[1])))continue;
      const heights=group.map(p=>{
        if(!p||!clean(p[1]))return 0;
        return 6+Math.max(1,doc.splitTextToSize(clean(p[1]),colW-2).length)*4;
      });
      const rowH=Math.max(12,...heights);need(rowH);
      group.forEach((p,j)=>{
        if(!p||!clean(p[1]))return;
        const x=left+j*(colW+gap);
        doc.setFont('helvetica','normal');doc.setFontSize(7);doc.setTextColor(...muted);
        doc.text(String(p[0]),x,y);
        doc.setFont('helvetica','bold');doc.setFontSize(9);doc.setTextColor(...dark);
        doc.text(doc.splitTextToSize(clean(p[1]),colW-2),x,y+4.5);
      });
      y+=rowH;
    }
  };

  const paragraph=(text,{size=9,space=5,maxWidth=contentW}={})=>{
    const value=clean(text);if(!value)return;
    const lines=doc.splitTextToSize(value,maxWidth);
    need(lines.length*4+space);
    doc.setFont('helvetica','normal');doc.setFontSize(size);doc.setTextColor(...dark);
    doc.text(lines,left,y);y+=lines.length*4+space;
  };

  const narrativeInset=7; // mm: sangría a ambos lados, sin recuadro
  const narrativeLineH=4.3;
  const narrativeBox=(text,{size=8.8,space=5}={})=>{
    const value=clean(text);if(!value)return;
    doc.setFont('helvetica','normal');doc.setFontSize(size);
    const lines=doc.splitTextToSize(value,contentW-2*narrativeInset);
    const h=lines.length*narrativeLineH+3.5
    need(h+space);
    doc.setFont('helvetica','normal');doc.setFontSize(size);doc.setTextColor(...dark);
    doc.text(lines,left+narrativeInset,y+3.3);
    y+=h+space;
  };

  const photoGrid=async(urls,captionPrefix,{height=50}={})=>{
    const list=[...new Set((urls||[]).filter(Boolean))];
    if(!list.length)return;
    const gap=7,w=(contentW-gap)/2,cap=5;
    for(let i=0;i<list.length;i+=2){
      const pair=list.slice(i,i+2),rowH=height+cap+4;
      need(rowH);
      const loaded=await Promise.all(pair.map(incidentPdfImage));
      loaded.forEach((data,j)=>{
        if(strictPhotos&&!data)throw new Error('OFFICIAL_PDF_PHOTO_UNAVAILABLE');
        const x=left+j*(w+gap);
        doc.setFillColor(250,251,252);doc.setDrawColor(...line);
        doc.roundedRect(x,y,w,height,2,2,'FD');
        let rendered=false;
        if(data){
          try{
            const prop=doc.getImageProperties(data);
            const scale=Math.min((w-2)/prop.width,(height-2)/prop.height);
            const rw=prop.width*scale,rh=prop.height*scale;
            doc.addImage(data,prop.fileType||'JPEG',x+(w-rw)/2,y+(height-rh)/2,rw,rh,undefined,'FAST');
            rendered=true;
          }catch(error){if(strictPhotos)throw error;}
        }
        if(!rendered){doc.setFont('helvetica','normal');doc.setFontSize(8);doc.setTextColor(...muted);doc.text('Imagen no disponible',x+w/2,y+height/2,{align:'center'});}
        doc.setFont('helvetica','bold');doc.setFontSize(7);doc.setTextColor(...muted);
        doc.text(`${captionPrefix} ${i+j+1}`,x,y+height+4);
      });
      y+=rowH;
    }
  };

  const auditLine=(label,date)=>{
    doc.setFont('helvetica','bold');doc.setFontSize(8.5);doc.setTextColor(...dark);
    doc.text(label,left+4,y);
    doc.setFont('helvetica','normal');doc.setFontSize(8);doc.setTextColor(...muted);
    doc.text(shortDateTime(date),pageW-right-4,y,{align:'right'});
    y+=6;
  };

  const followupBlockHeight=(f,photoCount)=>{
    const obs=clean(f?.Observacion||'');
    doc.setFont('helvetica','normal');doc.setFontSize(8.4);
    const obsH=(obs?doc.splitTextToSize(obs,contentW-2*narrativeInset).length*narrativeLineH+3.5:0)+4;
    return 12+18+obsH+(photoCount?55:0)+7;
  };

  const resolutionBox=()=>{
    const comment=clean(row.ComentarioCierre)||'Sin comentario de cierre.';
    doc.setFont('helvetica','normal');doc.setFontSize(8.5);
    const lines=doc.splitTextToSize(comment,contentW-2*narrativeInset);
    const h=25+lines.length*narrativeLineH;
    need(h+2);
    let yy=y+4;
    doc.setFont('helvetica','bold');doc.setFontSize(9.5);doc.setTextColor(...green);
    doc.text('RESOLUCIÓN',left,yy);
    if(row.Estado==='Cerrada'){
      doc.setFillColor(...green);doc.roundedRect(pageW-right-32,y+1,26,7,3.5,3.5,'F');
      doc.setTextColor(255,255,255);doc.setFontSize(8);
      doc.text('CERRADA',pageW-right-19,y+5.7,{align:'center'});
    }
    yy+=7;
    doc.setFont('helvetica','normal');doc.setFontSize(7);doc.setTextColor(...muted);
    doc.text('Acción realizada',left,yy);
    doc.text('Fecha y hora',left+100,yy);
    yy+=4.5;
    doc.setFont('helvetica','bold');doc.setFontSize(9);doc.setTextColor(...dark);
    doc.text(clean(row.AccionCierre)||'Sin actuación',left,yy);
    doc.text(shortDateTime(row.FechaCierre),left+100,yy);
    yy+=7;
    doc.setFont('helvetica','normal');doc.setFontSize(8.5);doc.setTextColor(...dark);
    doc.text(lines,left+narrativeInset,yy+2);
    y+=h+2;
  };

  doc.setFillColor(...green);doc.rect(0,0,pageW,29,'F');
  doc.setFont('helvetica','bold');doc.setFontSize(16);doc.setTextColor(255,255,255);
  doc.text('INFORME DE INCIDENCIA',left,11);
  doc.setFont('helvetica','normal');doc.setFontSize(8);doc.setTextColor(228,244,238);
  doc.text(officialName,left,18);
  doc.setFont('helvetica','bold');doc.setFontSize(8.5);doc.setTextColor(255,255,255);
  doc.text(`INC-${shortId}`,pageW-right,11,{align:'right'});
  doc.setFont('helvetica','normal');doc.setFontSize(7.5);
  doc.text(row.Estado==='Cerrada'?'INFORME FINAL':'INFORME PROVISIONAL',pageW-right,18,{align:'right'});
  y=36;

  metricCards([
    ['Matrícula',row.MatriculaObservada||row.MatriculaInfraccion||'—'],
    ['Estado',row.Estado||'Abierta'],
    ['Prioridad',row.Prioridad||'Normal'],
    ['Intentos',row.Intentos||1]
  ]);

  heading('Datos del expediente');
  fields([
    ['Fecha y hora de apertura',shortDateTime(row.FechaHora)],
    ['Vivienda',housingLabel||''],
    ['Tipo',row.Tipo||''],
    ['Situación',row.Situacion||''],
    ['Causa',row.Causa||''],
    ['Origen',formatOrigin(row.OrigenControl)],
    ['Matrícula habitual',row.MatriculaHabitualOrigen||row.MatriculaHabitualVehiculo||''],
    ['Tipo de vehículo',row.TipoVehiculoOrigen||row.TipoVehiculo||''],
    ['Estado al crear',row.EstadoVehiculoOrigen||''],
    ['Slot origen',row.SlotOrigen||'']
  ]);

  heading('Hechos registrados',shortDateTime(row.FechaHora));
  narrativeBox(row.Descripcion||'Sin descripción.',{size:8.8,textWidth:158,space:6});

  if(row.MatriculaAutorizada||row.MatriculaRelacionada){
    heading('Identificación y vehículos relacionados');
    fields([['Matrícula asociada al QR',row.MatriculaAutorizada||''],['Matrícula relacionada',row.MatriculaRelacionada||'']]);
  }
  const initial=incidentPhotoUrls(row);
  if(initial.length){
    heading('Evidencias iniciales',`${initial.length} archivo${initial.length===1?'':'s'}`);
    await photoGrid(initial,'Evidencia',{height:54});
  }

  const followups=Array.isArray(row.Seguimientos)?row.Seguimientos:[];
  if(followups.length){
    newPage('Cronología del expediente');
    heading('Seguimientos',`${followups.length} seguimiento${followups.length===1?'':'s'}`);

    for(const f of followups){
      const fp=incidentPhotoUrls(f);
      const estimated=followupBlockHeight(f,fp.length);
      if(y+estimated>pageH-bottom)newPage('Cronología del expediente');

      auditLine(`Seguimiento · intento ${f.NumeroIntento||''}`,f.FechaHora);
      fields([
        ['Situación',f.Situacion||''],
        ['Matrícula observada',f.MatriculaObservada||''],
        ['Matrícula QR',f.MatriculaAutorizada||'']
      ],{cols:3,gap:6});
      narrativeBox(f.Observacion||'',{size:8.4,textWidth:158,space:4});

      if(fp.length){
        await photoGrid(fp,`Intento ${f.NumeroIntento||''} · Evidencia`,{height:46});
      }
      y+=1.5;
    }
  }else{
    newPage('Resolución del expediente');
  }

  heading('Impacto en el índice de cumplimiento');
  const persistedPoints=Number(row.CompliancePoints);
  if(row.Estado==='Cerrada'&&row.CompliancePoints!==null&&row.CompliancePoints!==undefined&&row.CompliancePoints!==''&&Number.isFinite(persistedPoints)){
    fields([['Resultado registrado',row.ComplianceOutcome||'Cierre registrado'],
      ['Descuento del expediente',`${persistedPoints} puntos`],
      ['Versión de reglas',row.ComplianceRuleVersion||'No informada'],
      ['Fecha del cálculo',row.ComplianceScoredAt?shortDateTime(row.ComplianceScoredAt):'No informada']]);
  }else if(row.Estado!=='Cerrada'){
    const preview=parkingScore([row],{rules:parkingComplianceActiveRules()});
    fields([['Descuento estimado del expediente',`${preview.raw} puntos`],
      ['Estado del cálculo','Provisional · no consolidado']]);
  }else{paragraph('No consta un resultado de cumplimiento consolidado para este cierre.');}
  if(row.Estado==='Cerrada'){
    resolutionBox();
  }else{
    need(20);
    doc.setFillColor(255,248,235);doc.setDrawColor(245,215,160);
    doc.roundedRect(left,y,contentW,17,3,3,'FD');
    doc.setFont('helvetica','bold');doc.setFontSize(9);doc.setTextColor(180,83,9);
    doc.text('INCIDENCIA ABIERTA',left+6,y+6);
    doc.setFont('helvetica','normal');doc.setFontSize(8);doc.setTextColor(...dark);
    doc.text('Pendiente de resolución.',left+6,y+12);
    y+=23;
  }

  const traceRows=[
    ['Incidencia registrada',row.FechaHora],
    ...followups.map(f=>[`Seguimiento · intento ${f.NumeroIntento||''}`,f.FechaHora]),
    ...(row.Estado==='Cerrada'&&row.FechaCierre?[['Resolución',row.FechaCierre]]:[])
  ];
  const traceRowH=4.1;
  const traceHeight=8+traceRows.length*traceRowH+2;
  if(y+traceHeight>pageH-bottom)newPage('Trazabilidad del expediente');
  doc.setFont('helvetica','bold');doc.setFontSize(8.6);doc.setTextColor(...dark);
  doc.text('TRAZABILIDAD DEL EXPEDIENTE',left,y);
  y+=2.5;doc.setDrawColor(...line);doc.line(left,y,pageW-right,y);y+=4.2;
  traceRows.forEach(([label,date])=>{
    doc.setFont('helvetica','normal');doc.setFontSize(7.4);doc.setTextColor(...dark);
    doc.text(label,left+2,y);
    doc.setTextColor(...muted);
    doc.text(shortDateTime(date),pageW-right-2,y,{align:'right'});
    y+=traceRowH;
  });
  y+=1.5;

  const total=doc.getNumberOfPages();
  const generated=parkingMadridDateTime(deps.generatedAt||new Date());
  for(let p=1;p<=total;p++){
    doc.setPage(p);doc.setDrawColor(...line);doc.line(left,pageH-12,pageW-right,pageH-12);
    doc.setFont('helvetica','normal');doc.setFontSize(6.7);doc.setTextColor(...muted);
    doc.text(`${officialName} · INC-${shortId} · ${generated}`,left,pageH-7);
    doc.text(`Página ${p} de ${total}`,pageW-right,pageH-7,{align:'right'});
  }

  return doc;
}

// Same classic-renderer implementation is imported by Deno without cloning it.
globalThis.ParkingOfficialRenderer=renderOfficialIncidentPdf;
// Calculate previous week (Mon-Sun) in Europe/Madrid timezone - matches Edge Function's previousWeek()
function currentWeekMadrid() {
  const now=new Date();
  const parts=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{
    timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'
  }).formatToParts(now).map(p=>[p.type,p.value]));
  const today=parts.year+'-'+parts.month+'-'+parts.day;
  const monday=new Date(today+'T12:00:00Z');
  monday.setUTCDate(monday.getUTCDate()-((monday.getUTCDay()+6)%7));
  const next=new Date(monday);
  next.setUTCDate(next.getUTCDate()+7);
  return {start:monday.toISOString().slice(0,10),end:next.toISOString().slice(0,10)};
}
function previousWeekMadrid() {
  const now = new Date();
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23', weekday: 'short'
  });
  const parts = Object.fromEntries(formatter.formatToParts(now).map(x => [x.type, x.value]));
  const current = parts.year + '-' + parts.month + '-' + parts.day;
  const dow = new Date(current + 'T12:00:00Z').getUTCDay(); // 0=Sun, 1=Mon...
  const thisMonday = new Date(current + 'T12:00:00Z');
  thisMonday.setUTCDate(thisMonday.getUTCDate() - ((dow + 6) % 7));
  const start = new Date(thisMonday);
  start.setUTCDate(start.getUTCDate() - 7);
  const end = thisMonday;
  return {
    start: start.toISOString().slice(0, 10),
    end: end.toISOString().slice(0, 10)
  };
}

// F06.2: staff review inbox consumes ONLY backend-verified eligibility.
function parkingVerifiedRegularizationProposals(rows=[]){
  return rows.filter(row=>row.Estado==='Abierta'&&
    row.Tipo==='Matrícula no registrada'&&
    row.RegularizacionDisponible===true&&
    !row.FechaCierre&&!row.MergedIntoIncidentId);
}

/* Single incident presentation surface. ADMIN / PROPIETARIO controllers must
 * supply only their independently authorized rows, actions and detail sections.
 * In particular, owner access is NEVER established by a visual-role toggle. */

/* Same scorecard and navigation containers for ADMIN and PROPIETARIO.
 * Owner totals are derived ONLY from the already RLS-scoped ownerBundle rows. */
function parkingIncidentOverviewHtml(ownerRows=null){
  if(!Array.isArray(ownerRows)){
    return '<div class="incident-overview" id="incident-overview">'+
      '<div class="card incident-stat-card"><span>Incidencias abiertas</span><b id="inc-stat-open">0</b><small>Pendientes de resolver</small></div>'+
      '<div class="card incident-stat-card"><span>Críticas</span><b id="inc-stat-critical">0</b><small>Abiertas con prioridad crítica</small></div>'+
      '<div class="card incident-stat-card"><span>Vehículos afectados</span><b id="inc-stat-vehicles">0</b><small>Matrículas con casos abiertos</small></div>'+
      '<div class="card incident-stat-card"><span>Intentos abiertos</span><b id="inc-stat-attempts">0</b><small>Acumulados en incidencias abiertas</small></div></div>';
  }
  const open=ownerRows.filter(row=>row.Estado!=='Cerrada');
  const plate=row=>row.MatriculaInfraccion||row.MatriculaObservada||row.MatriculaHabitualOrigen||row.MatriculaHabitualVehiculo||'';
  const critical=open.filter(row=>String(row.Prioridad||'').toLowerCase()==='crítica').length;
  const affected=new Set(open.map(plate).filter(Boolean)).size;
  const attempts=open.reduce((total,row)=>total+Math.max(1,Number(row.Intentos)||1),0);
  const items=[
    ['Incidencias abiertas',open.length,'Pendientes de resolver'],
    ['Críticas',critical,'Abiertas con prioridad crítica'],
    ['Vehículos afectados',affected,'Matrículas con casos abiertos'],
    ['Intentos abiertos',attempts,'Acumulados en incidencias abiertas']
  ];
  return '<div class="incident-overview" id="owner-incident-overview">'+
    items.map(([label,count,help])=>'<div class="card incident-stat-card"><span>'+esc(label)+'</span><b>'+esc(count)+'</b><small>'+esc(help)+'</small></div>').join('')+
    '</div>';
}
function parkingIncidentViewbarHtml({owner=false}={}){
  const prefix='incident-view-';
  const tabs=owner
    ?[['housing','Por vivienda'],['dossiers','Por matrícula'],['list','Lista de incidencias']]
    :[['housing','Por vivienda'],['owner','Por propietario'],['dossiers','Por matrícula'],['list','Lista de incidencias']];
  return '<div class="incident-viewbar"><div class="incident-view-tabs">'+
    tabs.map(([key,label])=>'<button type="button" class="secondary'+(owner?' owner-incident-view-tab':'')+'" id="'+prefix+key+'"'+(owner?' data-group="'+(key==='list'?'none':key)+'"':'')+'>'+esc(label)+'</button>').join('')+
    '</div><span class="count" id="'+'incident-count'+'"></span></div>';
}

function parkingIncidentListTable({owner=false,bulk=false}={}){
  const sortable=(label,key)=>'<th class="sortable-th" data-sort="'+esc(key)+'">'+esc(label)+'</th>';
  const columns=[
    sortable('Fecha','FechaHora'),
    ...(!owner?[sortable('Último QR','UltimoQR'),sortable('Última búsqueda','UltimaBusquedaMatricula')]:[]),
    sortable('Matrícula',owner?'plate':'MatriculaObservada'),
    sortable('Vivienda',owner?'housing':'Vivienda'),
    sortable('Incidencia','Tipo'),
    sortable('Prioridad','Prioridad'),
    sortable('Intentos','Intentos'),
    sortable('Estado','Estado'),
    '<th>Acciones</th>',
    ...(owner?['<th>Resolución</th>']:[])
  ];
  return '<div '+'id="incident-flat-list" '+'class="tablebox compact-table admin-record-tablebox admin-incident-tablebox'+(owner?' owner-admin-like':' hide')+'">'+
    '<table class="table responsive-data-table admin-record-table admin-incident-table"><thead><tr>'+
    (bulk&&!owner?'<th><input type="checkbox" id="incident-select-visible" aria-label="Seleccionar incidencias de esta página"></th>':'')+
    columns.join('')+'</tr></thead><tbody id="'+'incident-body'+'"></tbody></table>'+
    '<div id="incident-empty" class="empty hide">No hay incidencias.</div>'+'</div>';
}
function parkingIncidentCaseFrame({row,plate,title,actions='',overview='',main='',sidebar='',tail='',owner=false,ariaLabel='',attemptLabel='intento'}){
  const caseId=String(row.ID_Incidencia||'');
  const priority=String(row.Prioridad||'Normal');
  const count=Number(row.Intentos)||1;
  const priorityClass=priority.toLowerCase().replace(/[^a-záéíóúñ]/g,'');
  const closed=row.Estado==='Cerrada';
  return `<section class="card detail-panel incident-detail-v2 parking-official-case parking-case-v4${owner?' owner-incident-detail':''}"${ariaLabel?' aria-label="'+esc(ariaLabel)+'"':''}>
    ${parkingIncidentCaseStyles()}
    <header class="parking-case-hero">
      <div class="parking-case-hero-title">
        <small>${esc(appDisplayName()||'Parking Comunidad')} · ${esc(title)}</small>
        <h3>${esc(row.Tipo||'Incidencia')} · ${esc(plate)}</h3>
        <div class="incident-header-status">
          <span class="status ${closed?'':'bad'}">${esc(row.Estado||'Abierta')}</span>
          <span class="incident-priority ${priorityClass}">${esc(priority)}</span>
          <span>${esc(count)} ${esc(attemptLabel)}${count===1?'':'s'}</span>
        </div>
        <div class="parking-case-hero-code" title="${esc(caseId)}">${esc(caseId?'INC-'+caseId.slice(-8).toUpperCase():'')}</div>
      </div>
      ${actions}
    </header>
    <div class="parking-case-inner parking-case-compact">
      <div class="parking-case-overview">${overview}</div>
      <div class="parking-case-columns">
        <div class="parking-case-column parking-case-main">${main}</div>
        <aside class="parking-case-column parking-case-side">${sidebar}</aside>
      </div>
      ${tail}
    </div>
  </section>`;
}

function parkingIncidentCaseStyles(){
  // Shared case layout for ADMIN and read-only PROPIETARIO. Keep one design.
  return `<style>
/* parking-real-ux-v4: styles scoped to the administrative case, not the whole application */
.parking-case-v4{--case-green:#155e4c;--case-ink:#19352e;--case-line:#e1e9e5;--case-muted:#61756f;padding:0!important;overflow:hidden;background:#fbfcfb!important}
.parking-case-v4 .parking-case-hero{background:linear-gradient(115deg,#145846,#237c62);padding:23px 25px 21px;color:#fff;display:flex;justify-content:space-between;gap:16px;align-items:flex-start}
.parking-case-v4 .parking-case-hero small,.parking-case-v4 .parking-case-hero .eyebrow{color:#cceadf!important;font-size:10px;letter-spacing:.095em;font-weight:750}
.parking-case-v4 .parking-case-hero h3{color:#fff!important;font-size:21px!important;line-height:1.25;margin:8px 0 10px!important}
.parking-case-v4 .parking-case-hero .status{display:inline-block;background:#effbf4;color:#1c644d;border-radius:6px;padding:4px 9px;font-size:12px}
.parking-case-v4 .parking-case-hero .incident-priority{background:#fff2d1;color:#684800;padding:4px 9px;border-radius:6px}
.parking-case-v4 .parking-case-hero .incident-header-status{display:flex;flex-wrap:wrap;align-items:center;gap:9px;color:#e1f6ed;font-size:12px}
.parking-case-v4 .parking-case-hero .actions,.parking-case-v4 .parking-case-hero .parking-case-hero-actions{display:flex;gap:7px;flex-wrap:wrap;justify-content:flex-end;align-items:center}
.parking-case-v4 .parking-case-hero button{background:#e7f5ef!important;border-color:transparent!important;color:#145846!important;white-space:nowrap}
.parking-case-v4 .parking-case-hero button:not(.secondary){background:#fff!important;color:#114c3a!important}
.parking-case-v4 .parking-case-hero .parking-case-hero-title{min-width:0}
.parking-case-v4 .parking-case-hero .parking-case-hero-code{font-size:11px;color:#ddf4e9;margin-top:7px;overflow-wrap:anywhere}
.parking-case-v4 .parking-case-inner{padding:23px;display:grid;gap:16px}
.parking-case-v4 .parking-case-overview{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.parking-case-v4 .parking-case-overview>div{background:#edf6f1;border:1px solid #d7e9e0;border-radius:10px;padding:11px 13px;min-width:0}
.parking-case-v4 .parking-case-overview small{display:block;color:#628175;font-size:10px;margin-bottom:4px}
.parking-case-v4 .parking-case-overview b{color:#123d2f;font-size:13px;overflow-wrap:anywhere}
.parking-case-v4 .parking-case-columns{display:grid;grid-template-columns:minmax(0,1.26fr) minmax(0,.94fr);gap:16px;align-items:start}
.parking-case-v4 .parking-case-column{min-width:0;display:grid;gap:15px;align-content:start}
.parking-case-v4 .parking-case-section{border:1px solid var(--case-line);background:white;border-radius:12px;padding:16px;min-width:0;margin:0!important}
.parking-case-v4 .parking-case-section>h4,.parking-case-v4 .parking-case-section .incident-section-title h4{color:var(--case-ink);font-weight:750;font-size:13px;margin:0 0 12px!important}
.parking-case-v4 .parking-case-section .incident-section-title{margin:0 0 10px}
.parking-case-v4 .parking-case-section .details,.parking-case-v4 .parking-case-section .incident-primary-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
.parking-case-v4 .parking-case-section .details>div,.parking-case-v4 .parking-case-section .incident-primary-grid>div{background:#f6f9f7;border:1px solid #eef2ef;border-radius:8px;padding:10px 11px;min-width:0}
.parking-case-v4 .parking-case-section small{display:block;font-size:10px;color:var(--case-muted);margin-bottom:5px}
.parking-case-v4 .parking-case-section b{display:block;font-size:12px;line-height:1.4;overflow-wrap:anywhere}
.parking-case-v4 .parking-case-section .incident-narrative{padding:12px;background:#f7faf8;border-radius:8px;margin:0 0 12px;line-height:1.5}
.parking-case-v4 .parking-case-section .incident-technical{margin:0;border:0;background:transparent}
.parking-case-v4 .parking-case-section .incident-technical-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.parking-case-v4 .parking-case-score{min-width:0}.parking-case-v4 .parking-case-score>.card{margin:0!important}
.parking-case-v4 .parking-case-score #incident-compliance-panel,.parking-case-v4 .parking-case-score #incident-compliance-detail-panel{margin:0!important}
.parking-case-v4 .parking-case-score .card,.parking-case-v4 .parking-case-history .card{box-shadow:none;border:1px solid var(--case-line);border-radius:12px;margin:0!important}
.parking-case-v4 .parking-case-history .request-case-section{margin:0!important}
.parking-case-v4 .parking-case-followups .incident-timeline,.parking-case-v4 .parking-case-resolution .incident-resolution{margin:0}
.parking-case-v4 .parking-case-decision{border:1px solid #b9dace;background:#f0faf5;border-radius:12px;padding:15px}
.parking-case-v4 .parking-case-decision .actions{margin-top:12px}
.parking-case-v4 .parking-case-audit{font-size:12px}
@media(max-width:840px){.parking-case-v4 .parking-case-columns{grid-template-columns:1fr}.parking-case-v4 .parking-case-hero{flex-direction:column}.parking-case-v4 .parking-case-hero .actions,.parking-case-v4 .parking-case-hero .parking-case-hero-actions{justify-content:flex-start}}
@media(max-width:560px){.parking-case-v4 .parking-case-inner{padding:12px}.parking-case-v4 .parking-case-hero{padding:16px}.parking-case-v4 .parking-case-hero h3{font-size:18px!important}.parking-case-v4 .parking-case-overview{grid-template-columns:1fr}.parking-case-v4 .parking-case-section .details,.parking-case-v4 .parking-case-section .incident-primary-grid,.parking-case-v4 .parking-case-section .incident-technical-grid{grid-template-columns:1fr}}
/* v6 - information density: current essentials visible, full history in native disclosure */
.parking-case-v4 .parking-case-compact{gap:12px}
.parking-case-v4 .parking-case-extra{padding:11px 14px!important}
.parking-case-v4 .parking-case-extra>summary{cursor:pointer;font-size:12px;font-weight:700;color:#27594b}
.parking-case-v4 .parking-case-extra[open]>summary{margin-bottom:12px}
.parking-case-v4 .parking-case-inline-extra{border-top:1px solid #e8efeb;margin-top:12px;padding-top:12px}
.parking-case-v4 .parking-case-inline-extra .incident-primary-grid{margin-top:10px}
.parking-case-v4 .parking-case-overview{gap:8px}
</style>`;
}

function incidentIsQrLinkedCase(row){
  row=row||{};const type=String(row.Tipo||''),situation=String(row.Situacion||''),origin=String(row.OrigenControl||'');
  return origin==='QR'&&((type==='Uso indebido'&&(situation==='Cesión de QR'||situation==='Uso de QR ajeno'))||type==='Matrícula no registrada'||type==='QR no corresponde con matrícula');
}
function incidentEventIdsClient(row){
  row=row||{};return new Set([row.ID_Evento,...(row.Seguimientos||[]).map(s=>s.ID_EventoSeguimiento)].filter(Boolean));
}
function incidentRowsShareEventClient(a,b){
  const aa=incidentEventIdsClient(a),bb=incidentEventIdsClient(b);for(const id of aa)if(bb.has(id))return true;return false;
}
function incidentRelatedCasesClient(row,rows){
  const related=(rows||[]).filter(x=>x&&x.ID_Incidencia!==row.ID_Incidencia&&incidentRowsShareEventClient(row,x));
  // FIX11.6 - En flujos QR solo son vinculadas las patas del propio dominio QR.
  // Excluye Acceso no autorizado heredado de eventos creados antes de FIX11.5.
  return incidentIsQrLinkedCase(row)?related.filter(incidentIsQrLinkedCase):related;
}
function incidentRelatedPlatesClient(row,relatedCases,plateOf){
  if(!incidentIsQrLinkedCase(row))return [];
  const own=normalizePlateClient(plateOf(row)),values=[row.MatriculaRelacionada,...(row.Seguimientos||[]).map(s=>s.MatriculaRelacionada),...(relatedCases||[]).map(plateOf)];
  return [...new Set(values.map(normalizePlateClient).filter(x=>x&&x!==own))];
}

function incidentPhotoUrls(row){
  return [...new Set([
    ...(Array.isArray(row?.Fotos) ? row.Fotos : []),
    row?.Foto
  ].filter(Boolean))];
}
function incidentEvidenceLinks(row,label='Evidencia'){
  const photos=incidentPhotoUrls(row);
  if(!photos.length)return '';
  return `<div class="actions incident-evidence-links">${photos.map((url,i)=>`<a class="btn secondary" href="${esc(url)}" target="_blank" rel="noopener">${esc(label)} ${i+1}</a>`).join('')}</div>`;
}
async function incidentPdfImage(url){
  try{
    const res=await fetch(url,{cache:'no-store'});
    if(!res.ok)throw new Error('image');
    const blob=await res.blob();
    return await new Promise((ok,no)=>{
      const r=new FileReader();
      r.onload=()=>ok(r.result);
      r.onerror=no;
      r.readAsDataURL(blob);
    });
  }catch(_){return ''}
}
function incidentPdfFilename(row){
  const token=v=>String(v??'').trim().normalize('NFD')
    .replace(/[\u0300-\u036f]/g,'').toUpperCase()
    .replace(/[^A-Z0-9_-]/g,'').slice(0,100);
  const id=token(row?.ID_Incidencia)||'SIN_ID';
  // Nombre legible: Bloque N, planta N y puerta A/B (ej. Bloque_3_2A).
  // La vivienda histórica se identifica por sus campos, no por una asociación posterior.
  const block=token(row?.Bloque).replace(/^BLOQUE_?/,'');
  const floor=token(row?.Planta);
  const door=token(row?.Apartamento);
  const vivienda=block&&floor&&door
    ? 'Bloque_'+block+'_'+floor+door
    : token(row?.Vivienda||[row?.Bloque,row?.Planta,row?.Apartamento].filter(Boolean).join('_')||
      row?.ID_Vivienda)||'SIN_VIVIENDA';
  const plate=token(row?.MatriculaObservada||row?.MatriculaInfraccion||
    row?.MatriculaHabitualOrigen||row?.MatriculaHabitualVehiculo)||'SIN_MATRICULA';
  return `Informe_${vivienda}_${plate}_${id}.pdf`;
}
// Keep the emailed PDF name identical to the normal download button.
async function incidentPdfEmailFilename(incidentId){
  const uuid=String(incidentId||'').toLowerCase();
  const roles=userRoles();
  const isAdmin=state.user?.IsRoot===true||roles.includes('ADMIN');
  if(!isAdmin&&!roles.includes('PROPIETARIO'))
    throw new Error('No autorizado para descargar este informe.');
  const result=await call(isAdmin?'listIncidentsPayload':'ownerBundle');
  const rows=isAdmin
    ?(Array.isArray(result)?result:result?.rows)
    :result?.incidents;
  if(!Array.isArray(rows))throw new Error('No se pudo consultar la incidencia.');
  const row=rows.find(item=>String(item?.ID_Incidencia||'').toLowerCase()===uuid);
  if(!row||row.Estado!=='Cerrada')
    throw new Error('No tienes acceso al PDF oficial de esta incidencia cerrada.');
  return incidentPdfFilename(row);
}

async function downloadIncidentPdfFile(url,row){
  const response=await fetch(url,{cache:'no-store'});
  if(!response.ok)throw new Error('No se pudo descargar el PDF oficial.');
  const blob=await response.blob();
  if(blob.type&&!/pdf|octet-stream/i.test(blob.type))throw new Error('El archivo recibido no es un PDF.');
  const objectUrl=URL.createObjectURL(blob);
  try{
    const anchor=document.createElement('a');
    anchor.href=objectUrl;
    anchor.download=incidentPdfFilename(row);
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  }finally{setTimeout(()=>URL.revokeObjectURL(objectUrl),30000);}
}
async function downloadIncidentPdfFromEmailLink(incidentId){
  const id=String(incidentId||'');
  if(!/^[a-f0-9]{8}-[a-f0-9]{4}-[1-5][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(id))
    throw new Error('Identificador de incidencia no válido.');
  const filename=await incidentPdfEmailFilename(id);
  const result=await call('downloadIncidentPdf',{id});
  if(result?.missing||!result?.url)
    throw new Error('El PDF oficial todavía no está disponible.');
  const apiUrl=window.parkingSupabase?.supabaseUrl;
  const signed=new URL(result.url);
  if(!apiUrl||signed.protocol!=='https:'||
     signed.origin!==new URL(apiUrl).origin||
     !signed.pathname.startsWith('/storage/v1/object/sign/parking-private-reports/'))
    throw new Error('El enlace del PDF oficial no es válido.');
  const response=await fetch(signed.href,{cache:'no-store'});
  if(!response.ok)throw new Error('No se pudo descargar el PDF oficial.');
  const blob=await response.blob();
  if(blob.size<5||await blob.slice(0,5).text()!=='%PDF-'||
     (blob.type&&!/pdf|octet-stream/i.test(blob.type)))
    throw new Error('El documento recibido no es un PDF válido.');
  const url=URL.createObjectURL(blob);
  try{
    const anchor=document.createElement('a');
    anchor.href=url;
    anchor.download=filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  }finally{setTimeout(()=>URL.revokeObjectURL(url),30000);}
}

async function generateIncidentPdf(row,housingLabel='',options={}){
  const lib=await loadExternal(
    'jspdf',
    [
      'https://cdn.jsdelivr.net/npm/jspdf@2.5.2/dist/jspdf.umd.min.js',
      'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.2/jspdf.umd.min.js'
    ],
    'jspdf'
  );
  const doc=await renderOfficialIncidentPdf(row,housingLabel,{
    JsPDF:lib.jsPDF,appDisplayName,incidentPdfImage,
    strictPhotos:options.requireAllPhotos===true,shortDateTime,
    parkingScore,parkingComplianceActiveRules,parkingMadridDateTime,incidentPhotoUrls
  });
  if(options.asBlob)return doc.output('blob');
  doc.save(incidentPdfFilename(row));
}
async function uploadIncidentCloseReports(row,housingLabel){
  const to64=blob=>new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>resolve(String(reader.result||'').split(',')[1]||'');
    reader.onerror=()=>reject(reader.error||new Error('No se pudo leer el informe PDF'));
    reader.readAsDataURL(blob);
  });
  // El informe oficial de la plataforma se genera una sola vez.
  // ADMIN y propietario reciben el mismo objeto privado, byte por byte.
  const pdf=await generateIncidentPdf(row,housingLabel,{asBlob:true});
  if(pdf.size>10*1024*1024)throw new Error('El PDF supera 10 MB.');
  await call('uploadIncidentPdf',{id:row.ID_Incidencia,audience:'ADMIN',pdfBase64:await to64(pdf)});
}

// Authenticated email deep-link; URL ownership never bypasses RLS.
async function openIncidentPdfForRow(row,housingLabel=''){
  if(!row||!row.ID_Incidencia)throw new Error('Incidencia no identificada.');
  if(row.Estado!=='Cerrada')return generateIncidentPdf(row,housingLabel,{requireAllPhotos:true});
  const result=await call('downloadIncidentPdf',{id:row.ID_Incidencia});
  if(result?.missing||!result?.url)throw new Error('El PDF final todavía no está disponible.');
  return downloadIncidentPdfFile(result.url,row);
}
function consumeIncidentPdfDeepLink(incidentId){
  const u=new URL(location.href);
  if(u.searchParams.get('viewPdf')!=='1'||u.searchParams.get('openIncident')!==incidentId)return false;
  u.searchParams.delete('viewPdf');
  history.replaceState(history.state,'',u.pathname+u.search+u.hash);
  return true;
}

function unregisteredCollageItems(rows){
  const items=[],seenIncidents=new Set();
  for(const row of rows||[]){
    if(row?.Tipo!=='Matrícula no registrada'||row?.Estado!=='Abierta')continue;
    const incidentId=String(row.ID_Incidencia||'');
    if(incidentId&&seenIncidents.has(incidentId))continue;
    const plate=normalizePlateClient(row.MatriculaObservada||row.MatriculaInfraccion)||'SIN_MATRICULA';
    // Un solo retrato actual por incidencia: priorizar el seguimiento
    // con foto más reciente; sin seguimiento fotografiado, usar el alta.
    const followups=Array.isArray(row.Seguimientos)?row.Seguimientos:[];
    const byLatest=[...followups].sort((a,b)=>
      (Date.parse(b.FechaHora||'')||0)-(Date.parse(a.FechaHora||'')||0));
    const lastWithPhoto=byLatest.find(entry=>incidentPhotoUrls(entry).length>0);
    const photos=lastWithPhoto?incidentPhotoUrls(lastWithPhoto):incidentPhotoUrls(row);
    const url=lastWithPhoto?photos[photos.length-1]:photos[0];
    if(!url)continue;
    if(incidentId)seenIncidents.add(incidentId);
    items.push({plate,url,incidentId,date:lastWithPhoto?.FechaHora||row.FechaHora||''});
  }
  return items.sort((a,b)=>a.plate.localeCompare(b.plate,'es')||
    String(a.date).localeCompare(String(b.date)));
}
async function downloadUnregisteredCollage(rows,onProgress=()=>{}){
  const items=unregisteredCollageItems(rows);
  if(!items.length)throw new Error('No hay fotografías disponibles de vehículos no registrados.');
  const lib=await loadExternal('jspdf',[
    'https://cdn.jsdelivr.net/npm/jspdf@2.5.2/dist/jspdf.umd.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.2/jspdf.umd.min.js'
  ],'jspdf');
  const doc=new lib.jsPDF({unit:'mm',format:'a4',orientation:'portrait'});
  const pages=Math.ceil(items.length/4);
  for(let i=0;i<items.length;i++){
    const slot=i%4;
    if(i>0&&slot===0)doc.addPage();
    if(slot===0){
      doc.setFont('helvetica','bold');doc.setFontSize(14);
      doc.text('Vehículos no registrados · Evidencias',13,17);
      doc.setFont('helvetica','normal');doc.setFontSize(9);
      doc.text('Página '+(Math.floor(i/4)+1)+' de '+pages,193,17,{align:'right'});
    }
    const item=items[i],x=13+(slot%2)*94,y=25+Math.floor(slot/2)*133;
    const data=await incidentPdfImage(item.url);
    if(!data)throw new Error('No se pudo cargar la evidencia '+(i+1)+'/'+items.length+
      ' ('+item.plate+'). No se generó un collage incompleto.');
    const props=doc.getImageProperties(data),w=88,h=105;
    const scale=Math.min(w/props.width,h/props.height);
    const width=props.width*scale,height=props.height*scale;
    doc.addImage(data,props.fileType||'JPEG',x+(w-width)/2,y+(h-height)/2,width,height,undefined,'FAST');
    doc.setFont('helvetica','bold');doc.setFontSize(10);
    doc.text(item.plate,x,y+110);
    doc.setFont('helvetica','normal');doc.setFontSize(8);
    doc.text('INC '+String(item.incidentId).slice(0,8)+' · '+String(item.date).slice(0,10),x,y+116);
    onProgress(i+1,items.length);
  }
  doc.save('Collage_Vehiculos_No_Registrados_'+parkingMadridDateOnly(new Date())+'.pdf');
  return {photos:items.length,vehicles:new Set(items.map(item=>item.plate)).size};
}
async function incidentBulkPdfZip(selected,houseLabel,onProgress=()=>{}){
  if(!Array.isArray(selected)||!selected.length)throw new Error('Selecciona al menos una incidencia.');
  const lib=await loadExternal('jszip',[
    'https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js'
  ],'JSZip');
  const zip=new lib();
  const failed=[];
  const names=new Set();
  let added=0;
  for(let i=0;i<selected.length;i++){
    const row=selected[i];
    onProgress(i+1,selected.length);
    try{
      let pdf;
      if(row.Estado==='Cerrada'){
        // A final report is immutable: never silently regenerate it from client data.
        const result=await call('downloadIncidentPdf',{id:row.ID_Incidencia});
        if(result?.missing||!result?.url)throw new Error('PDF oficial no disponible');
        const response=await fetch(result.url,{cache:'no-store'});
        if(!response.ok)throw new Error('No se pudo recuperar el PDF oficial');
        pdf=await response.blob();
        if(pdf.type&&!/pdf|octet-stream/i.test(pdf.type))throw new Error('Documento recibido no es PDF');
      }else{
        pdf=await generateIncidentPdf(row,houseLabel(row),{asBlob:true});
      }
      if(!pdf||!pdf.size)throw new Error('PDF vacío');
      const base=incidentPdfFilename(row);
      let name=base;
      for(let suffix=2;names.has(name);suffix++)name=base.replace(/\.pdf$/i,'_'+suffix+'.pdf');
      names.add(name);
      zip.file(name,pdf);
      added++;
    }catch(error){
      failed.push({id:String(row.ID_Incidencia||''),reason:String(error?.message||error).replace(/[\r\n]/g,' ').slice(0,180)});
    }
  }
  if(!added)throw new Error('No se pudo preparar ningún informe del lote.');
  if(failed.length){
    const safeText=val=>String(val).replace(/[\r\n\t]/g,' ');
    zip.file('INFORMES_NO_DISPONIBLES.txt',
      'No se pudieron incluir los siguientes informes:\n'+failed.map(x=>safeText(x.id)+' - '+safeText(x.reason)).join('\n'));
  }
  const output=await zip.generateAsync({type:'blob',compression:'DEFLATE',compressionOptions:{level:4}});
  return {blob:output,added,failed};
}
function saveIncidentBulkZip(blob){
  const filename='Informes_Incidencias_'+parkingMadridDateOnly(new Date())+'.zip';
  const objectUrl=URL.createObjectURL(blob);
  try{
    const anchor=document.createElement('a');
    anchor.href=objectUrl;anchor.download=filename;
    document.body.appendChild(anchor);anchor.click();anchor.remove();
  }finally{setTimeout(()=>URL.revokeObjectURL(objectUrl),30000)}
}
function parkingScorePanel(row,all,ownerId,options={}){
 const scope=parkingOwnerScoreScope(row,all,state.cache.formOptions?.housing||[],ownerId);
 const {home,owned}=scope;
 const rules=options.rules||parkingComplianceActiveRules();
 const current=parkingScore(home,{rules}),person=scope.ownerId?parkingScore(owned,{rules}):null;
 const prospective=options.action?parkingScore(home,{rules,closeId:row.ID_Incidencia,action:options.action}):null;
 const nextOwner=options.action&&scope.ownerId?parkingScore(owned,{rules,closeId:row.ID_Incidencia,action:options.action}):null;
 const result=(name,score,after)=>`<div class="card incident-stat-card" style="flex:1;min-width:220px">
   <span>${name}</span><b>${score?score.score+'/100':'Sin atribución verificada'}</b>
   <small>${score?`${score.open} abiertas · ${score.closed} confirmadas · ${score.excluded} excluidas · ${score.followups} seguimientos`:'Sin historial atribuible'}</small>
   ${score?.recovery?`<small>Recuperación: +${score.recovery} puntos</small>`:''}
   ${after?`<small><b>Simulación:</b> ${score.score}/100 → ${after.score}/100</small>`:''}
 </div>`;
 const entries=current.items.slice(0,12);
 return `<section class="card incident-compliance-panel" id="incident-compliance-panel" style="margin:1rem 0">
   <div class="head"><h3>Antecedentes y puntuación de cumplimiento</h3><span class="system-pill ok">Reglas v${esc(rules.version||0)}</span></div>
   <p class="muted">Índice explicable de ${esc(rules.window_days)} días. Las solicitudes no descuentan puntos. Los cierres anulados, infundados, sin actuación o con datos corregidos se excluyen.</p>
   <div style="display:flex;flex-wrap:wrap;gap:.75rem">${result('Vivienda',current,prospective)}${result('Propietario',person,nextOwner)}</div>
   ${scope.aligned?'<p class="muted"><b>Vivienda única:</b> el índice del propietario coincide con el de su vivienda e incluye incidencias asociadas posteriormente por matrícula. No implica responsabilidad histórica.</p>':scope.ownerId?'<p class="muted"><b>Índice del propietario:</b> combina las incidencias de sus '+scope.ownerDwellingCount+' viviendas actuales (sin duplicados), incluidas las vinculadas por matrícula. No equivale a propietario responsable en la fecha del hecho.</p>':''}
   <p class="muted">Origen: reglas activas de la comunidad y fundamentos congelados al cerrar. Eventos vinculados se computan una sola vez (${current.duplicates} duplicado${current.duplicates===1?'':'s'} excluido${current.duplicates===1?'':'s'}).</p>
   <details><summary>Ver antecedentes y desglose</summary>
   <ul>${entries.map(x=>`<li>${esc(shortDateTime(x.row.FechaHora))} · ${esc(x.row.Tipo)} · ${esc(x.row.Estado)} · ${x.attempts+1} intentos · ${x.loss?`−${x.loss}`:'0'} puntos · ${esc(x.origin)}${x.linked>1?` · ${x.linked} eventos vinculados`:''}</li>`).join('')||'<li>Sin antecedentes computables.</li>'}</ul>
   ${current.recovery?`<p><b>Puntos recuperados:</b> +${current.recovery} tras ${current.daysWithoutDetection} días sin nuevas detecciones y sin casos abiertos.</p>`:''}
   </details>
 </section>`;
}
function parkingCompliancePanel(row,allRows,options={}){return parkingScorePanel(row,allRows,options.ownerId||row.ID_PropietarioAlHecho||'',options)}
async function incidents(openId=''){
  try{
    const focusId=openId||state.cache.incidentFocus||'';delete state.cache.incidentFocus;const navPreset=state.cache.incidentPreset||null;delete state.cache.incidentPreset;
    const [response,scoreHousing]=await Promise.all([call('listIncidentsPayload'),call('listHousing')]);
    state.cache.formOptions={...(state.cache.formOptions||{}),housing:scoreHousing||[]};
    const rows=Array.isArray(response)?response:(Array.isArray(response?.rows)?response.rows:[]);if(!Array.isArray(rows))throw new Error('Respuesta inválida al cargar incidencias.');if(response?.complianceRules)parkingComplianceSetRules(response.complianceRules);state.cache.incidents=rows;const ui=viewUiState('incidents');let page=navPreset?.resetFilters?1:(ui.page||1),sortKey=navPreset?.resetFilters?'FechaHora':(ui.sortKey||'FechaHora'),sortDir=navPreset?.resetFilters?'desc':(ui.sortDir||'desc'),viewMode=navPreset?.resetFilters?'list':(ui.viewMode||'dossiers');
    if(sortKey==='UltimoEscaneo')sortKey='UltimaBusquedaMatricula';
    const types=['Matrícula no registrada','Acceso no autorizado','QR no presentado','QR no disponible','QR no corresponde con matrícula','Uso indebido','Vehículo inmovilizado / posible abandono','Estacionamiento o ubicación indebida','Fuga / pérdida de líquidos','Otro'];
    const priorities=[...new Set(rows.map(r=>r.Prioridad).filter(Boolean))].sort((a,b)=>String(a).localeCompare(String(b),'es'));
    // Auto-calculate previous week (Mon-Sun) in Madrid timezone
    const prevWeek = previousWeekMadrid();
    const activeWeek = currentWeekMadrid();
    $('#main').innerHTML=`<div class="head incidents-head"><div><h1>Incidencias</h1><div class="muted">Bandeja de gestión con agrupación independiente por vivienda, propietario o matrícula.</div></div><div class="actions incident-export-actions">${exportButtonsHtml('incidents-export')}${hasUiRole('ADMIN')?'<button type="button" class="secondary" id="incident-bulk-select-filtered">Seleccionar todos los filtrados</button><button type="button" class="secondary" id="incident-bulk-clear">Limpiar selección</button><button type="button" class="secondary" id="incident-bulk-download" disabled>Descargar ZIP (0)</button><button type="button" class="secondary" id="incident-unregistered-collage" disabled>Descargar collage</button>':''}</div></div>${hasUiRole('ADMIN')?`<section class="incident-weekly-workspace" aria-labelledby="incident-weekly-title"><div class="incident-weekly-heading"><div><div class="incident-weekly-eyebrow">REPORTES · ADMINISTRACIÓN</div><h2 id="incident-weekly-title">Informe semanal</h2><p>Generación y consulta de informes Excel.</p></div><div class="incident-weekly-status">Solo ADMIN / ROOT</div></div><div class="incident-weekly-body"><div class="incident-weekly-generate"><div class="incident-weekly-label">Semana anterior · hora Madrid</div><div class="incident-weekly-dates">${new Intl.DateTimeFormat('es-ES',{day:'numeric',month:'short',year:'numeric',timeZone:'Europe/Madrid'}).format(new Date(prevWeek.start+'T12:00:00Z'))} – ${new Intl.DateTimeFormat('es-ES',{day:'numeric',month:'short',year:'numeric',timeZone:'Europe/Madrid'}).format(new Date(prevWeek.end+'T12:00:00Z'))}</div><input type="hidden" id="incident-report-period" value="${prevWeek.start}"><input type="hidden" id="incident-report-period-end" value="${prevWeek.end}"><button type="button" class="incident-weekly-primary" id="incident-weekly-report">Generar Excel semanal</button><div class="incident-weekly-label" style="margin-top:.7rem">Semana vigente · informe provisional</div><div class="incident-weekly-dates">${activeWeek.start} – ${new Date(Date.parse(activeWeek.end+'T12:00:00Z')-86400000).toISOString().slice(0,10)}</div><button type="button" class="secondary" id="incident-weekly-current-download">Descargar semana vigente (provisional)</button></div><div class="incident-weekly-history"><label for="incident-report-history" class="incident-weekly-label">Informes guardados</label><div class="incident-weekly-history-controls"><select id="incident-report-history" aria-label="Informes guardados"><option value="">Seleccionar informe</option></select><button type="button" class="secondary" id="incident-download-weekly-report" disabled>Descargar informe</button></div><div class="incident-weekly-hint">Seleccioná un informe existente para descargarlo.</div><div class="actions" style="margin-top:.7rem;flex-wrap:wrap"><button type="button" class="secondary" id="incident-weekly-versions" disabled>Ver versiones</button><button type="button" class="secondary" id="incident-weekly-regenerate" disabled>Regenerar</button></div><div id="incident-weekly-version-controls" hidden><label for="incident-weekly-version-list">Versión disponible</label><select id="incident-weekly-version-list" aria-label="Versiones del informe"></select><button type="button" class="secondary" id="incident-weekly-restore">Restaurar versión seleccionada</button></div></div></div></section>`:''}<div id="incident-editor"></div><div id="incident-detail"></div><div id="incident-dossier"></div><div class="incident-overview" id="incident-overview"><div class="card incident-stat-card"><span>Incidencias abiertas</span><b id="inc-stat-open">0</b><small>Pendientes de resolver</small></div><div class="card incident-stat-card"><span>Críticas</span><b id="inc-stat-critical">0</b><small>Abiertas con prioridad crítica</small></div><div class="card incident-stat-card"><span>Vehículos afectados</span><b id="inc-stat-vehicles">0</b><small>Matrículas con casos abiertos</small></div><div class="card incident-stat-card"><span>Intentos abiertos</span><b id="inc-stat-attempts">0</b><small>Acumulados en incidencias abiertas</small></div></div>${hasUiRole('ADMIN')?'<section class="card" id="incident-regularization-review" aria-label="Propuestas de regularización"><div class="head"><div><h2>Propuestas de regularización</h2><p class="muted">Solo expedientes abiertos con evidencia confirmada por PostgreSQL. Revisar individualmente antes de cerrar.</p></div><span class="subtle">ADMIN / ROOT · revisión manual</span></div><div id="incident-regularization-status" role="status" aria-live="polite"></div><div id="incident-regularization-list"></div></section>':''}<div class="mobile-filter-toggle-wrap">
      <button type="button" class="secondary mobile-filter-toggle" id="incident-filter-toggle">
        Filtros
      </button>
    </div><div class="incident-viewbar"><div class="incident-view-tabs"><button type="button" class="secondary" id="incident-view-housing">Por vivienda</button><button type="button" class="secondary" id="incident-view-owner">Por propietario</button><button type="button" class="secondary" id="incident-view-dossiers">Por matrícula</button><button type="button" class="secondary" id="incident-view-list">Lista de incidencias</button></div><span class="count" id="incident-count"></span></div><div class="filterbar admin-record-filterbar admin-incident-filters"><div class="field filter-search"><label>Buscar</label><input id="incident-search" class="search" placeholder="Matrícula, vivienda, propietario, tipo o descripción..."></div>${periodFilterFields('incident')}<div class="field"><label>Estado</label><select id="incident-state"><option value="Abierta" selected>Abiertas</option><option value="">Todas</option><option>Cerrada</option></select></div><div class="field"><label>Prioridad</label><select id="incident-priority"><option value="">Todas</option>${priorities.map(v=>`<option>${esc(v)}</option>`).join('')}</select></div><div class="field"><label>Tipo</label><select id="incident-type"><option value="">Todos</option>${types.map(v=>`<option>${esc(v)}</option>`).join('')}</select></div><div class="field"><label>Origen</label><select id="incident-origin"><option value="">Todos</option>${[...new Set(rows.map(r=>r.OrigenControl||'Manual'))].sort().map(v=>`<option>${esc(v)}</option>`).join('')}</select></div></div><div id="incident-dossier-list" class="incident-dossier-list"></div><div id="incident-flat-list" class="tablebox compact-table admin-record-tablebox hide"><table class="table responsive-data-table admin-record-table admin-incident-table"><thead><tr>${hasUiRole('ADMIN')?'<th><input type="checkbox" id="incident-select-visible" aria-label="Seleccionar incidencias de esta página"></th>':''}<th class="sortable-th" data-sort="FechaHora">Fecha</th><th class="sortable-th" data-sort="UltimoQR" title="Último control QR asociado durante la incidencia">Último QR</th><th class="sortable-th" data-sort="UltimaBusquedaMatricula" title="Última búsqueda de matrícula asociada durante la incidencia">Última búsqueda</th><th class="sortable-th" data-sort="MatriculaObservada">Matrícula</th><th class="sortable-th" data-sort="Vivienda">Vivienda</th><th class="sortable-th" data-sort="Tipo">Incidencia</th><th class="sortable-th" data-sort="Prioridad">Prioridad</th><th class="sortable-th" data-sort="Intentos">Intentos</th><th class="sortable-th" data-sort="Estado">Estado</th><th>Acciones</th></tr></thead><tbody id="incident-body"></tbody></table><div id="incident-empty" class="empty hide">No hay incidencias.</div></div><div id="incident-pager"></div>`;
    const housingMap=Object.fromEntries((state.cache.formOptions?.housing||[]).map(h=>[h.ID_Vivienda,h]));
    const incidentPlate=r=>normalizePlateClient(r.MatriculaInfraccion||r.MatriculaHabitualOrigen||r.MatriculaObservada||r.MatriculaHabitualVehiculo||'')||'SIN MATRÍCULA';
    const incidentHouse=r=>{
      // El dato histórico nunca se sustituye por la vivienda actual.
      if(r.ID_Vivienda)return recordHousingLabel(r,housingMap[r.ID_Vivienda]);
      if(!r.ID_Vivienda&&r.ViviendaRegularizada){
        const current=housingMap[r.ViviendaRegularizada];
        const label=r.EtiquetaViviendaRegularizada
          || (current ? recordHousingLabel(r,current) : '');
        return label
          ? 'Actual: '+label+' (sin atribución histórica)'
          : 'Vivienda actual identificada (sin atribución histórica)';
      }
      return recordHousingLabel(r,housingMap[r.ID_Vivienda]);
    };
    let groupByHousing=ui.groupMode?ui.groupMode==='housing':ui.groupByHousing!==false,groupByOwner=ui.groupMode==='owner';
    const currentIncidentOwner=r=>housingMap[r.ID_Vivienda]?.ResponsableUserId||'';
    const dossierKey=r=>groupByOwner?(currentIncidentOwner(r)?`OWNER:${currentIncidentOwner(r)}`:'OWNER:UNASSIGNED'):groupByHousing?`HOUSING:${r.ID_Vivienda||'unassigned'}`:(incidentPlate(r)==='SIN MATRÍCULA'?`INC:${r.ID_Incidencia||''}`:`PLATE:${incidentPlate(r)}`);
    const rowsForDossier=key=>String(key||'').startsWith('PLATE:')?rows.filter(r=>dossierKey(r)===key):rows.filter(r=>dossierKey(r)===key);
    const lastActivity=r=>{const fs=Array.isArray(r.Seguimientos)?r.Seguimientos:[];return r.UltimoSeguimiento||(fs.length?fs[fs.length-1].FechaHora:'')||r.FechaHora||''};
    const activityTs=r=>{const t=Date.parse(lastActivity(r));return Number.isFinite(t)?t:0};
    const priorityRank=v=>{const x=String(v||'').toLowerCase();return x==='crítica'?4:x==='alta'?3:x==='media'?2:1};
    const relationCount=r=>incidentRelatedPlatesClient(r,incidentRelatedCasesClient(r,rows),incidentPlate).length;
    bindPeriodVisibility('incident');
    const repeatOnly=!!navPreset?.followup;
    const focusHousingId=navPreset?.housingId||'';
    const focusOwnerId=navPreset?.ownerId||'';
    const filtered=()=>{
      const q=$('#incident-search').value.trim().toLowerCase(),type=$('#incident-type').value,status=$('#incident-state').value,origin=$('#incident-origin').value,priority=$('#incident-priority').value,period=$('#incident-period').value,from=$('#incident-from').value,to=$('#incident-to').value;
      saveViewUiState('incidents',{q,type,status,origin,priority,period,from,to,page,sortKey,sortDir,viewMode,groupByHousing,groupMode:groupByOwner?'owner':groupByHousing?'housing':'plate',v:'1.2.13.14-FIX11.10'});
      const val=(r,k)=>k==='Vivienda'?incidentHouse(r):k==='MatriculaObservada'?incidentPlate(r):k==='Intentos'?Number(r.Intentos||1):r[k]||'';
      return rows.filter(r=>(!focusHousingId||r.ID_Vivienda===focusHousingId)&&(!focusOwnerId||currentIncidentOwner(r)===focusOwnerId)&&(!type||r.Tipo===type)&&(!status||r.Estado===status)&&(!origin||(r.OrigenControl||'Manual')===origin)&&(!priority||r.Prioridad===priority)&&(!repeatOnly||Number(r.Intentos||1)>1)&&periodMatches(r.FechaHora,period,from,to)&&[...Object.values(r),recordHousingLabel(r,housingMap[r.ID_Vivienda])].join(' ').toLowerCase().includes(q)).sort((a,b)=>{const c=String(val(a,sortKey)).localeCompare(String(val(b,sortKey)),'es',{numeric:true,sensitivity:'base'});return sortDir==='asc'?c:-c});
    };

    // F11.1 assignment does not register vehicles or change historical event ownership.
    const canAssignDwelling=r=>(state.user?.IsRoot===true||hasUiRole('ADMIN'))&&!r.ID_Vivienda;
    const assignmentHtml=r=>canAssignDwelling(r)
      ? '<section class="card"><h3>Asignar vivienda a incidencia</h3><p class="muted">Asigna una vivienda a esta incidencia sin registrar ni modificar vehículos. La atribución no identifica al responsable en la fecha del hecho.</p><form id="incident-dwelling-assignment" class="form"><div class="field"><label>Vivienda</label><select name="dwellingId" required><option value="">Selecciona una vivienda</option>'+Object.values(housingMap).map(home=>'<option value="'+esc(home.ID_Vivienda)+'">'+esc([home.Bloque,home.Planta,home.Apartamento].filter(Boolean).join(' · '))+'</option>').join('')+'</select></div><div class="field"><label>Motivo</label><textarea name="reason" minlength="8" required></textarea></div><div class="actions"><button type="submit">Asignar vivienda</button></div></form></section>'
      : '';
    const bindAssignment=r=>{
      const form=$('#incident-dwelling-assignment');
      if(!form)return;
      form.onsubmit=async event=>{
        event.preventDefault();
        const button=event.submitter;
        const data=Object.fromEntries(new FormData(event.currentTarget));
        if(!confirm('¿Asignar esta vivienda a la incidencia? La atribución quedará auditada y se reflejará en el índice de cumplimiento.'))return;
        busy(button,true);
        try{
          await call('assignUnregisteredIncidentDwelling',{incidentId:r.ID_Incidencia,...data});
          toast('Vivienda asignada a la incidencia.');
          invalidateClientParkingData();
          incidents(r.ID_Incidencia);
        }catch(error){toast(error.message||String(error),true);busy(button,false)}
      };
    };
    const openRootMaintenance=(r)=>{
      if(!(state.user?.IsRoot===true||hasUiRole('ADMIN')))return;
      const host=$('#incident-editor');
      const c={
        title:uiText('Mantenimiento de incidencia'),
        auditEyebrow:uiText('ADMIN/ROOT · AUDITORÍA'),
        warning:uiText('Solo ADMIN/ROOT. Primero previsualiza; aplicar exige el mismo fingerprint y confirmación explícita.'),
        primary:uiText('Incidencia principal'),
        secondary:uiText('Incidencia secundaria a absorber (opcional)'),
        noMerge:uiText('No unificar; solo corregir'),
        observed:uiText('Matrícula observada'),
        infraction:uiText('Matrícula infracción'),
        authorized:uiText('Matrícula autorizada / QR'),
        related:uiText('Matrícula relacionada'),
        type:uiText('Tipo'),
        situation:uiText('Situación'),
        cause:uiText('Causa'),
        description:uiText('Descripción'),
        priority:uiText('Prioridad'),
        reason:uiText('Motivo de corrección / unificación'),
        reasonHint:uiText('Explica por qué se corrige o unifica. Quedará en auditoría.'),
        preview:uiText('Previsualizar cambios'),
        apply:uiText('Aplicar cambios'),
        cancel:uiText('Cancelar'),
        reviewed:uiText('Plan revisado'),
        attempts:uiText('Intentos finales'),
        obsolete:uiText('Notificaciones pendientes/fallidas que quedarán obsoletas'),
        preserved:uiText('Notificaciones ya enviadas preservadas'),
        sealed:uiText('Los PDF y snapshots históricos ya sellados se conservan y no se regeneran.'),
        noChanges:uiText('Debes introducir una corrección o seleccionar una incidencia secundaria.'),
        shortReason:uiText('El motivo debe tener al menos 8 caracteres.'),
        badPreview:uiText('La previsualización no devolvió un fingerprint válido.'),
        stale:uiText('Previsualiza de nuevo antes de aplicar.'),
        confirm:uiText('Vas a aplicar una corrección auditada. Los artefactos históricos sellados no se reescriben. ¿Continuar?'),
        prompt:uiText('Escribe exactamente APLICAR para confirmar.'),
        applied:uiText('Corrección / unificación aplicada.'),
        logicalHint:uiText('Abierta + Cerrada se vinculan en un único expediente sin modificar sus cierres, puntuaciones ni documentos. Para corregir campos, hazlo antes de vincular.'),
        logicalMode:uiText('Vinculación lógica · expediente ABIERTO.'),
        logicalExplanation:uiText('Cada incidencia conserva su propio cierre y seguimiento.')
      };
      const principalDate=Date.parse(r.FechaHora||'')||0;
      const candidates=rows.filter(x=>x.ID_Incidencia!==r.ID_Incidencia&&
        (!principalDate||(Date.parse(x.FechaHora||'')||0)>=principalDate));
      const option=x=>{
        const label=[shortDateTime(x.FechaHora),incidentPlate(x),x.Tipo||'',x.Estado||'',
          String(x.ID_Incidencia).slice(0,8)].join(' · ');
        return '<option value="'+esc(x.ID_Incidencia)+'">'+esc(label)+'</option>';
      };
      const typeOptions=types.map(x=>'<option value="'+esc(x)+'" '+(x===r.Tipo?'selected':'')+'>'+esc(x)+'</option>').join('');
      const priorityValues=['Normal','Atención','Alta','Crítica'];
      const priorityOptions=priorityValues.map(x=>'<option value="'+esc(x)+'" '+(x===r.Prioridad?'selected':'')+'>'+esc(x)+'</option>').join('');
      host.innerHTML='<section class="card" id="root-incident-maintenance" style="border:2px solid #8a5a00;margin:1rem 0">'+
        '<div class="head"><div><div class="eyebrow">'+esc(c.auditEyebrow)+'</div><h3>'+esc(c.title)+'</h3>'+
        '<p class="muted">'+esc(c.warning)+'</p></div><button type="button" class="secondary" id="root-maint-cancel">'+esc(c.cancel)+'</button></div>'+
        '<div class="message">'+esc(c.sealed)+'</div>'+
        '<form class="form" id="root-maint-form">'+
        '<div class="field wide"><label>'+esc(c.primary)+'</label><input value="'+esc(shortDateTime(r.FechaHora)+' · '+incidentPlate(r)+' · '+r.Tipo)+'" disabled></div>'+
        '<div class="field wide"><label>'+esc(c.secondary)+'</label><select name="SecondaryId"><option value="">'+esc(c.noMerge)+'</option>'+candidates.map(option).join('')+'</select><small class="muted">'+esc(c.logicalHint)+'</small></div>'+
        '<div class="field"><label>'+esc(c.observed)+'</label><input name="ObservedPlate" value="'+esc(r.MatriculaObservada||'')+'"></div>'+
        '<div class="field"><label>'+esc(c.infraction)+'</label><input name="InfractionPlate" value="'+esc(r.MatriculaInfraccion||'')+'"></div>'+
        '<div class="field"><label>'+esc(c.authorized)+'</label><input name="AuthorizedPlate" value="'+esc(r.MatriculaAutorizada||'')+'"></div>'+
        '<div class="field"><label>'+esc(c.related)+'</label><input name="RelatedPlate" value="'+esc(r.MatriculaRelacionada||'')+'"></div>'+
        '<div class="field"><label>'+esc(c.type)+'</label><select name="Type" id="root-maint-type">'+typeOptions+'</select></div>'+
        '<div class="field"><label>'+esc(c.priority)+'</label><select name="Priority">'+priorityOptions+'</select></div>'+
        '<div class="field"><label>'+esc(c.situation)+'</label><select name="Situation" id="root-maint-situation"></select></div>'+
        `<div class="field hide" id="root-maint-situation-custom-field" hidden><label>${esc(uiText('Otra situación'))}</label><input id="root-maint-situation-custom" autocomplete="off"></div>`+
        '<div class="field"><label>'+esc(c.cause)+'</label><select name="Cause" id="root-maint-cause"></select></div>'+
        `<div class="field hide" id="root-maint-cause-custom-field" hidden><label>${esc(uiText('Otra causa'))}</label><input id="root-maint-cause-custom" autocomplete="off"></div>`+
        '<div class="field wide"><label>'+esc(c.description)+'</label><textarea name="Description">'+esc(r.Descripcion||'')+'</textarea></div>'+
        '<div class="field wide"><label>'+esc(c.reason)+'</label><textarea name="Reason" required placeholder="'+esc(c.reasonHint)+'"></textarea></div>'+
        '<div class="wide actions"><button type="button" class="secondary" id="root-maint-preview">'+esc(c.preview)+'</button>'+
        '<button type="button" id="root-maint-apply" disabled>'+esc(c.apply)+'</button></div>'+
        '</form><div id="root-maint-result" aria-live="polite"></div></section>'+assignmentHtml(r);
      bindAssignment(r);
      const form=$('#root-maint-form'),previewButton=$('#root-maint-preview'),applyButton=$('#root-maint-apply'),resultBox=$('#root-maint-result');
      let reviewed=null;
      const rootType=$('#root-maint-type');
      const correctionFields=[
        {name:'Situation',label:c.situation,select:$('#root-maint-situation'),
          custom:$('#root-maint-situation-custom'),wrapper:$('#root-maint-situation-custom-field'),
          initial:r.Situacion||''},
        {name:'Cause',label:c.cause,select:$('#root-maint-cause'),
          custom:$('#root-maint-cause-custom'),wrapper:$('#root-maint-cause-custom-field'),
          initial:r.Causa||''}
      ];
      const rootCustomMarker='__root_custom__';
      let optionsReady=false;
      const updateCustomVisibility=item=>{
        const active=item.select.value===rootCustomMarker;
        item.wrapper.hidden=!active;
        item.wrapper.classList.toggle('hide',!active);
      };
      const refreshRootChoices=()=>{
        for(const item of correctionFields){
          const wasCustom=optionsReady&&item.select.value===rootCustomMarker;
          const current=optionsReady
            ? (wasCustom?item.custom.value:item.select.value)
            : item.initial;
          const values=incidentRootCorrectionOptionsClient(rootType.value,item.name,rows,current);
          item.select.innerHTML='<option value="">'+esc(uiText('Sin especificar'))+'</option>'+
            values.map(value=>'<option value="'+esc(value)+'">'+esc(uiText(value))+'</option>').join('')+
            `<option value="${rootCustomMarker}">${esc(uiText('Otra opción (escribir)'))}</option>`;
          item.select.value=wasCustom?rootCustomMarker:(values.includes(current)?current:'');
          updateCustomVisibility(item);
        }
        optionsReady=true;
      };
      const correctionValue=item=>{
        if(item.select.value!==rootCustomMarker)return String(item.select.value||'').trim();
        const value=String(item.custom.value||'').trim();
        if(!value)throw new Error(uiText('Escribe un valor para la opción personalizada.')+' ('+item.label+')');
        return value;
      };
      rootType.addEventListener('change',refreshRootChoices);
      for(const item of correctionFields)item.select.addEventListener('change',()=>updateCustomVisibility(item));
      refreshRootChoices();
      const same=(a,b)=>String(a??'').trim()===String(b??'').trim();
      const samePlate=(a,b)=>normalizePlateClient(a||'')===normalizePlateClient(b||'');
      const payload=()=>{
        const data=Object.fromEntries(new FormData(form));
        const patch={};
        if(!samePlate(data.ObservedPlate,r.MatriculaObservada))patch.observed_plate=normalizePlateClient(data.ObservedPlate||'');
        if(!samePlate(data.InfractionPlate,r.MatriculaInfraccion))patch.infraction_plate=normalizePlateClient(data.InfractionPlate||'');
        if(!samePlate(data.AuthorizedPlate,r.MatriculaAutorizada))patch.authorized_plate=normalizePlateClient(data.AuthorizedPlate||'');
        if(!samePlate(data.RelatedPlate,r.MatriculaRelacionada))patch.related_plate=normalizePlateClient(data.RelatedPlate||'');
        if(!same(data.Type,r.Tipo))patch.type=String(data.Type||'').trim();
        const situation=correctionValue(correctionFields[0]);
        const cause=correctionValue(correctionFields[1]);
        if(!same(situation,r.Situacion))patch.situation=situation;
        if(!same(cause,r.Causa))patch.cause=cause;
        if(!same(data.Description,r.Descripcion))patch.description=String(data.Description||'').trim();
        if(!same(data.Priority,r.Prioridad))patch.priority=String(data.Priority||'').trim();
        const secondaryId=String(data.SecondaryId||'').trim();
        const reason=String(data.Reason||'').trim();
        if(!secondaryId&&!Object.keys(patch).length)throw new Error(c.noChanges);
        if(reason.length<8)throw new Error(c.shortReason);
        return {primaryId:r.ID_Incidencia,secondaryId,patch,reason};
      };
      const invalidateReview=()=>{reviewed=null;applyButton.disabled=true;resultBox.innerHTML='';};
      form.addEventListener('input',invalidateReview);
      form.addEventListener('change',invalidateReview);
      $('#root-maint-cancel').onclick=()=>host.innerHTML='';
      previewButton.onclick=async()=>{
        busy(previewButton,true);
        try{
          const request=payload();
          const plan=await call('rootIncidentMaintenancePreview',request);
          if(plan?.readOnly!==true||!/^[0-9a-f]{32}$/i.test(String(plan?.fingerprint||'')))
            throw new Error(c.badPreview);
          reviewed={request,plan};
          applyButton.disabled=false;
          const changed=Object.keys(plan.patch||{}).map(k=>esc(k)).join(', ')||'—';
          resultBox.innerHTML='<div class="message"><b>'+esc(c.reviewed)+'</b>'+
            (plan.mergeMode==='linked_dossier'?'<div><b>'+esc(c.logicalMode)+'</b> '+esc(c.logicalExplanation)+'</div>':'')+
            '<div>'+esc(c.attempts)+': <b>'+esc(plan.attemptsAfter)+'</b></div>'+
            '<div>'+esc(c.obsolete)+': <b>'+esc(Number(plan.groupedUnsentToObsolete||0)+Number(plan.legacyUnsentToObsolete||0))+'</b></div>'+
            '<div>'+esc(c.preserved)+': <b>'+esc(Number(plan.groupedSentPreserved||0)+Number(plan.legacySentPreserved||0))+'</b></div>'+
            '<div>Patch: <b>'+changed+'</b></div><div class="muted">'+esc(c.sealed)+'</div></div>';
        }catch(e){reviewed=null;applyButton.disabled=true;resultBox.innerHTML='<div class="message bad">'+esc(e.message||String(e))+'</div>'}
        finally{busy(previewButton,false)}
      };
      applyButton.onclick=async()=>{
        if(!reviewed){toast(c.stale,true);return}
        if(!confirm(c.confirm))return;
        if(prompt(c.prompt)!=='APLICAR')return;
        busy(applyButton,true);
        try{
          const answer=await call('rootIncidentMaintenanceApply',{
            ...reviewed.request,fingerprint:reviewed.plan.fingerprint
          });
          if(answer?.applied!==true)throw new Error(c.stale);
          toast(c.applied);
          invalidateClientParkingData();
          host.innerHTML='';
          incidents(r.ID_Incidencia);
        }catch(e){toast(e.message||String(e),true);applyButton.disabled=true}
        finally{busy(applyButton,false)}
      };
      host.scrollIntoView({behavior:'smooth',block:'start'});
    };
    const detail=r=>{
      $('#incident-editor').innerHTML='';
      const canSeeActors=hasUiRole('ADMIN');
      const h=housingMap[r.ID_Vivienda],host=$('#incident-detail'),linked=!!r.ID_Vehiculo,isMoto=(r.TipoVehiculo||r.TipoVehiculoOrigen)==='Moto',actions=r.AccionesDisponibles||['Sin actuación','Aviso al propietario','Otra'];
      const qrLinked=incidentIsQrLinkedCase(r),relatedCases=incidentRelatedCasesClient(r,rows),relatedPlates=incidentRelatedPlatesClient(r,relatedCases,incidentPlate);
      const observedPlate=r.MatriculaHabitualVehiculo||r.MatriculaHabitualOrigen||r.MatriculaObservada||'vehículo observado',qrOwnerPlate=r.MatriculaRelacionada||r.MatriculaAutorizada||'vehículo propietario del QR';
      const actionLabel=a=>r.Tipo==='QR no corresponde con matrícula'&&a==='Revocar QR'?`Revocar QR de ${qrOwnerPlate}`:r.Tipo==='QR no corresponde con matrícula'&&a==='Suspender vehículo'?`Suspender vehículo ${observedPlate}`:r.Tipo==='QR no corresponde con matrícula'&&a==='Mantener suspensión'?`Mantener suspensión de ${observedPlate}`:a;
      const linkedLabel=x=>`${x.Tipo}${x.Situacion?` · ${x.Situacion}`:''} · ${incidentPlate(x)}`;
      const eventParticipants=event=>{const participants=event?rows.filter(row=>row.ID_Evento===event||(row.Seguimientos||[]).some(s=>s.ID_EventoSeguimiento===event)):[];return qrLinked?participants.filter(incidentIsQrLinkedCase):participants};
      const eventFollowupCount=x=>eventParticipants(x.ID_EventoSeguimiento||'').length||1;
      const eventFollowupRelated=x=>eventParticipants(x.ID_EventoSeguimiento||'').filter(row=>row.ID_Incidencia!==r.ID_Incidencia).map(linkedLabel);
      const rootActionLabel=esc(uiText('Corregir / Unificar'));
      const topActions=`<div class="actions">${state.user?.IsRoot===true||hasUiRole('ADMIN')?'<button class="secondary" id="inc-root-maintenance">'+rootActionLabel+'</button>':''}${hasUiRole('ADMIN')&&r.Estado==='Abierta'?`<button class="secondary" id="inc-detail-pdf">Generar PDF provisional</button><button id="inc-detail-close-case">Resolver incidencia</button>`:''}${hasUiRole('ADMIN')&&r.Estado==='Cerrada'?'<button class="secondary" id="inc-detail-official-pdf">Ver / descargar PDF</button>':''}<button class="secondary" id="inc-detail-close">Cerrar detalle</button></div>`;
      const relationHtml=qrLinked&&relatedPlates.length?`<div class="message"><b>Vehículos relacionados (${relatedPlates.length}):</b><div>${relatedPlates.map(x=>`<span class="subtle"><b>${esc(x)}</b></span>`).join(' · ')}</div></div>`:(!qrLinked&&r.MatriculaRelacionada?`<div class="message"><b>Relacionado con:</b> ${esc(r.MatriculaRelacionada)}${r.ID_Evento?` · Evento ${esc(r.ID_Evento)}`:''}</div>`:'');
      const linkedHtml=relatedCases.length?`<div class="message"><b>${qrLinked?'Incidencias vinculadas por uso de QR':'Incidencias vinculadas'}:</b><div class="actions">${relatedCases.map(x=>`<button type="button" class="secondary inc-linked" data-id="${esc(x.ID_Incidencia)}">${esc(linkedLabel(x))}</button>`).join('')}</div></div>`:'';
      const meaningful=v=>{const x=String(v??'').trim();return x&&!['—','-','No aplica'].includes(x)};
      // F07.1 display only: the window starts at incident creation, never after expiry.
      // Actual closing requires an authorized CONTROL QR scan on the backend.
      const proposalSettings=state.cache.bootstrap?.settings||{};
      const proposalDays=Number(proposalSettings.IncidenciaPlazoPropuestaDias||7);
      const proposalAge=Date.now()-Date.parse(String(r.CreadaEn||''));
      const protectedF114=['2014a6da-6004-4356-ae14-49387033ef93',
        'e4a07773-41f3-4c97-98bf-685db20057cf',
        '82e98a03-9a8f-4a96-bb6f-b3233b769272'];
      const deadlineProposal=hasUiRole('ADMIN')&&String(proposalSettings.IncidenciaPlazoPropuestaActiva)==='true'
        &&r.Estado==='Abierta'&&r.Tipo==='QR no disponible'
        &&Number.isInteger(proposalDays)&&proposalDays>=1&&proposalDays<=90
        &&Number.isFinite(proposalAge)&&proposalAge>=0&&proposalAge<=proposalDays*86400000
        &&!protectedF114.includes(String(r.ID_Incidencia||''));
      const deadlineNote=deadlineProposal
        ?'<div class="message"><b>'+esc(t('common.qrWindowTitle'))+'</b> '+proposalDays+' '+esc(t('common.qrWindowInfo'))+'</div>'
        :'';
      const regularizationNote=r.RegularizacionDisponible
        ? '<div class="message"><b>Regularización acreditada por el propietario.</b> Se puede resolver manualmente con la acción Regularización. No se ha cerrado automáticamente.</div>'
        : '';
      const attributionNote=r.ViviendaAtribuidaManualmente
        ? '<div class="message"><b>Vivienda atribuida manualmente con posterioridad.</b> La incidencia cuenta en el índice de esta vivienda y en el índice conjunto de su propietario actual. No identifica al responsable en la fecha del hecho.</div>'
        : r.ViviendaAtribuidaPosteriormente
        ? '<div class="message"><b>Vivienda atribuida posteriormente por matrícula.</b> La incidencia cuenta en el índice de esta vivienda y en el índice conjunto de su propietario actual. No identifica al responsable en la fecha del hecho.</div>'
        : r.AsociacionActualNoHistorica
          ? '<div class="message"><b>Coincidencia actual de matrícula y vivienda.</b> La vivienda se muestra como referencia para revisar el expediente. No modifica la vivienda ni el propietario atribuidos en la fecha de la incidencia ni sus puntuaciones.</div>'
          : '';
      const identificationMethod=r.OrigenControl==='QR'?'QR':(r.Tipo==='QR no presentado'?'Matrícula · QR no presentado':'Matrícula');
      const observedIncidentPlate=r.MatriculaObservada||r.MatriculaInfraccion||r.MatriculaHabitualOrigen||r.MatriculaHabitualVehiculo||'';
      const qrAssociatedPlate=r.OrigenControl==='QR'?(r.MatriculaAutorizada||r.MatriculaRelacionada||''):'';
      const technicalItems=[
        ['Método de identificación',identificationMethod],
        ['Matrícula observada',observedIncidentPlate],
        ['Matrícula asociada al QR',qrAssociatedPlate],
        ['Causa',r.Causa||''],
        ['Situación detectada',r.EstadoOrigen||r.Situacion||''],
        ['Vehículo vinculado',linked?(r.MatriculaHabitualVehiculo||r.MatriculaHabitualOrigen||r.MatriculaAutorizada||''):(r.ID_VehiculoRegularizado?'Coincidencia actual (sin atribución histórica): '+r.MatriculaRegularizada:r.EstadoAsociacionPosterior?.startsWith('Revisión manual')?r.EstadoAsociacionPosterior:'')],
        ['Tipo vehículo',linked?(isMoto?'Moto':r.TipoVehiculo||r.TipoVehiculoOrigen||'Vehículo'):''],
        ['Estado actual',linked?r.EstadoVehiculo||'':''],
        ['Estado al crear',linked?r.EstadoVehiculoOrigen||'':''],
        ['Slot origen',linked&&!isMoto?r.SlotOrigen||'':''],
        ['Slot actual',linked&&!isMoto?(r.Slot||r.SlotActual||''):''],
        ['QR al crear',linked&&!isMoto?r.QREstadoOrigen||'':''],
        ['QR actual',linked&&!isMoto?r.EstadoQR||'':'']
      ].filter(([label,v])=>meaningful(v)&&!['Método de identificación','Matrícula observada','Tipo vehículo','Estado actual','Estado al crear','Estado al registrar','QR al crear','QR al registrar','QR actual','Slot actual','Situación detectada'].includes(label));
      if(r.Tipo==='Vehículo inmovilizado / posible abandono'){
        technicalItems.push(['ITV vencida',r.ITV_Vencida||'No verificado'],['Fuga / pérdida',r.FugaLiquidos||'No']);
      }
      const technicalHtml=technicalItems.length?`<details class="incident-technical"><summary>Datos técnicos <span>${technicalItems.length}</span></summary><div class="incident-technical-grid">${technicalItems.map(([k,v])=>`<div><small>${esc(k)}</small><b>${esc(v)}</b></div>`).join('')}</div></details>`:'';
      const followupsHtml=(r.Seguimientos||[]).length?`<section class="incident-detail-section incident-timeline"><div class="incident-section-title"><div><span class="eyebrow">EVOLUCIÓN</span><h4>Seguimientos</h4></div><span class="count">${esc((r.Seguimientos||[]).length)}</span></div>${(r.Seguimientos||[]).map(x=>{const eventCount=eventFollowupCount(x),related=eventFollowupRelated(x),actor=x.NombreUsuario||x.Usuario||'Usuario técnico / ROOT';return `<article class="incident-followup"><div class="incident-followup-head"><div><b>Intento ${esc(x.NumeroIntento||'')}</b><span>${esc(shortDateTime(x.FechaHora))}</span></div>${canSeeActors?`<span class="incident-actor">Registrado por ${esc(actor)}</span>`:''}</div><div class="incident-followup-meta">${x.Situacion?`<div><small>Situación</small><b>${esc(x.Situacion)}</b></div>`:''}${x.MatriculaObservada?`<div><small>Matrícula observada</small><b>${esc(x.MatriculaObservada)}</b></div>`:''}${x.MatriculaAutorizada?`<div><small>Matrícula QR</small><b>${esc(x.MatriculaAutorizada)}</b></div>`:''}</div>${eventCount>1?`<div class="subtle"><b>Evento vinculado:</b> ${esc(eventCount)} incidencias en este intento</div>`:''}${related.length?`<div class="subtle"><b>Relacionadas:</b> ${esc(related.join(' · '))}</div>`:''}${x.Observacion?`<div class="incident-narrative">${esc(x.Observacion)}</div>`:''}${incidentEvidenceLinks(x,'Evidencia seguimiento')}</article>`}).join('')}</section>`:'';
      const auditHtml=canSeeActors?`<div class="incident-audit-line"><span><b>Registrada por:</b> ${esc(r.NombreUsuario||r.Usuario||'Usuario técnico / ROOT')}</span><span>${esc(shortDateTime(r.FechaHora))}</span></div>`:'';
      const resolutionHtml=r.Estado==='Cerrada'?`<section class="incident-resolution"><div class="incident-resolution-head"><div><span class="eyebrow">RESOLUCIÓN</span><h4>${esc(r.AccionCierre||'Sin actuación')}</h4></div><span class="status">Cerrada</span></div><div class="incident-resolution-meta"><div><small>Fecha y hora</small><b>${esc(shortDateTime(r.FechaCierre))}</b></div>${canSeeActors?`<div><small>Cerrada por</small><b>${esc(r.NombreUsuarioCierre||r.UsuarioCierre||'Usuario técnico / ROOT')}</b></div>`:''}</div>${r.ComentarioCierre?`<div class="incident-narrative">${esc(r.ComentarioCierre)}</div>`:''}</section>`:'';
      host.innerHTML=`<section class="card detail-panel incident-detail-v2 parking-official-case parking-case-v4">
        <style>
/* parking-real-ux-v4: styles scoped to the administrative case, not the whole application */
.parking-case-v4{--case-green:#155e4c;--case-ink:#19352e;--case-line:#e1e9e5;--case-muted:#61756f;padding:0!important;overflow:hidden;background:#fbfcfb!important}
.parking-case-v4 .parking-case-hero{background:linear-gradient(115deg,#145846,#237c62);padding:23px 25px 21px;color:#fff;display:flex;justify-content:space-between;gap:16px;align-items:flex-start}
.parking-case-v4 .parking-case-hero small,.parking-case-v4 .parking-case-hero .eyebrow{color:#cceadf!important;font-size:10px;letter-spacing:.095em;font-weight:750}
.parking-case-v4 .parking-case-hero h3{color:#fff!important;font-size:21px!important;line-height:1.25;margin:8px 0 10px!important}
.parking-case-v4 .parking-case-hero .status{display:inline-block;background:#effbf4;color:#1c644d;border-radius:6px;padding:4px 9px;font-size:12px}
.parking-case-v4 .parking-case-hero .incident-priority{background:#fff2d1;color:#684800;padding:4px 9px;border-radius:6px}
.parking-case-v4 .parking-case-hero .incident-header-status{display:flex;flex-wrap:wrap;align-items:center;gap:9px;color:#e1f6ed;font-size:12px}
.parking-case-v4 .parking-case-hero .actions,.parking-case-v4 .parking-case-hero .parking-case-hero-actions{display:flex;gap:7px;flex-wrap:wrap;justify-content:flex-end;align-items:center}
.parking-case-v4 .parking-case-hero button{background:#e7f5ef!important;border-color:transparent!important;color:#145846!important;white-space:nowrap}
.parking-case-v4 .parking-case-hero button:not(.secondary){background:#fff!important;color:#114c3a!important}
.parking-case-v4 .parking-case-hero .parking-case-hero-title{min-width:0}
.parking-case-v4 .parking-case-hero .parking-case-hero-code{font-size:11px;color:#ddf4e9;margin-top:7px;overflow-wrap:anywhere}
.parking-case-v4 .parking-case-inner{padding:23px;display:grid;gap:16px}
.parking-case-v4 .parking-case-overview{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.parking-case-v4 .parking-case-overview>div{background:#edf6f1;border:1px solid #d7e9e0;border-radius:10px;padding:11px 13px;min-width:0}
.parking-case-v4 .parking-case-overview small{display:block;color:#628175;font-size:10px;margin-bottom:4px}
.parking-case-v4 .parking-case-overview b{color:#123d2f;font-size:13px;overflow-wrap:anywhere}
.parking-case-v4 .parking-case-columns{display:grid;grid-template-columns:minmax(0,1.26fr) minmax(0,.94fr);gap:16px;align-items:start}
.parking-case-v4 .parking-case-column{min-width:0;display:grid;gap:15px;align-content:start}
.parking-case-v4 .parking-case-section{border:1px solid var(--case-line);background:white;border-radius:12px;padding:16px;min-width:0;margin:0!important}
.parking-case-v4 .parking-case-section>h4,.parking-case-v4 .parking-case-section .incident-section-title h4{color:var(--case-ink);font-weight:750;font-size:13px;margin:0 0 12px!important}
.parking-case-v4 .parking-case-section .incident-section-title{margin:0 0 10px}
.parking-case-v4 .parking-case-section .details,.parking-case-v4 .parking-case-section .incident-primary-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
.parking-case-v4 .parking-case-section .details>div,.parking-case-v4 .parking-case-section .incident-primary-grid>div{background:#f6f9f7;border:1px solid #eef2ef;border-radius:8px;padding:10px 11px;min-width:0}
.parking-case-v4 .parking-case-section small{display:block;font-size:10px;color:var(--case-muted);margin-bottom:5px}
.parking-case-v4 .parking-case-section b{display:block;font-size:12px;line-height:1.4;overflow-wrap:anywhere}
.parking-case-v4 .parking-case-section .incident-narrative{padding:12px;background:#f7faf8;border-radius:8px;margin:0 0 12px;line-height:1.5}
.parking-case-v4 .parking-case-section .incident-technical{margin:0;border:0;background:transparent}
.parking-case-v4 .parking-case-section .incident-technical-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.parking-case-v4 .parking-case-score{min-width:0}.parking-case-v4 .parking-case-score>.card{margin:0!important}
.parking-case-v4 .parking-case-score #incident-compliance-panel,.parking-case-v4 .parking-case-score #incident-compliance-detail-panel{margin:0!important}
.parking-case-v4 .parking-case-score .card,.parking-case-v4 .parking-case-history .card{box-shadow:none;border:1px solid var(--case-line);border-radius:12px;margin:0!important}
.parking-case-v4 .parking-case-history .request-case-section{margin:0!important}
.parking-case-v4 .parking-case-followups .incident-timeline,.parking-case-v4 .parking-case-resolution .incident-resolution{margin:0}
.parking-case-v4 .parking-case-decision{border:1px solid #b9dace;background:#f0faf5;border-radius:12px;padding:15px}
.parking-case-v4 .parking-case-decision .actions{margin-top:12px}
.parking-case-v4 .parking-case-audit{font-size:12px}
@media(max-width:840px){.parking-case-v4 .parking-case-columns{grid-template-columns:1fr}.parking-case-v4 .parking-case-hero{flex-direction:column}.parking-case-v4 .parking-case-hero .actions,.parking-case-v4 .parking-case-hero .parking-case-hero-actions{justify-content:flex-start}}
@media(max-width:560px){.parking-case-v4 .parking-case-inner{padding:12px}.parking-case-v4 .parking-case-hero{padding:16px}.parking-case-v4 .parking-case-hero h3{font-size:18px!important}.parking-case-v4 .parking-case-overview{grid-template-columns:1fr}.parking-case-v4 .parking-case-section .details,.parking-case-v4 .parking-case-section .incident-primary-grid,.parking-case-v4 .parking-case-section .incident-technical-grid{grid-template-columns:1fr}}
/* v6 - information density: current essentials visible, full history in native disclosure */
.parking-case-v4 .parking-case-compact{gap:12px}
.parking-case-v4 .parking-case-extra{padding:11px 14px!important}
.parking-case-v4 .parking-case-extra>summary{cursor:pointer;font-size:12px;font-weight:700;color:#27594b}
.parking-case-v4 .parking-case-extra[open]>summary{margin-bottom:12px}
.parking-case-v4 .parking-case-inline-extra{border-top:1px solid #e8efeb;margin-top:12px;padding-top:12px}
.parking-case-v4 .parking-case-inline-extra .incident-primary-grid{margin-top:10px}
.parking-case-v4 .parking-case-overview{gap:8px}
</style>
        <header class="parking-case-hero">
          <div class="parking-case-hero-title"><small>${esc(appDisplayName()||'Parking Comunidad')} · EXPEDIENTE DE INCIDENCIA</small>
            <h3>${esc(r.Tipo)} · ${esc(incidentPlate(r))}</h3>
            <div class="incident-header-status"><span class="status ${r.Estado==='Cerrada'?'':'bad'}">${esc(r.Estado||'Abierta')}</span>
              <span class="incident-priority ${String(r.Prioridad||'Normal').toLowerCase()}">${esc(r.Prioridad||'Normal')}</span>
              <span>${esc(r.Intentos||1)} intento${Number(r.Intentos||1)===1?'':'s'}</span></div>
            <div class="parking-case-hero-code" title="${esc(r.ID_Incidencia||'')}">${esc(r.ID_Incidencia?'INC-'+String(r.ID_Incidencia).slice(-8).toUpperCase():'')}</div>
          </div>${topActions}
        </header>
        <div class="parking-case-inner parking-case-compact">
          <div class="parking-case-overview">
            <div><small>Vivienda</small><b>${esc(incidentHouse(r))}</b></div>
            <div><small>Fecha de registro</small><b>${esc(shortDateTime(r.FechaHora))}</b></div>
            <div><small>Vehículo</small><b>${esc(incidentPlate(r))} · ${esc(linked?r.EstadoVehiculo||'No informado':r.ID_VehiculoRegularizado?'Coincidencia actual · '+r.EstadoVehiculoRegularizado:r.EstadoAsociacionPosterior?.startsWith('Revisión manual')?'Revisión manual':'No informado')}</b></div>
          </div>
          <div class="parking-case-columns">
            <div class="parking-case-column parking-case-main">
              <details class="parking-case-section parking-case-extra">
                <summary>Identificación y origen</summary>
                <div class="incident-primary-grid">
                  <div><small>Identificación</small><b>${esc(identificationMethod)}</b></div>
                  <div><small>Origen</small><b>${esc(r.OrigenControl||'Manual')}</b></div>
                  ${r.Situacion?`<div><small>Situación</small><b>${esc(r.Situacion)}</b></div>`:''}
                </div>
              </details>
              <section class="parking-case-section">        <section class="incident-detail-section">
          <div class="incident-section-title"><div><span class="eyebrow">REGISTRO INICIAL</span><h4>Hechos registrados</h4></div></div>
          <div class="incident-narrative">${esc(r.Descripcion||'Sin descripción.')}</div>
          ${deadlineNote}${regularizationNote}${attributionNote}${relationHtml}${linkedHtml}
          ${r.MatriculaAutorizada&&['QR no corresponde con matrícula','Uso indebido','Acceso no autorizado'].includes(r.Tipo)&&r.OrigenControl==='QR'?`<div class="subtle"><b>Matrícula asociada al QR:</b> ${esc(r.MatriculaAutorizada)}</div>`:''}
          <div class="incident-evidence-section">
            <div class="incident-section-title compact"><h4>Evidencias iniciales</h4></div>
            <div class="incident-main-evidence">${incidentEvidenceLinks(r,'Evidencia inicial')}</div>
          </div>
        </section>
</section>
              <div class="parking-case-followups">${followupsHtml}</div>
              <div class="parking-case-resolution">${resolutionHtml}</div>
            </div>
            <aside class="parking-case-column parking-case-side">
              <section class="parking-case-section">
                <h4>Estado actual del vehículo</h4>
                <div class="incident-primary-grid">
                  <div><small>Tipo de vehículo</small><b>${esc(linked?(isMoto?'Moto':r.TipoVehiculo||r.TipoVehiculoOrigen||'No informado'):'No informado')}</b></div>
                  <div><small>Estado actual</small><b>${esc(linked?r.EstadoVehiculo||'No informado':'No informado')}</b></div>
                  ${!isMoto&&linked&&r.EstadoQR?`<div><small>QR actual</small><b>${esc(r.EstadoQR)}</b></div>`:''}
                  ${!isMoto&&linked&&(r.Slot||r.SlotActual)?`<div><small>Slot actual</small><b>${esc(r.Slot||r.SlotActual)}</b></div>`:''}
                </div>
                <details class="parking-case-extra parking-case-inline-extra">
                  <summary>Datos originales del vehículo</summary>
                  <div class="incident-primary-grid">
                    <div><small>Estado al registrar</small><b>${esc(r.EstadoVehiculoOrigen||'No informado')}</b></div>
                    ${!isMoto?`<div><small>QR al registrar</small><b>${esc(r.QREstadoOrigen||'No informado')}</b></div>`:''}
                    ${!isMoto&&r.SlotOrigen?`<div><small>Slot origen</small><b>${esc(r.SlotOrigen)}</b></div>`:''}
                    ${qrAssociatedPlate?`<div><small>Matrícula asociada al QR</small><b>${esc(qrAssociatedPlate)}</b></div>`:''}
                  </div>
                </details>
              </section>
              ${auditHtml}
              ${technicalHtml?`<section class="parking-case-section">${technicalHtml}</section>`:""}
              <div class="parking-case-score">${parkingCompliancePanel(r,rows).replace('id="incident-compliance-panel"','id="incident-compliance-detail-panel"')}</div>
            </aside>
          </div>
          <div id="incident-close-editor"></div>
        </div>
      </section>`;
      const rootMaintenance=$('#inc-root-maintenance');
      if(rootMaintenance)rootMaintenance.onclick=()=>{
        if(state.user?.IsRoot===true||hasUiRole('ADMIN'))openRootMaintenance(r);
      };
      $('#inc-detail-close').onclick=()=>{host.innerHTML='';const editor=$('#incident-editor');if(editor)editor.innerHTML='';};const pdfBtn=$('#inc-detail-pdf');if(pdfBtn)pdfBtn.onclick=async()=>{busy(pdfBtn);try{await openIncidentPdfForRow(r,recordHousingLabel(r,h));toast(r.Estado==='Cerrada'?'PDF oficial descargado.':'PDF generado.')}catch(e){toast(e.message||'No se pudo generar el PDF.',true)}finally{busy(pdfBtn,false)}};document.querySelectorAll('.inc-linked').forEach(b=>b.onclick=()=>detail(rows.find(x=>x.ID_Incidencia===b.dataset.id)));
      // DOC-01: official closed reports are only prepared from sealed server snapshots.
      const officialPdf=$('#inc-detail-official-pdf');
      if(officialPdf)officialPdf.onclick=async()=>{
        busy(officialPdf);
        try{
          let result=await call('downloadIncidentPdf',{id:r.ID_Incidencia});
          if(result?.missing){
            if(!(state.user?.IsRoot===true||hasUiRole('ADMIN')))
              throw new Error('El PDF oficial no está disponible. Contacta con administración.');
            await call('prepareOfficialPdf',{id:r.ID_Incidencia});
            result=await call('downloadIncidentPdf',{id:r.ID_Incidencia});
          }
          if(result?.missing||!result?.url)throw new Error('PDF oficial pendiente de revisión.');
          await downloadIncidentPdfFile(result.url,r);
        }catch(e){toast(e.message||'No se pudo descargar el PDF oficial.',true)}
        finally{busy(officialPdf,false)}
      };
      const close=$('#inc-detail-close-case');
      if(close)close.onclick=()=>{
        $('#incident-close-editor').innerHTML=`<form class="form" id="incident-close-form" style="margin-top:1rem"><div class="field"><label>Acción realizada</label><select name="AccionCierre" id="incident-close-action" required><option value="">Selecciona una acción</option>${actions.map(x=>`<option value="${esc(x)}">${esc(actionLabel(x))}</option>`).join('')}</select></div><div class="field wide"><label>Comentario de cierre</label><textarea name="ComentarioCierre" placeholder="Qué se hizo, contacto con propietario, observaciones..." required></textarea></div><div class="message wide" id="incident-action-help"></div><div class="wide actions"><button>CONFIRMAR Y CERRAR</button><button type="button" class="secondary" id="cancel-close-inc">Cancelar</button></div></form>`;
        const actionSel=$('#incident-close-action'),help=$('#incident-action-help');
        const refreshAction=()=>{const a=actionSel.value;const mismatch=r.Tipo==='QR no corresponde con matrícula';const messages={'Revocar QR':mismatch?`Se revocará el QR presentado, perteneciente a ${qrOwnerPlate}. El vehículo observado ${observedPlate} no cambia de estado.`:'El QR quedará revocado. El vehículo seguirá activo.','Renovar QR':'El QR anterior quedará invalidado y se generará uno nuevo.','Suspender vehículo':mismatch?`Se suspenderá el vehículo observado ${observedPlate}. El QR presentado de ${qrOwnerPlate} no se modifica.`:(isMoto?'La moto quedará suspendida.':'El vehículo quedará suspendido, liberará su slot y quedará sin QR asignado.'),'Dar de baja':isMoto?'La moto quedará dada de baja.':'El vehículo quedará dado de baja, liberará el slot y quedará sin QR asignado.','Mantener suspensión':mismatch?`La incidencia se cerrará manteniendo suspendido el vehículo observado ${observedPlate}.`:'La incidencia se cerrará manteniendo el vehículo suspendido.','Aviso al propietario':'Se registrará que se realizó un aviso. Esta acción no envía automáticamente un email ni una notificación.','Datos corregidos':'Se registrará que los datos fueron corregidos. Esta acción no modifica automáticamente la ficha del vehículo o vivienda.'};help.textContent=messages[a]||'La incidencia se cerrará con la acción seleccionada.'};
        const updateCompliancePreview=action=>{const panel=$('#incident-compliance-detail-panel');if(panel)panel.outerHTML=parkingCompliancePanel(r,rows,action?{action}:{}).replace('id="incident-compliance-panel"','id="incident-compliance-detail-panel"')};
        actionSel.onchange=()=>{refreshAction();updateCompliancePreview(actionSel.value)};refreshAction();
        $('#cancel-close-inc').onclick=()=>{$('#incident-close-editor').innerHTML='';updateCompliancePreview('')};
        $('#incident-close-form').onsubmit=async e=>{e.preventDefault();const data=Object.fromEntries(new FormData(e.target)),action=data.AccionCierre;if(!action){toast('Selecciona la acción realizada.',true);return}if(!data.ComentarioCierre?.trim()){toast('El comentario de cierre es obligatorio.',true);return}const mutating=['Revocar QR','Suspender vehículo'].includes(action),mismatch=r.Tipo==='QR no corresponde con matrícula',effects={'Revocar QR':mismatch?`Se revocará únicamente el QR presentado de ${qrOwnerPlate}.`:'El vehículo seguirá activo y su QR quedará revocado.','Renovar QR':'Se invalidará el QR anterior y se generará uno nuevo.','Suspender vehículo':mismatch?`Se suspenderá únicamente el vehículo observado ${observedPlate}.`:(isMoto?'La moto quedará suspendida.':'El vehículo quedará suspendido, liberará su slot y quedará sin QR asignado.'),'Dar de baja':isMoto?'La moto quedará de baja.':'El vehículo quedará de baja, liberará el slot y quedará sin QR asignado.'},target=action==='Revocar QR'&&mismatch?qrOwnerPlate:observedPlate;if(mutating&&!confirm(`${actionLabel(action)}.\n\n${effects[action]||''}\n\nObjetivo: ${target}.\n\n¿Confirmar y cerrar la incidencia?`))return;const b=e.submitter;busy(b);try{await call('closeIncident',Object.assign({id:r.ID_Incidencia},data));
      // DOC-01: render the frozen official PDF on the server, not from mutable browser state.
      toast('Incidencia cerrada. Preparando informe oficial.');
      try{
        const prepared=await call('prepareOfficialPdf',{id:r.ID_Incidencia});
        toast(prepared?.ok===true?'Informe oficial de cierre preparado.':'PDF oficial pendiente de revisión.');
      }catch(pdfError){
        console.warn('Preparación del PDF oficial pendiente:',pdfError);
        toast('Cierre guardado, pero falta preparar el PDF oficial. Revisión requerida.',true);
      }
      invalidateClientParkingData();incidents()}catch(x){toast(x.message,true);busy(b,false)}};
      };
      host.scrollIntoView({behavior:'smooth',block:'start'});
    };
    const dossierIncidentItem=(r,closed)=>{const rel=relationCount(r),when=lastActivity(r)||r.FechaHora;return `<article class="incident-dossier-item ${closed?'is-closed':''}"><div class="incident-dossier-item-main"><div class="incident-dossier-item-title"><b>${esc(incidentPlate(r))}</b><strong class="incident-dossier-item-type">${esc(r.Tipo||'Incidencia')}</strong>${r.Situacion?`<span>${esc(r.Situacion)}</span>`:''}</div><div class="incident-dossier-item-meta"><span class="incident-priority ${String(r.Prioridad||'Normal').toLowerCase()}">${esc(r.Prioridad||'Normal')}</span><span>${esc(r.Intentos||1)} intento(s)</span><span>${esc(shortDateTime(when))}</span>${rel?`<span>${rel} relacionado(s)</span>`:''}</div>${r.Descripcion?`<div class="subtle incident-dossier-description">${esc(r.Descripcion)}</div>`:''}</div><button type="button" class="secondary inc-dossier-incident" data-id="${esc(r.ID_Incidencia)}">Ver detalle</button></article>`};
    const showDossier=key=>{
      const items=rowsForDossier(key).sort((a,b)=>activityTs(b)-activityTs(a)),host=$('#incident-dossier');if(!items.length){host.innerHTML='';return}
      const current=items[0],plate=incidentPlate(current),house=incidentHouse(current),dossierTitle=groupByOwner?(key==='OWNER:UNASSIGNED'?'Vivienda sin propietario actual':housingMap[current.ID_Vivienda]?.Propietario||'Propietario actual sin nombre'):groupByHousing?(key==='HOUSING:unassigned'?'Vivienda sin identificar':house):plate,dossierSubtitle=groupByOwner?`${new Set(items.map(r=>r.ID_Vivienda).filter(Boolean)).size} vivienda(s) vinculada(s)`:groupByHousing?`${new Set(items.map(incidentPlate).filter(p=>p!=='SIN MATRÍCULA')).size} matrícula(s) vinculada(s)`:(house||'Sin vivienda asociada'),open=items.filter(r=>r.Estado!=='Cerrada'),closed=items.filter(r=>r.Estado==='Cerrada'),attempts=open.reduce((n,r)=>n+Number(r.Intentos||1),0),relations=[...new Set(items.flatMap(r=>incidentRelatedPlatesClient(r,incidentRelatedCasesClient(r,rows),incidentPlate)))],vehicleState=current.EstadoVehiculo||current.EstadoVehiculoOrigen||'';
      host.innerHTML=`<section class="card incident-dossier-detail"><div class="head"><div><div class="eyebrow">EXPEDIENTE</div><h2>${esc(dossierTitle)}</h2><div class="muted">${esc(dossierSubtitle)}${!groupByOwner&&!groupByHousing&&vehicleState?` · Estado del vehículo: ${esc(vehicleState)}`:''}</div></div><button type="button" class="secondary" id="incident-dossier-close">Cerrar expediente</button></div><div class="incident-dossier-metrics"><div><b>${open.length}</b><span>Abiertas</span></div><div><b>${attempts}</b><span>Intentos abiertos</span></div><div><b>${closed.length}</b><span>Resueltas</span></div><div><b>${relations.length}</b><span>Relacionados</span></div></div>${relations.length?`<div class="message incident-dossier-relations"><b>Vehículos relacionados:</b> ${relations.map(x=>`<span>${esc(x)}</span>`).join(' · ')}</div>`:''}<div class="incident-dossier-section"><div class="incident-dossier-section-head"><h3>Incidencias abiertas</h3><span>${open.length}</span></div>${open.length?open.map(r=>dossierIncidentItem(r,false)).join(''):'<div class="empty compact-empty">No hay incidencias abiertas.</div>'}</div><div class="incident-dossier-section"><div class="incident-dossier-section-head"><h3>Histórico resuelto</h3><span>${closed.length}</span></div>${closed.length?closed.slice(0,8).map(r=>dossierIncidentItem(r,true)).join(''):'<div class="empty compact-empty">No hay incidencias resueltas.</div>'}${closed.length>8?`<div class="subtle">Se muestran las 8 más recientes de ${closed.length}.</div>`:''}</div></section>`;
      $('#incident-dossier-close').onclick=()=>host.innerHTML='';document.querySelectorAll('.inc-dossier-incident').forEach(b=>b.onclick=()=>{const target=rows.find(r=>r.ID_Incidencia===b.dataset.id);if(target)detail(target)});host.scrollIntoView({behavior:'smooth',block:'start'});
    };
    // F06.2: this does NOT create candidates or close incidents. SQL already
    // determines RegularizacionDisponible through incident_can_regularize.
    const renderRegularizationReview=()=>{
      if(!hasUiRole('ADMIN'))return;
      const status=$('#incident-regularization-status'),host=$('#incident-regularization-list');
      if(!status||!host)return;
      const active=String(state.cache.bootstrap?.settings?.IncidenciaPlazoPropuestaActiva)==='true';
      if(!active){
        status.textContent='Bandeja desactivada en Configuración → Identidad. Las reglas de cierre automático permanecen independientes.';
        host.innerHTML='';
        return;
      }
      const proposals=parkingVerifiedRegularizationProposals(rows);
      const unavailable=rows.some(r=>r.RegularizacionEstadoConsulta==='NO_DISPONIBLE');
      status.textContent=proposals.length+' propuesta(s) con evidencia acreditada en esta consulta.'+
        (unavailable?' Parte de la elegibilidad no pudo verificarse; esos casos están excluidos.':'')+
        ' Los avisos de plazo QR no constituyen una propuesta acreditada.';
      host.innerHTML=proposals.length
        ?'<div class="incident-review-items" style="display:grid;gap:.5rem">'+proposals.map(r=>
          '<div class="message" style="display:flex;align-items:center;justify-content:space-between;gap:.75rem;flex-wrap:wrap">'+
          '<div><b>'+esc(incidentPlate(r))+'</b> · '+esc(incidentHouse(r))+
          '<div class="subtle">'+esc(r.RegularizacionMotivo||'Coincidencia validada por el backend')+'</div>'+
          '<div class="subtle">La evidencia no modifica el hecho original ni el puntaje hasta que se confirme un cierre.</div></div>'+
          '<button type="button" class="secondary inc-review-proposal" data-id="'+esc(r.ID_Incidencia)+'">Revisar expediente</button></div>'
        ).join('')+'</div>'
        :'<p class="muted">No hay expedientes con elegibilidad verificada para revisar.</p>';
      host.querySelectorAll('.inc-review-proposal').forEach(button=>button.onclick=()=>{
        // Reopen the existing details and the existing audited close action;
        // never call closeIncident directly from the proposal inbox.
        const row=rows.find(item=>item.ID_Incidencia===button.dataset.id);
        if(row&&parkingVerifiedRegularizationProposals([row]).length===1)detail(row);
      });
    };
    const renderSummary=()=>{const open=rows.filter(r=>r.Estado!=='Cerrada'),critical=open.filter(r=>String(r.Prioridad||'').toLowerCase()==='crítica'),vehicleKeys=new Set(open.map(incidentPlate).filter(x=>x!=='SIN MATRÍCULA')),attempts=open.reduce((n,r)=>n+Number(r.Intentos||1),0);$('#inc-stat-open').textContent=open.length;$('#inc-stat-critical').textContent=critical.length;$('#inc-stat-vehicles').textContent=vehicleKeys.size;$('#inc-stat-attempts').textContent=attempts};
    const renderDossiers=list=>{
      const grouped=new Map();list.forEach(r=>{const key=dossierKey(r);if(!grouped.has(key))grouped.set(key,[]);grouped.get(key).push(r)});
      const groups=[...grouped.entries()].map(([key,items])=>{const all=rowsForDossier(key),openAll=all.filter(r=>r.Estado!=='Cerrada'),latest=all.slice().sort((a,b)=>activityTs(b)-activityTs(a))[0]||items[0],rank=Math.max(0,...openAll.map(r=>priorityRank(r.Prioridad)));const score=(groupByOwner?!!currentIncidentOwner(latest):groupByHousing?!!latest.ID_Vivienda:false)?parkingScore(all,{rules:parkingComplianceActiveRules()}).score:null,openAttempts=[...new Map(openAll.map(r=>[r.ID_Incidencia,r])).values()].reduce((n,r)=>n+Math.max(1,Number(r.Intentos)||1),0);return {key,items,all,openAll,latest,rank,score,openAttempts}}).sort((a,b)=>!groupByOwner&&!groupByHousing?(b.openAttempts-a.openAttempts||b.all.length-a.all.length||activityTs(b.latest)-activityTs(a.latest)):(Number(a.score===null)-Number(b.score===null)||(a.score??0)-(b.score??0)||b.openAll.length-a.openAll.length||activityTs(b.latest)-activityTs(a.latest)));
      const pages=Math.max(1,Math.ceil(groups.length/PAGE_SIZE));page=Math.min(page,pages);const slice=groups.slice((page-1)*PAGE_SIZE,page*PAGE_SIZE);$('#incident-count').textContent=`${groups.length} expediente${groups.length===1?'':'s'} · ${list.length} incidencia${list.length===1?'':'s'}`;
      $('#incident-dossier-list').innerHTML=slice.map(g=>{const plate=incidentPlate(g.latest),house=incidentHouse(g.latest),owner=g.key==='OWNER:UNASSIGNED'?'Vivienda sin propietario actual':housingMap[g.latest.ID_Vivienda]?.Propietario||'Propietario actual sin nombre',attempts=g.openAll.reduce((n,r)=>n+Number(r.Intentos||1),0),relations=[...new Set(g.all.flatMap(r=>incidentRelatedPlatesClient(r,incidentRelatedCasesClient(r,rows),incidentPlate)))],openTypes=[...new Set(g.openAll.map(r=>r.Tipo+(r.Situacion?` · ${r.Situacion}`:'')))],critical=g.openAll.some(r=>priorityRank(r.Prioridad)===4),last=lastActivity(g.latest),title=groupByOwner?owner:groupByHousing?(g.key==='HOUSING:unassigned'?'Vivienda sin identificar':house):plate,subtitle=groupByOwner?`${new Set(g.all.map(r=>r.ID_Vivienda).filter(Boolean)).size} vivienda(s) vinculada(s)`:house||'Sin vivienda asociada';return `<article class="card incident-dossier-card ${critical?'has-critical':''}"><div class="incident-dossier-card-main"><div class="incident-dossier-card-title"><div><b class="incident-dossier-plate">${esc(title)}</b><span class="subtle">${esc(subtitle)}</span></div><div class="incident-dossier-status">${critical?'<span class="incident-priority crítica">Crítica</span>':''}<span class="status ${g.openAll.length?'bad':''}">${g.openAll.length} abierta${g.openAll.length===1?'':'s'}</span></div></div><div class="incident-dossier-card-metrics"><span><b>${groupByOwner||groupByHousing?(g.score===null?'No evaluable':g.score+'/100'):g.openAttempts}</b> ${groupByOwner||groupByHousing?'índice de cumplimiento':'intentos abiertos'}</span><span><b>${attempts}</b> intentos abiertos</span><span><b>${relations.length}</b> relacionados</span><span>Última actividad <b>${esc(shortDateTime(last))}</b></span></div><div class="incident-dossier-tags">${openTypes.slice(0,3).map(x=>`<span>${esc(x)}</span>`).join('')}${openTypes.length>3?`<span>+${openTypes.length-3}</span>`:''}</div></div><div class="incident-dossier-card-action"><button type="button" class="secondary inc-open-dossier" data-key="${esc(g.key)}">Ver expediente</button></div></article>`}).join('')||'<div class="card empty">No hay expedientes que coincidan con los filtros.</div>';
      $('#incident-pager').innerHTML=pagerHtml('incident',page,groups.length);document.querySelectorAll('.inc-open-dossier').forEach(b=>b.onclick=()=>showDossier(b.dataset.key));const prev=$('#incident-prev'),next=$('#incident-next');if(prev)prev.onclick=()=>{page--;render()};if(next)next.onclick=()=>{page++;render()};
    };
    const bulkSelection=new Set();
    const bulkEnabled=hasUiRole('ADMIN');
    const bulkButton=$('#incident-bulk-download');
    const collageButton=$('#incident-unregistered-collage');
    // Collage always includes every OPEN unregistered vehicle incident in this authorized community.
    // Existing table filters and bulk ZIP selection do not affect its contents.
    const collageCandidates=()=>rows.filter(row=>row.Tipo==='Matrícula no registrada'&&row.Estado==='Abierta'&&unregisteredCollageItems([row]).length>0);
    const bulkSelectedRows=()=>rows.filter(r=>bulkSelection.has(String(r.ID_Incidencia)));
    function updateBulkControls(filteredRows){
      if(!bulkEnabled||!bulkButton)return;
      const available=new Set(filteredRows.map(r=>String(r.ID_Incidencia)));
      const count=[...bulkSelection].filter(id=>available.has(id)).length;
      bulkButton.textContent=`Descargar ZIP (${count})`;
      bulkButton.disabled=!count;
      if(collageButton){
        const eligible=collageCandidates();
        collageButton.disabled=!eligible.length;
        collageButton.textContent='Descargar collage ('+eligible.length+')';
      }
      const selectedVisible=$('#incident-select-visible');
      if(selectedVisible){
        const pageIds=filteredRows.slice((page-1)*PAGE_SIZE,page*PAGE_SIZE).map(r=>String(r.ID_Incidencia));
        selectedVisible.checked=!!pageIds.length&&pageIds.every(id=>bulkSelection.has(id));
        selectedVisible.indeterminate=pageIds.some(id=>bulkSelection.has(id))&&!selectedVisible.checked;
      }
    }
    const selectAllFiltered=$('#incident-bulk-select-filtered');
    if(selectAllFiltered)selectAllFiltered.onclick=()=>{
      const available=filtered();
      available.forEach(row=>bulkSelection.add(String(row.ID_Incidencia)));
      render();
    };
    const clearBulk=$('#incident-bulk-clear');
    if(clearBulk)clearBulk.onclick=()=>{bulkSelection.clear();render()};
    // Preview all open unregistered vehicle incidents, regardless of UI filters or ZIP selection.
    if(collageButton)collageButton.onclick=async()=>{
      if(!bulkEnabled)return;
      const source=collageCandidates();
      const items=unregisteredCollageItems(source);
      if(!items.length){toast('No hay fotografías de incidencias abiertas de vehículos no registrados.',true);return}
      const existing=document.getElementById('incident-collage-preview');
      if(existing)existing.remove();
      const overlay=document.createElement('div');
      overlay.id='incident-collage-preview';
      overlay.setAttribute('role','dialog');
      overlay.setAttribute('aria-modal','true');
      overlay.setAttribute('aria-label','Previsualizar collage de vehículos no registrados');
      overlay.style.cssText='position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;padding:1rem';
      overlay.innerHTML=`<section class="card" style="width:min(780px,100%);max-height:90vh;overflow:auto;padding:1rem" role="document">
        <h2>Previsualizar collage</h2>
        <p>${source.length} incidencias · ${new Set(items.map(item=>item.plate)).size} matrículas · ${items.length} fotografías</p>
        <p class="muted">Incluye todas las incidencias abiertas de tipo «Matrícula no registrada» con fotografías, independientemente de los filtros de la tabla.</p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:.75rem;max-height:48vh;overflow:auto">
          ${items.map(item=>`<figure style="margin:0"><img src="${esc(item.url)}" alt="Evidencia ${esc(item.plate)}" loading="lazy" style="width:100%;height:130px;object-fit:contain"><figcaption>${esc(item.plate)} · ${esc(String(item.date).slice(0,10))} · INC ${esc(String(item.incidentId).slice(0,8))}</figcaption></figure>`).join('')}
        </div>
        <div class="actions" style="margin-top:1rem">
          <button type="button" id="incident-collage-confirm">Descargar PDF</button>
          <button type="button" class="secondary" id="incident-collage-cancel">Cancelar</button>
        </div></section>`;
      document.body.appendChild(overlay);
      const previouslyFocused=document.activeElement;
      const close=()=>{overlay.remove();previouslyFocused?.focus?.()};
      const cancel=overlay.querySelector('#incident-collage-cancel');
      cancel.onclick=close;
      overlay.addEventListener('click',event=>{if(event.target===overlay)close()});
      overlay.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();close()}});
      const confirmDownload=overlay.querySelector('#incident-collage-confirm');
      confirmDownload.focus();
      confirmDownload.onclick=async()=>{
        confirmDownload.disabled=true;cancel.disabled=true;
        try{
          const result=await downloadUnregisteredCollage(source,(done,total)=>{
            confirmDownload.textContent='Preparando '+done+'/'+total;
          });
          close();
          toast('Collage descargado: '+result.photos+' fotografías de '+result.vehicles+' matrículas.');
        }catch(error){
          toast(error.message||'No se pudo generar el collage.',true);
          confirmDownload.textContent='Reintentar descarga';
          confirmDownload.disabled=false;cancel.disabled=false;
        }
      };
    };
    if(bulkButton)bulkButton.onclick=async()=>{
      const eligible=new Set(filtered().map(r=>String(r.ID_Incidencia)));
      const selection=bulkSelectedRows().filter(r=>eligible.has(String(r.ID_Incidencia)));
      if(!selection.length)return;
      if(!confirm(`¿Descargar ${selection.length} informes seleccionados en un ZIP?`))return;
      bulkButton.disabled=true;
      try{
        const result=await incidentBulkPdfZip(selection,incidentHouse,(n,total)=>{bulkButton.textContent=`Preparando ${n}/${total}…`});
        saveIncidentBulkZip(result.blob);
        toast(`ZIP preparado: ${result.added} informes; ${result.failed.length} no disponibles.`,!!result.failed.length);
      }catch(error){toast(error.message||'No se pudo descargar el ZIP.',true)}
      finally{updateBulkControls(filtered())}
    };
    const renderList=list=>{
      const pages=Math.max(1,Math.ceil(list.length/PAGE_SIZE));page=Math.min(page,pages);const slice=list.slice((page-1)*PAGE_SIZE,page*PAGE_SIZE);$('#incident-count').textContent=`Mostrando ${slice.length?((page-1)*PAGE_SIZE+1):0}–${Math.min(page*PAGE_SIZE,list.length)} de ${list.length}`;
      $('#incident-body').innerHTML=slice.map(r=>{const plate=incidentPlate(r),house=incidentHouse(r);return `<tr>${bulkEnabled?`<td data-label="Seleccionar"><input type="checkbox" class="incident-bulk-check" data-id="${esc(r.ID_Incidencia)}" ${bulkSelection.has(String(r.ID_Incidencia))?'checked':''} aria-label="Seleccionar incidencia ${esc(r.ID_Incidencia)}"></td>`:''}<td data-label="Fecha">${esc(shortDateTime(r.FechaHora))}</td><td data-label="Último QR">${r.UltimoControlError?'<span class="subtle" title="Consulta de controles fallida">No disponible</span>':r.UltimoQR?esc(shortDateTime(r.UltimoQR)):'—'}</td><td data-label="Última búsqueda">${r.UltimoControlError?'<span class="subtle" title="Consulta de controles fallida">No disponible</span>':r.UltimaBusquedaMatricula?esc(shortDateTime(r.UltimaBusquedaMatricula)):'—'}</td><td data-label="Matrícula"><b>${esc(plate)}</b></td><td data-label="Vivienda">${esc(house)}</td><td data-label="Incidencia"><b>${esc(r.Tipo)}</b>${r.Situacion?`<div class="subtle">Situación: ${esc(r.Situacion)}</div>`:''}${r.Causa?`<div class="subtle">Causa: ${esc(r.Causa)}</div>`:''}</td><td data-label="Prioridad"><span class="incident-priority ${String(r.Prioridad||'Normal').toLowerCase()}">${esc(r.Prioridad||'Normal')}</span></td><td data-label="Intentos"><b>${esc(r.Intentos||1)}</b>${r.UltimoSeguimiento?`<span class="subtle">${esc(shortDateTime(r.UltimoSeguimiento))}</span>`:''}</td><td data-label="Estado"><span class="status ${r.Estado==='Cerrada'?'':'bad'}">${esc(r.Estado||'Abierta')}</span></td><td data-label="Acciones">${actionMenuHtml(`<button class="secondary inc-view" data-id="${esc(r.ID_Incidencia)}">Ver</button><button class="secondary inc-row-dossier" data-key="${esc(dossierKey(r))}">Expediente</button>`)}</td></tr>`}).join('');$('#incident-empty').classList.toggle('hide',!!list.length);$('#incident-pager').innerHTML=pagerHtml('incident',page,list.length);document.querySelectorAll('.inc-view').forEach(b=>b.onclick=()=>detail(rows.find(r=>r.ID_Incidencia===b.dataset.id)));document.querySelectorAll('.inc-row-dossier').forEach(b=>b.onclick=()=>showDossier(b.dataset.key));if(bulkEnabled){document.querySelectorAll('.incident-bulk-check').forEach(b=>b.onchange=()=>{b.checked?bulkSelection.add(b.dataset.id):bulkSelection.delete(b.dataset.id);updateBulkControls(list)});const selectVisible=$('#incident-select-visible');if(selectVisible)selectVisible.onchange=()=>{const pageRows=list.slice((page-1)*PAGE_SIZE,page*PAGE_SIZE);pageRows.forEach(row=>selectVisible.checked?bulkSelection.add(String(row.ID_Incidencia)):bulkSelection.delete(String(row.ID_Incidencia)));renderList(list)}}updateBulkControls(list);const prev=$('#incident-prev'),next=$('#incident-next');if(prev)prev.onclick=()=>{page--;render()};if(next)next.onclick=()=>{page++;render()};
    };
    const render=()=>{renderRegularizationReview();const list=filtered();state.cache.incidentsFiltered=list;const eligible=new Set(list.map(r=>String(r.ID_Incidencia)));for(const id of bulkSelection)if(!eligible.has(id))bulkSelection.delete(id);renderSummary();const dossiers=viewMode==='dossiers';$('#incident-dossier-list').classList.toggle('hide',!dossiers);$('#incident-flat-list').classList.toggle('hide',dossiers);$('#incident-view-dossiers').classList.toggle('active',dossiers&&!groupByHousing&&!groupByOwner);$('#incident-view-housing').classList.toggle('active',dossiers&&groupByHousing);$('#incident-view-owner').classList.toggle('active',dossiers&&groupByOwner);$('#incident-view-list').classList.toggle('active',!dossiers);if(dossiers)renderDossiers(list);else renderList(list);updateBulkControls(list)};
    // Load historical reports from parking_weekly_reports table
    async function loadHistoricalReports() {
      try {
        const response = await call('listWeeklyReports');
        const reports = Array.isArray(response) ? response : (response?.reports || []);
        const select = $('#incident-report-history');
        if (!select) return;
        // Keep the first option (placeholder)
        select.innerHTML = '<option value="">— Informes guardados —</option>';
        for (const r of reports) {
          if (r.state === 'ready' && r.period_start && r.period_end) {
            const opt = document.createElement('option');
            opt.value = r.period_start;
            opt.dataset.periodEnd = r.period_end;
            opt.textContent = `${r.period_start} → ${r.period_end} (${r.generated_at ? parkingMadridDateOnly(r.generated_at).split('-').reverse().join('/') : 'sin fecha'})`;
            select.appendChild(opt);
          }
        }
      } catch (e) {
        // Una consulta iniciada en una sesión anterior no debe reabrir ni
        // contaminar la pantalla de login tras SIGNED_OUT.
        if(state.authClosing||!state.token||!$('#incident-report-history'))return;
        console.error('Failed to load historical reports:', e);
      }
    }

    // Initial load of historical reports
    if (hasUiRole('ADMIN')) loadHistoricalReports();

    const currentWeeklyButton=$('#incident-weekly-current-download');
    if(currentWeeklyButton)currentWeeklyButton.onclick=async()=>{
      busy(currentWeeklyButton,true);
      try{
        const result=await call('downloadCurrentWeeklyReport');
        const period=currentWeekMadrid();
        if(!(result?.blob instanceof Blob)||!result.blob.size)throw new Error('Excel provisional vacío.');
        const sunday=new Date(Date.parse(period.end+'T12:00:00Z')-86400000).toISOString().slice(0,10);
        const objectUrl=URL.createObjectURL(result.blob);
        try{
          const anchor=document.createElement('a');
          anchor.href=objectUrl;
          anchor.download=`Informe_Incidencias_PROVISIONAL_${period.start}_al_${sunday}.xlsx`;
          document.body.appendChild(anchor);
          anchor.click();
          anchor.remove();
        }finally{
          setTimeout(()=>URL.revokeObjectURL(objectUrl),30000);
        }
        toast('Excel provisional de la semana vigente descargado.');
      }catch(e){toast(e.message||'No se pudo descargar la semana vigente.',true)}
      finally{busy(currentWeeklyButton,false)}
    };
    const reportButton=$('#incident-weekly-report');
    if(reportButton)reportButton.onclick=async()=>{busy(reportButton);try{
      const result=await call('weeklyManualReport');
      const period = result.period || result.report?.period;
      if (period) {
        // Update date inputs with the returned period
        $('#incident-report-period').value = period.start;
        $('#incident-report-period-end').value = period.end;
        // Solo un informe realmente disponible permite descarga.
        const reportReady=result.report?.status === 'ready' || result.report?.status === 'already_ready';
        $('#incident-download-weekly-report').disabled = !reportReady;
        if(weeklyVersionButton)weeklyVersionButton.disabled = !reportReady;
        if(weeklyRegenerateButton)weeklyRegenerateButton.disabled = !reportReady;
        // Refresh historical reports list
        loadHistoricalReports();
      }
      toast(result.report?.status==='already_ready'?'Informe semanal ya generado.':'Informe semanal Excel generado. Descárgalo desde el informe disponible.');
    }catch(e){toast(e.message||'No se pudo generar el informe.',true)}
    finally{busy(reportButton,false)}};

    const historySelect=$('#incident-report-history');
    if(historySelect)historySelect.onchange=()=>{
      const opt = historySelect.options[historySelect.selectedIndex];
      if (opt && opt.value) {
        $('#incident-report-period').value = opt.value;
        $('#incident-report-period-end').value = opt.dataset.periodEnd || '';
        $('#incident-download-weekly-report').disabled = false;
        if(weeklyVersionButton)weeklyVersionButton.disabled=false;
        if(weeklyRegenerateButton)weeklyRegenerateButton.disabled=false;
        if(weeklyVersionPanel)weeklyVersionPanel.hidden=true;
      } else {
        $('#incident-download-weekly-report').disabled = true;
        if(weeklyVersionButton)weeklyVersionButton.disabled=true;
        if(weeklyRegenerateButton)weeklyRegenerateButton.disabled=true;
        if(weeklyVersionPanel)weeklyVersionPanel.hidden=true;
      }
    };


    // These operations are available only for an already saved historical week.
    const weeklyVersionButton=$('#incident-weekly-versions');
    const weeklyRegenerateButton=$('#incident-weekly-regenerate');
    const weeklyVersionsSelect=$('#incident-weekly-version-list');
    const weeklyVersionPanel=$('#incident-weekly-version-controls');
    const weeklyPeriod=()=>({period_start:$('#incident-report-period')?.value||'',
      period_end:$('#incident-report-period-end')?.value||''});
    const reloadWeeklyVersions=async()=>{
      const period=weeklyPeriod();
      if(!period.period_start||!period.period_end)return;
      const response=await call('listWeeklyReportVersions',period);
      if(!weeklyVersionsSelect||!weeklyVersionPanel)return;
      weeklyVersionsSelect.innerHTML='';
      for(const version of [{id:'original',generated_at:'',active:response.original?.active},...(response.versions||[])]){
        const option=document.createElement('option');
        option.value=version.id;
        option.textContent=(version.id==='original'?'Original':parkingMadridDateTime(version.generated_at)||version.id)+(version.active?' · ACTIVA':'');
        weeklyVersionsSelect.appendChild(option);
      }
      weeklyVersionPanel.hidden=false;
    };
    if(weeklyVersionButton)weeklyVersionButton.onclick=async()=>{
      busy(weeklyVersionButton,true);
      try{await reloadWeeklyVersions()}catch(e){toast(e.message||'No se pudieron consultar las versiones.',true)}
      finally{busy(weeklyVersionButton,false)}
    };
    if(weeklyRegenerateButton)weeklyRegenerateButton.onclick=async()=>{
      if(!confirm('Se generará una nueva versión del Excel, conservando la original. ¿Continuar?'))return;
      busy(weeklyRegenerateButton,true);
      try{
        const out=await call('regenerateWeeklyReport',weeklyPeriod());
        toast(out.status==='regenerated'?'Nueva versión generada.':'Informe sin cambios.');
        await reloadWeeklyVersions();
      }catch(e){toast(e.message||'No se pudo regenerar el Excel.',true)}
      finally{busy(weeklyRegenerateButton,false)}
    };
    const weeklyRestoreButton=$('#incident-weekly-restore');
    if(weeklyRestoreButton)weeklyRestoreButton.onclick=async()=>{
      const version_id=weeklyVersionsSelect?.value;
      if(!version_id||!confirm('Esta versión pasará a ser la activa. Se conservarán las demás. ¿Restaurar?'))return;
      busy(weeklyRestoreButton,true);
      try{
        const out=await call('restoreWeeklyReport',{...weeklyPeriod(),version_id});
        toast(out.status==='already_active'?'Esta versión ya estaba activa.':'Versión restaurada.');
        await reloadWeeklyVersions();
      }catch(e){toast(e.message||'No se pudo restaurar la versión.',true)}
      finally{busy(weeklyRestoreButton,false)}
    };

    const downloadReportButton=$('#incident-download-weekly-report');
    if(downloadReportButton)downloadReportButton.onclick=async()=>{
      const periodStart = $('#incident-report-period').value;
      const periodEnd = $('#incident-report-period-end').value;
      if (!periodStart || !periodEnd) {
        toast('Selecciona un periodo válido.', true);
        return;
      }
      try{
        const result=await call('downloadWeeklyReport',{period_start:periodStart,period_end:periodEnd});
        if(result?.url){
          // The signed Storage URL has a generic object name (informe.xlsx for
          // versions). Fetch it as a Blob to control the browser download name.
          const response=await fetch(result.url,{cache:'no-store'});
          if(!response.ok)throw new Error('No se pudo recuperar el Excel semanal.');
          const blob=await response.blob();
          if(!blob.size)throw new Error('El Excel semanal está vacío.');
          const [y,m,d]=periodEnd.split('-').map(Number);
          const inclusiveEnd=new Date(Date.UTC(y,m-1,d-1)).toISOString().slice(0,10);
          const filename=`Informe_Incidencias_${periodStart}_al_${inclusiveEnd}.xlsx`;
          const objectUrl=URL.createObjectURL(blob);
          try{
            const anchor=document.createElement('a');
            anchor.href=objectUrl;
            anchor.download=filename;
            document.body.appendChild(anchor);
            anchor.click();
            anchor.remove();
          }finally{
            setTimeout(()=>URL.revokeObjectURL(objectUrl),30000);
          }
          toast('Excel semanal descargado.');
        }else{
          toast('No se encontró el informe para el periodo seleccionado.',true);
        }
      }catch(e){toast(e.message||'No se pudo descargar el informe.',true)}
    };
    const incidentExportRows=()=> (state.cache.incidentsFiltered||filtered()).map(row=>Object.fromEntries(Object.entries(row).map(([key,value])=>[
      key,/^(FechaHora|FechaCierre|UltimoSeguimiento|UltimoQR|UltimaBusquedaMatricula|FechaResolucion)$/.test(key)&&value?parkingMadridDateTime(value):value
    ])));
    $('#incidents-export-xlsx').onclick=()=>downloadXlsx(`incidencias_${parkingMadridDateOnly(new Date())}.xlsx`,incidentExportRows(),null,'Incidencias').catch(err);
    $('#incidents-export-csv').onclick=()=>downloadCsv(`incidencias_${parkingMadridDateOnly(new Date())}.csv`,incidentExportRows());
    const clearForSummary=navPreset?.resetFilters===true;$('#incident-search').value=clearForSummary?'':(navPreset?.search||ui.q||'');$('#incident-state').value=clearForSummary?'':(navPreset?.status!==undefined?navPreset.status:(ui.status===undefined?'Abierta':ui.status));$('#incident-priority').value=clearForSummary?'':(ui.priority||'');$('#incident-type').value=clearForSummary?'':(ui.type||'');$('#incident-origin').value=clearForSummary?'':(ui.origin||'');$('#incident-period').value=clearForSummary?(navPreset.period||'30'):(ui.period||'');$('#incident-from').value=clearForSummary?'':(ui.from||'');$('#incident-to').value=clearForSummary?'':(ui.to||'');bindPeriodVisibility('incident');
    const reset=()=>{page=1;$('#incident-dossier').innerHTML='';render()};$('#incident-search').oninput=reset;['incident-state','incident-priority','incident-type','incident-origin','incident-period','incident-from','incident-to'].forEach(id=>$("#"+id).onchange=reset);
    $('#incident-view-dossiers').onclick=()=>{groupByHousing=false;groupByOwner=false;viewMode='dossiers';page=1;$('#incident-detail').innerHTML='';render()};$('#incident-view-housing').onclick=()=>{groupByHousing=true;groupByOwner=false;viewMode='dossiers';page=1;$('#incident-detail').innerHTML='';render()};$('#incident-view-owner').onclick=()=>{groupByHousing=false;groupByOwner=true;viewMode='dossiers';page=1;$('#incident-detail').innerHTML='';render()};$('#incident-view-list').onclick=()=>{viewMode='list';page=1;$('#incident-dossier').innerHTML='';render()};
    document.querySelectorAll('.sortable-th').forEach(th=>{th.dataset.dir=th.dataset.sort===sortKey?sortDir:'';th.onclick=()=>{const k=th.dataset.sort;sortDir=sortKey===k&&sortDir==='asc'?'desc':'asc';sortKey=k;page=1;document.querySelectorAll('.sortable-th').forEach(x=>x.dataset.dir=x.dataset.sort===sortKey?sortDir:'');render()}});
    render();if(focusId){const target=rows.find(r=>r.ID_Incidencia===focusId);if(target){
      showDossier(dossierKey(target));detail(target);
      if(consumeIncidentPdfDeepLink(target.ID_Incidencia)){
        try{await openIncidentPdfForRow(target,recordHousingLabel(target,housingMap[target.ID_Vivienda]));}
        catch(error){toast(error.message||'No se pudo consultar el PDF.',true)}
      }
    }}
  }catch(e){err(e)}
}

function incidentTypeFromStatus(status){const map={'MATRICULA NO REGISTRADA':'Matrícula no registrada','QR REVOCADO':'Acceso no autorizado','NO AUTORIZADO':'Acceso no autorizado','MATRICULA TEMPORAL NO VIGENTE':'Acceso no autorizado','MATRICULA HABITUAL NO VIGENTE':'Acceso no autorizado','VEHICULO DESASIGNADO':'Acceso no autorizado','VEHICULO INACTIVO':'Acceso no autorizado','VEHICULO SUSPENDIDO':'Acceso no autorizado','VEHICULO DE BAJA':'Acceso no autorizado'};return map[status]||''}
function incidentSituationFromStatus(status){const map={'MATRICULA NO REGISTRADA':'Matrícula no registrada','QR REVOCADO':'QR revocado','NO AUTORIZADO':'Otra condición de autorización','MATRICULA TEMPORAL NO VIGENTE':'Matrícula no vigente','MATRICULA HABITUAL NO VIGENTE':'Matrícula no vigente','VEHICULO DESASIGNADO':'Vehículo desasignado','VEHICULO INACTIVO':'Vehículo desasignado','VEHICULO SUSPENDIDO':'Vehículo suspendido','VEHICULO DE BAJA':'Vehículo de baja'};return map[status]||''}
function incidentSituationOptionsClient(type){const map={'Acceso no autorizado':['Vehículo suspendido','Vehículo de baja','QR revocado','Matrícula no vigente','Otra condición de autorización'],'QR no disponible':['QR no presentado','QR ilegible'],'Uso indebido':['Cesión de QR','Uso de QR ajeno'],'Vehículo inmovilizado / posible abandono':['Posible abandono','Vehículo inmovilizado','Avería prolongada'],'Estacionamiento o ubicación indebida':['Bloquea acceso / vías','Moto fuera de zona autorizada','Plaza incorrecta','Zona común'],'Fuga / pérdida de líquidos':['Aceite','Refrigerante','Combustible','Otro líquido']};return map[type]||[]}
/* ROOT correction suggestions reuse known categories plus historic values.
 * A choice remains unchanged unless ROOT explicitly confirms a correction. */
function incidentCauseOptionsClient(type){
  const map={
    'Matrícula no registrada':['Matrícula no registrada','Vehículo observado usando QR ajeno'],
    'Acceso no autorizado':['Vehículo desasignado','Vehículo suspendido','Vehículo de baja','QR revocado',
      'Matrícula temporal no vigente','Matrícula habitual no vigente','No autorizado',
      'Vehículo o vivienda no activa','Vehículo sin slot autorizado'],
    'QR no presentado':['Identificación realizada por matrícula'],
    'QR no corresponde con matrícula':['Se utilizó el QR de otro vehículo del mismo propietario'],
    'Uso indebido':['QR utilizado por otro vehículo','QR perteneciente a otro propietario']
  };
  return map[type]||[];
}
function incidentRootCorrectionOptionsClient(type,field,records=[],current=''){
  const property=field==='Situation'?'Situacion':'Causa';
  const defined=field==='Situation'?incidentSituationOptionsClient(type):incidentCauseOptionsClient(type);
  const historical=(records||[]).filter(row=>row.Tipo===type).map(row=>row[property]);
  return [...new Set([...defined,...historical,current].map(x=>String(x||'').trim()).filter(Boolean))];
}
function incidentTypesForContext(p){
  const observational=['Vehículo inmovilizado / posible abandono','Estacionamiento o ubicación indebida','Fuga / pérdida de líquidos'],v=p.vehicle||{},status=p.status||'',source=p.source||'Manual',contextual=incidentTypeFromStatus(status);
  if(source==='Manual'&&!status)return ['Otro',...observational];
  if(source==='QR'&&v.ID_Vehiculo&&v.Tipo!=='Moto'){
    const out=[];
    if(contextual)out.push(contextual);
    out.push('QR no disponible','QR no corresponde con matrícula','Uso indebido',...observational,'Otro');
    return [...new Set(out)];
  }
  if(contextual)return contextual==='Matrícula no registrada'?[contextual,...observational,'Otro']:[contextual];
  if(status==='AUTORIZADO'&&v.Tipo==='Moto')return observational;
  if(status==='AUTORIZADO'&&source==='MATRICULA'){
    const out=[];if(v.ID_Vehiculo&&v.QR_Estado==='Activo')out.push('QR no disponible');return [...out,...observational,'Otro'];
  }
  return [...observational,'Otro'];
}
function incidentScenarioHelp(type){const map={'Matrícula no registrada':'La matrícula consultada no existe en el sistema.','Acceso no autorizado':'Agrupa vehículo suspendido, de baja, QR revocado u otra condición que impide el acceso.','QR no presentado':'Categoría histórica: el vehículo tiene QR activo y fue identificado por matrícula.','QR no disponible':'El QR no se presentó o no se pudo leer; selecciona la situación correspondiente.','QR no corresponde con matrícula':'Compara el vehículo del QR con la matrícula realmente observada. Si son de distinto propietario, el sistema crea las incidencias vinculadas que correspondan.','Uso indebido':'Si el QR es de otro propietario se crean Cesión de QR + Uso de QR ajeno. Si el vehículo observado no está autorizado, Acceso no autorizado se registra además como un evento independiente.','Vehículo inmovilizado / posible abandono':'Permite registrar ITV vencida y fuga/pérdida de líquidos como datos adicionales.','Estacionamiento o ubicación indebida':'Bloqueo de acceso/vías, moto fuera de zona, plaza incorrecta o zona común.','Fuga / pérdida de líquidos':'Puede registrarse aunque el vehículo esté autorizado y operativo.','Otro':'Última opción cuando el caso no encaja en los tipos anteriores.'};return map[type]||''}
function normalizePlateClient(v){return String(v||'').replace(/[\s-]/g,'').toUpperCase()}
function incidentForm(prefill=state.scanResult){
  const p=prefill||{},v=p.vehicle||{},origin=p.source||'Manual',status=p.status||(origin==='Manual'?'Registro manual':''),host=state.view==='control'?$('#control-body'):$('#incident-editor'),allowedTypes=incidentTypesForContext(Object.assign({},p,{source:origin,status:status})),fixedType=origin==='QR'||status==='MATRICULA NO REGISTRADA'?'':incidentTypeFromStatus(status),suggested=fixedType||allowedTypes[0]||'Otro',basePlate=p.query||p.currentPlate||v.MatriculaHabitual||'',authorizedPlate=origin==='QR'?(p.currentPlate||v.MatriculaHabitual||''):'';
  host.innerHTML=`<form class="card form incident-create-form" id="incident-form"><h2 class="wide">Registrar incidencia</h2><div class="field"><label>Matrícula observada</label><input name="MatriculaObservada" id="incident-observed-plate" value="${esc(basePlate)}" required></div><div class="field"><label>Situación detectada por Control</label><input value="${esc(status||'Registro manual')}" disabled></div><div class="field"><label>Tipo</label>${fixedType?`<input value="${esc(fixedType)}" disabled><input type="hidden" name="Tipo" id="incident-create-type" value="${esc(fixedType)}">`:`<select name="Tipo" id="incident-create-type">${allowedTypes.map(x=>`<option ${x===suggested?'selected':''}>${esc(x)}</option>`).join('')}</select>`}</div><div class="field hide" id="incident-authorized-field"><label>Matrícula asociada al QR</label><input name="MatriculaAutorizada" id="incident-authorized-plate" value="${esc(authorizedPlate)}" ${origin==='QR'?'readonly':''}></div><div class="field hide" id="incident-situation-field"><label>Situación</label><select name="Situacion" id="incident-situation"></select></div><div class="field hide" id="incident-itv-field"><label>ITV vencida</label><select name="ITV_Vencida"><option>No verificado</option><option>Sí</option><option>No</option></select></div><div class="field hide" id="incident-leak-field"><label>Fuga / pérdida de líquidos</label><select name="FugaLiquidos"><option>No</option><option>Sí</option></select></div><div class="message wide" id="incident-scenario-help"></div><div class="field wide"><label>Observación (opcional)</label><textarea name="Descripcion" placeholder="Describe lo observado..."></textarea></div><div class="field wide"><label>Fotos / evidencias * <span class="muted">(máx. 5)</span></label><div class="actions"><label class="btn secondary" for="incident-camera">Sacar foto</label><label class="btn secondary" for="photo">Elegir de galería</label></div><input id="incident-camera" type="file" accept="image/*" capture="environment" style="position:absolute;width:1px;height:1px;opacity:0" aria-label="Sacar foto"><input id="photo" type="file" accept="image/*" multiple style="position:absolute;width:1px;height:1px;opacity:0" aria-label="Elegir de galería"><span class="subtle">Puedes sacar varias fotos seguidas. Se acumulan hasta 5 fotografías y puedes quitar cualquiera antes de registrar.</span><div id="incident-photo-status" class="subtle" role="status" aria-live="polite"></div><div id="incident-photo-preview" class="incident-photo-preview" style="display:flex;flex-wrap:wrap;gap:12px" aria-label="Fotos seleccionadas"></div></div><input type="hidden" name="Foto"><input type="hidden" name="FotosJson"><input type="hidden" name="EstadoOrigen" value="${esc(status)}"><input type="hidden" name="OrigenControl" value="${esc(origin)}"><div class="wide actions"><button type="submit">REGISTRAR INCIDENCIA</button><button type="button" class="secondary" id="cancel-inc">Cancelar</button></div></form>`;
  const typeSel=$('#incident-create-type'),authorized=$('#incident-authorized-field'),authorizedInput=$('#incident-authorized-plate'),observed=$('#incident-observed-plate'),situationBox=$('#incident-situation-field'),situationSel=$('#incident-situation'),itv=$('#incident-itv-field'),leak=$('#incident-leak-field'),help=$('#incident-scenario-help');
  const refresh=()=>{const t=typeSel.value,opts=incidentSituationOptionsClient(t),defaultSituation=t==='Acceso no autorizado'?incidentSituationFromStatus(status):'',qrPair=origin==='QR'&&['QR no corresponde con matrícula','Uso indebido'].includes(t);authorized.classList.toggle('hide',!qrPair);if(qrPair&&normalizePlateClient(observed.value)===normalizePlateClient(authorizedInput.value))observed.value='';if(origin==='QR'&&!qrPair&&!observed.value)observed.value=basePlate;situationBox.classList.toggle('hide',!opts.length);situationSel.innerHTML=opts.map(x=>`<option ${x===defaultSituation?'selected':''}>${esc(x)}</option>`).join('');itv.classList.toggle('hide',t!=='Vehículo inmovilizado / posible abandono');leak.classList.toggle('hide',t!=='Vehículo inmovilizado / posible abandono');help.textContent=incidentScenarioHelp(t)};
  if(typeSel.tagName==='SELECT')typeSel.onchange=refresh;refresh();
  $('#cancel-inc').onclick=()=>state.view==='control'?control():incidents();
  const incidentPhotos=[];
  let incidentPhotoUploading=false;
  const photoInputs=[$('#incident-camera'),$('#photo')];
  const photoStatus=$('#incident-photo-status');
  const photoPreview=$('#incident-photo-preview');
  const photoSubmit=$('#incident-form button[type=submit]');
  const photoKey=file=>[file.name,file.size,file.lastModified].join(':');
  function refreshIncidentPhotos(){
    const urls=incidentPhotos.map(photo=>photo.url);
    $('#incident-form [name=Foto]').value=urls[0]||'';
    $('#incident-form [name=FotosJson]').value=JSON.stringify(urls);
    photoPreview.innerHTML=incidentPhotos.map((photo,index)=>`<div class="incident-photo-item" style="width:118px;max-width:100%;display:flex;flex-direction:column;gap:5px"><img src="${esc(photo.preview)}" alt="Foto ${index+1}" style="width:118px;height:96px;object-fit:cover;border-radius:6px"><button type="button" class="secondary compact incident-photo-remove" data-index="${index}" aria-label="Quitar foto ${index+1}">Quitar</button></div>`).join('');
    photoStatus.textContent=incidentPhotoUploading?'Subiendo fotografías…':`${urls.length} de 5 fotografías listas para registrar.`;
    photoInputs.forEach(input=>{input.disabled=incidentPhotoUploading||urls.length>=5});
  }
  photoPreview.addEventListener('click',event=>{
    const button=event.target.closest('.incident-photo-remove');
    if(!button||incidentPhotoUploading)return;
    const index=Number(button.dataset.index);
    if(!Number.isInteger(index)||index<0||index>=incidentPhotos.length)return;
    incidentPhotos.splice(index,1);
    refreshIncidentPhotos();
  });
  async function addIncidentPhotos(event){
    const input=event.target;
    const selected=[...(input.files||[])];
    input.value=''; // Allow selecting/capturing the same filename again.
    if(!selected.length||incidentPhotoUploading)return;
    const pending=selected.filter(file=>!incidentPhotos.some(photo=>photo.key===photoKey(file)));
    if(!pending.length){toast('Las fotografías seleccionadas ya están añadidas.');return}
    if(incidentPhotos.length+pending.length>5){
      toast('Puedes adjuntar un máximo de 5 fotografías.',true);
      return;
    }
    if(pending.some(file=>file.size>12*1024*1024||!file.type.startsWith('image/'))){
      toast('Cada foto debe ser una imagen de 12 MB como máximo.',true);
      return;
    }
    incidentPhotoUploading=true;
    busy(photoSubmit);
    refreshIncidentPhotos();
    try{
      for(const file of pending){
        const preview=await optimizedImageData(file);
        const result=await call('uploadPhoto',{dataUrl:preview});
        if(!result?.url)throw new Error('No se pudo guardar la fotografía.');
        incidentPhotos.push({url:result.url,preview,key:photoKey(file)});
        photoStatus.textContent=`Subiendo ${incidentPhotos.length} de 5 fotografías…`;
      }
    }catch(error){
      // Never discard earlier successful uploads when a later capture fails.
      err(error);
    }finally{
      incidentPhotoUploading=false;
      busy(photoSubmit,false);
      refreshIncidentPhotos();
    }
  }
  photoInputs.forEach(input=>input.onchange=addIncidentPhotos);
  refreshIncidentPhotos();
  $('#incident-form').onsubmit=async e=>{e.preventDefault();if(incidentPhotoUploading){toast('Termina de subir las fotografías antes de registrar.',true);return}const b=e.submitter;busy(b);const data=Object.fromEntries(new FormData(e.target));try{data.Fotos=JSON.parse(data.FotosJson||'[]')}catch(_){data.Fotos=[]}delete data.FotosJson;if(!data.Fotos.length){toast('Debes adjuntar al menos una fotografía antes de registrar la incidencia.',true);busy(b,false);return}data.Foto=data.Fotos[0];if(origin==='QR'&&['QR no corresponde con matrícula','Uso indebido'].includes(data.Tipo)){if(!normalizePlateClient(data.MatriculaObservada)){toast('Indica la matrícula realmente observada.',true);busy(b,false);return}if(normalizePlateClient(data.MatriculaObservada)===normalizePlateClient(data.MatriculaAutorizada)){toast('La matrícula observada debe ser distinta de la asociada al QR.',true);busy(b,false);return}}Object.assign(data,{ID_Vivienda:v.ID_Vivienda||'',ID_Vehiculo:v.ID_Vehiculo||''});try{const out=await call('saveIncident',data);if(out.mode==='BLOCKED'){toast(out.message||'Ya existe una incidencia equivalente hoy.',true);busy(b,false);return}if(out.mode==='FOLLOWUP_REQUIRED'){const refs=(out.existing||[]).map(x=>`${x.ID_Incidencia} · ${x.Tipo}${x.Situacion?' · '+x.Situacion:''}`).join('\n');if(!confirm(`Ya existe una incidencia abierta equivalente:\n\n${refs}\n\n¿Registrar el intento de hoy como seguimiento?`)){busy(b,false);return}await call('saveIncidentFollowup',Object.assign({},data,{ids:out.existingIds,Observacion: data.Descripcion || ''}));toast('Seguimiento diario registrado.');state.scanResult=null;state.view==='control'?control():incidents(out.existingIds[0]);return}const count=(out.IDs||[]).length;const linked=(out.created||[]).map(x=>x.Tipo+(x.Situacion?` · ${x.Situacion}`:'')).join(' / ');toast(count>1?`${count} incidencias vinculadas registradas${linked?`: ${linked}`:''}.`:`Incidencia ${out.ID_Incidencia} registrada.`);state.scanResult=null;state.view==='control'?control():incidents(out.ID_Incidencia)}catch(x){toast(x.message,true);busy(b,false)}};
  host.scrollIntoView({behavior:'smooth'});
}
function fileData(file){return new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(file)})}
async function optimizedImageData(file){try{const bitmap=await createImageBitmap(file),scale=Math.min(1,1600/Math.max(bitmap.width,bitmap.height)),canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);if(bitmap.close)bitmap.close();return canvas.toDataURL('image/jpeg',.82)}catch(e){return fileData(file)}}


/* PRE/PRO shared incident presentation copied from PRE for owner-only route.
 * ADMIN/CONTROL continue to use original PRO incidents().
 * Owner rows are fetched only through ownerData(), never through listIncidentsPayload(). */
async function ownerSharedIncidents(openId='',options={owner:true}){
  try{
    // One screen, two data contracts: owner mode never loads global ADMIN rows.
    const ownerMode=options?.owner===true;
    if(ownerMode&&activeUiRole()!=='PROPIETARIO')throw new Error('Vista de propietario no autorizada.');
    const ownerPreset=ownerMode&&state.cache.ownerNavPreset?.view==='ownerIncidents'?state.cache.ownerNavPreset:null;
    const navPreset=ownerMode
      ? (ownerPreset?{search:ownerPreset.plate||ownerPreset.incidentId||'',status:ownerPreset.filter==='open'?'Abierta':undefined}:null)
      : (state.cache.incidentPreset||null);
    const focusId=openId||(ownerMode?ownerPreset?.incidentId:state.cache.incidentFocus)||'';
    if(ownerMode)delete state.cache.ownerNavPreset;
    else{delete state.cache.incidentFocus;delete state.cache.incidentPreset;}
    const [response,scoreHousing]=ownerMode
      ? await ownerData().then(({incs,hs})=>[incs,hs])
      : await Promise.all([call('listIncidentsPayload'),call('listHousing')]);
    if(!ownerMode)state.cache.formOptions={...(state.cache.formOptions||{}),housing:scoreHousing||[]};
    const rows=Array.isArray(response)?response:(Array.isArray(response?.rows)?response.rows:[]);
    if(!Array.isArray(rows))throw new Error('Respuesta inválida al cargar incidencias.');
    if(!ownerMode){
      if(response?.complianceRules)parkingComplianceSetRules(response.complianceRules);
      state.cache.incidents=rows;
    }
    const ownerUi=ownerMode?viewUiState('ownerIncidentsTable'):null;
    const ui=ownerMode?{...ownerUi,status:ownerUi.status??ownerUi.st,type:ownerUi.type??ownerUi.tp,
      priority:ownerUi.priority??ownerUi.pr,viewMode:ownerUi.viewMode??(ownerUi.group==='none'?'list':'dossiers'),
      groupMode:ownerUi.groupMode??(ownerUi.group==='plate'?'plate':'housing')}:viewUiState('incidents');
    let page=navPreset?.resetFilters?1:(ui.page||1),
      sortKey=navPreset?.resetFilters?'FechaHora':(ui.sortKey||'FechaHora'),
      sortDir=navPreset?.resetFilters?'desc':(ui.sortDir||'desc'),
      viewMode=navPreset?.resetFilters?'list':(ui.viewMode||'dossiers');
    if(ownerMode&&['UltimoEscaneo','UltimoQR','UltimaBusquedaMatricula'].includes(sortKey))sortKey='FechaHora';
    else if(sortKey==='UltimoEscaneo')sortKey='UltimaBusquedaMatricula';
    const types=['Matrícula no registrada','Acceso no autorizado','QR no disponible','QR no corresponde con matrícula','Uso indebido','Vehículo inmovilizado / posible abandono','Estacionamiento o ubicación indebida','Fuga / pérdida de líquidos','Otro'];
    const priorities=[...new Set(rows.map(r=>r.Prioridad).filter(Boolean))].sort((a,b)=>String(a).localeCompare(String(b),'es'));
    // Auto-calculate previous week (Mon-Sun) in Madrid timezone
    const prevWeek = previousWeekMadrid();
    const activeWeek = currentWeekMadrid();
    $('#main').innerHTML=`<div class="head incidents-head"><div><h1>${ownerMode?'Mis incidencias':'Incidencias'}</h1><div class="muted">${ownerMode?'Consulta de incidencias de tus viviendas y vehículos.':'Bandeja de gestión con agrupación independiente por vivienda, propietario o matrícula.'}</div></div><div class="actions incident-export-actions">${ownerMode?'':exportButtonsHtml('incidents-export')}${!ownerMode&&hasUiRole('ADMIN')?'<button type="button" class="secondary" id="incident-bulk-select-filtered">Seleccionar todos los filtrados</button><button type="button" class="secondary" id="incident-bulk-clear">Limpiar selección</button><button type="button" class="secondary" id="incident-bulk-download" disabled>Descargar ZIP (0)</button><button type="button" class="secondary" id="incident-unregistered-collage" disabled>Descargar collage</button>':''}</div></div>${!ownerMode&&hasUiRole('ADMIN')?`<section class="incident-weekly-workspace" aria-labelledby="incident-weekly-title"><div class="incident-weekly-heading"><div><div class="incident-weekly-eyebrow">REPORTES · ADMINISTRACIÓN</div><h2 id="incident-weekly-title">Informe semanal</h2><p>Generación y consulta de informes Excel.</p></div><div class="incident-weekly-status">Solo ADMIN / ROOT</div></div><div class="incident-weekly-body"><div class="incident-weekly-generate"><div class="incident-weekly-label">Semana anterior · hora Madrid</div><div class="incident-weekly-dates">${new Intl.DateTimeFormat('es-ES',{day:'numeric',month:'short',year:'numeric',timeZone:'Europe/Madrid'}).format(new Date(prevWeek.start+'T12:00:00Z'))} – ${new Intl.DateTimeFormat('es-ES',{day:'numeric',month:'short',year:'numeric',timeZone:'Europe/Madrid'}).format(new Date(prevWeek.end+'T12:00:00Z'))}</div><input type="hidden" id="incident-report-period" value="${prevWeek.start}"><input type="hidden" id="incident-report-period-end" value="${prevWeek.end}"><button type="button" class="incident-weekly-primary" id="incident-weekly-report">Generar Excel semanal</button><div class="incident-weekly-label" style="margin-top:.7rem">Semana vigente · informe provisional</div><div class="incident-weekly-dates">${activeWeek.start} – ${new Date(Date.parse(activeWeek.end+'T12:00:00Z')-86400000).toISOString().slice(0,10)}</div><button type="button" class="secondary" id="incident-weekly-current-download">Descargar semana vigente (provisional)</button></div><div class="incident-weekly-history"><label for="incident-report-history" class="incident-weekly-label">Informes guardados</label><div class="incident-weekly-history-controls"><select id="incident-report-history" aria-label="Informes guardados"><option value="">Seleccionar informe</option></select><button type="button" class="secondary" id="incident-download-weekly-report" disabled>Descargar informe</button></div><div class="incident-weekly-hint">Seleccioná un informe existente para descargarlo.</div><div class="actions" style="margin-top:.7rem;flex-wrap:wrap"><button type="button" class="secondary" id="incident-weekly-versions" disabled>Ver versiones</button><button type="button" class="secondary" id="incident-weekly-regenerate" disabled>Regenerar</button></div><div id="incident-weekly-version-controls" hidden><label for="incident-weekly-version-list">Versión disponible</label><select id="incident-weekly-version-list" aria-label="Versiones del informe"></select><button type="button" class="secondary" id="incident-weekly-restore">Restaurar versión seleccionada</button></div></div></div></section>`:''}<div id="incident-editor"></div><div id="incident-detail"></div><div id="incident-dossier"></div>${parkingIncidentOverviewHtml(ownerMode?rows:null)}<div class="mobile-filter-toggle-wrap">
      <button type="button" class="secondary mobile-filter-toggle" id="incident-filter-toggle">
        Filtros
      </button>
    </div>${parkingIncidentViewbarHtml({owner:ownerMode})}<div class="filterbar admin-record-filterbar admin-incident-filters"><div class="field filter-search"><label>Buscar</label><input id="incident-search" class="search" placeholder="Matrícula, vivienda, propietario, tipo o descripción..."></div>${periodFilterFields('incident')}<div class="field"><label>Estado</label><select id="incident-state"><option value="Abierta" selected>Abiertas</option><option value="">Todas</option><option>Cerrada</option></select></div><div class="field"><label>Prioridad</label><select id="incident-priority"><option value="">Todas</option>${priorities.map(v=>`<option>${esc(v)}</option>`).join('')}</select></div><div class="field"><label>Tipo</label><select id="incident-type"><option value="">Todos</option>${types.map(v=>`<option>${esc(v)}</option>`).join('')}</select></div><div class="field"><label>Origen</label><select id="incident-origin"><option value="">Todos</option>${[...new Set(rows.map(r=>r.OrigenControl||'Manual'))].sort().map(v=>`<option>${esc(v)}</option>`).join('')}</select></div></div><div id="incident-dossier-list" class="incident-dossier-list"></div>${parkingIncidentListTable({owner:ownerMode,bulk:!ownerMode&&hasUiRole('ADMIN')})}<div id="incident-pager"></div>`;
    const housingMap=Object.fromEntries((ownerMode?scoreHousing||[]:state.cache.formOptions?.housing||[]).map(h=>[h.ID_Vivienda,h]));
    const incidentPlate=r=>normalizePlateClient(r.MatriculaInfraccion||r.MatriculaHabitualOrigen||r.MatriculaObservada||r.MatriculaHabitualVehiculo||'')||'SIN MATRÍCULA';
    const incidentHouse=r=>{
      // El dato histórico nunca se sustituye por la vivienda actual.
      if(r.ID_Vivienda)return recordHousingLabel(r,housingMap[r.ID_Vivienda]);
      if(!r.ID_Vivienda&&r.ViviendaRegularizada){
        const current=housingMap[r.ViviendaRegularizada];
        const label=r.EtiquetaViviendaRegularizada
          || (current ? recordHousingLabel(r,current) : '');
        return label
          ? 'Actual: '+label+' (sin atribución histórica)'
          : 'Vivienda actual identificada (sin atribución histórica)';
      }
      return recordHousingLabel(r,housingMap[r.ID_Vivienda]);
    };
    let groupByHousing=ui.groupMode?ui.groupMode==='housing':ui.groupByHousing!==false,groupByOwner=!ownerMode&&ui.groupMode==='owner';
    const currentIncidentOwner=r=>housingMap[r.ID_Vivienda]?.ResponsableUserId||'';
    const dossierKey=r=>groupByOwner?(currentIncidentOwner(r)?`OWNER:${currentIncidentOwner(r)}`:'OWNER:UNASSIGNED'):groupByHousing?`HOUSING:${r.ID_Vivienda||'unassigned'}`:(incidentPlate(r)==='SIN MATRÍCULA'?`INC:${r.ID_Incidencia||''}`:`PLATE:${incidentPlate(r)}`);
    const rowsForDossier=key=>String(key||'').startsWith('PLATE:')?rows.filter(r=>dossierKey(r)===key):rows.filter(r=>dossierKey(r)===key);
    const lastActivity=r=>{const fs=Array.isArray(r.Seguimientos)?r.Seguimientos:[];return r.UltimoSeguimiento||(fs.length?fs[fs.length-1].FechaHora:'')||r.FechaHora||''};
    const activityTs=r=>{const t=Date.parse(lastActivity(r));return Number.isFinite(t)?t:0};
    const priorityRank=v=>{const x=String(v||'').toLowerCase();return x==='crítica'?4:x==='alta'?3:x==='media'?2:1};
    const relationCount=r=>ownerMode?0:incidentRelatedPlatesClient(r,incidentRelatedCasesClient(r,rows),incidentPlate).length;
    bindPeriodVisibility('incident');
    const repeatOnly=!!navPreset?.followup;
    const focusHousingId=navPreset?.housingId||'';
    const focusOwnerId=navPreset?.ownerId||'';
    const filtered=()=>{
      const q=$('#incident-search').value.trim().toLowerCase(),type=$('#incident-type').value,status=$('#incident-state').value,origin=$('#incident-origin').value,priority=$('#incident-priority').value,period=$('#incident-period').value,from=$('#incident-from').value,to=$('#incident-to').value;
      saveViewUiState(ownerMode?'ownerIncidentsTable':'incidents',{q,type,status,origin,priority,period,from,to,page,sortKey,sortDir,viewMode,groupByHousing,groupMode:groupByOwner?'owner':groupByHousing?'housing':'plate',v:'1.2.13.14-FIX11.10'});
      const val=(r,k)=>k==='Vivienda'?incidentHouse(r):k==='MatriculaObservada'?incidentPlate(r):k==='Intentos'?Number(r.Intentos||1):r[k]||'';
      return rows.filter(r=>(!focusHousingId||r.ID_Vivienda===focusHousingId)&&(!focusOwnerId||currentIncidentOwner(r)===focusOwnerId)&&(!type||r.Tipo===type)&&(!status||r.Estado===status)&&(!origin||(r.OrigenControl||'Manual')===origin)&&(!priority||r.Prioridad===priority)&&(!repeatOnly||Number(r.Intentos||1)>1)&&periodMatches(r.FechaHora,period,from,to)&&(ownerMode?[incidentPlate(r),incidentHouse(r),r.Tipo,r.Situacion,r.Descripcion,r.Causa,r.Estado,r.AccionCierre,r.ComentarioCierre,...(r.Seguimientos||[]).flatMap(f=>[f.Situacion,f.Observacion,f.MatriculaObservada])]:[...Object.values(r),recordHousingLabel(r,housingMap[r.ID_Vivienda])]).join(' ').toLowerCase().includes(q)).sort((a,b)=>{const c=String(val(a,sortKey)).localeCompare(String(val(b,sortKey)),'es',{numeric:true,sensitivity:'base'});return sortDir==='asc'?c:-c});
    };

    // F09.1 remains invisible until isolated SQL tests and backend approval.
    const F09_ROOT_UI_ENABLED=false;
    const canAssignDwelling=r=>!ownerMode&&(state.user?.IsRoot===true||hasUiRole('ADMIN'))&&!r.ID_Vivienda;
    const assignmentHtml=r=>canAssignDwelling(r)
      ? '<section class="card"><h3>Asignar vivienda a incidencia</h3><p class="muted">Asigna una vivienda a esta incidencia sin registrar ni modificar vehículos. La atribución no identifica al responsable en la fecha del hecho.</p><form id="incident-dwelling-assignment" class="form"><div class="field"><label>Vivienda</label><select name="dwellingId" required><option value="">Selecciona una vivienda</option>'+Object.values(housingMap).map(home=>'<option value="'+esc(home.ID_Vivienda)+'">'+esc([home.Bloque,home.Planta,home.Apartamento].filter(Boolean).join(' · '))+'</option>').join('')+'</select></div><div class="field"><label>Motivo</label><textarea name="reason" minlength="8" required></textarea></div><div class="actions"><button type="submit">Asignar vivienda</button></div></form></section>'
      : '';
    const bindAssignment=r=>{
      const form=$('#incident-dwelling-assignment');
      if(!form)return;
      form.onsubmit=async event=>{
        event.preventDefault();
        const button=event.submitter;
        const data=Object.fromEntries(new FormData(event.currentTarget));
        if(!confirm('¿Asignar esta vivienda a la incidencia? La atribución quedará auditada y se reflejará en el índice de cumplimiento.'))return;
        busy(button,true);
        try{
          await call('assignUnregisteredIncidentDwelling',{incidentId:r.ID_Incidencia,...data});
          toast('Vivienda asignada a la incidencia.');
          invalidateClientParkingData();
          incidents(r.ID_Incidencia);
        }catch(error){toast(error.message||String(error),true);busy(button,false)}
      };
    };
    const openRootMaintenance=(r)=>{
      if(ownerMode||!(state.user?.IsRoot===true||hasUiRole('ADMIN')))return;
      const host=$('#incident-editor');
      const c={
        title:uiText('Mantenimiento de incidencia'),
        auditEyebrow:uiText('ADMIN/ROOT · AUDITORÍA'),
        warning:uiText('Solo ADMIN/ROOT. Primero previsualiza; aplicar exige el mismo fingerprint y confirmación explícita.'),
        primary:uiText('Incidencia principal'),
        secondary:uiText('Incidencia secundaria a absorber (opcional)'),
        noMerge:uiText('No unificar; solo corregir'),
        observed:uiText('Matrícula observada'),
        infraction:uiText('Matrícula infracción'),
        authorized:uiText('Matrícula autorizada / QR'),
        related:uiText('Matrícula relacionada'),
        type:uiText('Tipo'),
        situation:uiText('Situación'),
        cause:uiText('Causa'),
        description:uiText('Descripción'),
        priority:uiText('Prioridad'),
        reason:uiText('Motivo de corrección / unificación'),
        reasonHint:uiText('Explica por qué se corrige o unifica. Quedará en auditoría.'),
        preview:uiText('Previsualizar cambios'),
        apply:uiText('Aplicar cambios'),
        cancel:uiText('Cancelar'),
        reviewed:uiText('Plan revisado'),
        attempts:uiText('Intentos finales'),
        obsolete:uiText('Notificaciones pendientes/fallidas que quedarán obsoletas'),
        preserved:uiText('Notificaciones ya enviadas preservadas'),
        sealed:uiText('Los PDF y snapshots históricos ya sellados se conservan y no se regeneran.'),
        noChanges:uiText('Debes introducir una corrección o seleccionar una incidencia secundaria.'),
        shortReason:uiText('El motivo debe tener al menos 8 caracteres.'),
        badPreview:uiText('La previsualización no devolvió un fingerprint válido.'),
        stale:uiText('Previsualiza de nuevo antes de aplicar.'),
        confirm:uiText('Vas a aplicar una corrección auditada. Los artefactos históricos sellados no se reescriben. ¿Continuar?'),
        prompt:uiText('Escribe exactamente APLICAR para confirmar.'),
        applied:uiText('Corrección / unificación aplicada.'),
        logicalHint:uiText('Abierta + Cerrada se vinculan en un único expediente sin modificar sus cierres, puntuaciones ni documentos. Para corregir campos, hazlo antes de vincular.'),
        logicalMode:uiText('Vinculación lógica · expediente ABIERTO.'),
        logicalExplanation:uiText('Cada incidencia conserva su propio cierre y seguimiento.')
      };
      const principalDate=Date.parse(r.FechaHora||'')||0;
      // F11.2: mixed states create a logical dossier link without absorbing
      // either independent incident or its historical closure.
      const candidates=rows.filter(x=>x.ID_Incidencia!==r.ID_Incidencia&&
        (!principalDate||(Date.parse(x.FechaHora||'')||0)>=principalDate));
      const option=x=>{
        const label=[shortDateTime(x.FechaHora),incidentPlate(x),x.Tipo||'',x.Estado||'',
          String(x.ID_Incidencia).slice(0,8)].join(' · ');
        return '<option value="'+esc(x.ID_Incidencia)+'">'+esc(label)+'</option>';
      };
      const typeOptions=types.map(x=>'<option value="'+esc(x)+'" '+(x===r.Tipo?'selected':'')+'>'+esc(x)+'</option>').join('');
      const priorityValues=['Normal','Atención','Alta','Crítica'];
      const priorityOptions=priorityValues.map(x=>'<option value="'+esc(x)+'" '+(x===r.Prioridad?'selected':'')+'>'+esc(x)+'</option>').join('');
      host.innerHTML='<section class="card" id="root-incident-maintenance" style="border:2px solid #8a5a00;margin:1rem 0">'+
        '<div class="head"><div><div class="eyebrow">'+esc(c.auditEyebrow)+'</div><h3>'+esc(c.title)+'</h3>'+
        '<p class="muted">'+esc(c.warning)+'</p></div><button type="button" class="secondary" id="root-maint-cancel">'+esc(c.cancel)+'</button></div>'+
        '<div class="message">'+esc(c.sealed)+'</div>'+
        '<form class="form" id="root-maint-form">'+
        '<div class="field wide"><label>'+esc(c.primary)+'</label><input value="'+esc(shortDateTime(r.FechaHora)+' · '+incidentPlate(r)+' · '+r.Tipo)+'" disabled></div>'+
        '<div class="field wide"><label>'+esc(c.secondary)+'</label><select name="SecondaryId"><option value="">'+esc(c.noMerge)+'</option>'+candidates.map(option).join('')+'</select><small class="muted">'+esc(c.logicalHint)+'</small></div>'+
        '<div class="field"><label>'+esc(c.observed)+'</label><input name="ObservedPlate" value="'+esc(r.MatriculaObservada||'')+'"></div>'+
        '<div class="field"><label>'+esc(c.infraction)+'</label><input name="InfractionPlate" value="'+esc(r.MatriculaInfraccion||'')+'"></div>'+
        '<div class="field"><label>'+esc(c.authorized)+'</label><input name="AuthorizedPlate" value="'+esc(r.MatriculaAutorizada||'')+'"></div>'+
        '<div class="field"><label>'+esc(c.related)+'</label><input name="RelatedPlate" value="'+esc(r.MatriculaRelacionada||'')+'"></div>'+
        '<div class="field"><label>'+esc(c.type)+'</label><select name="Type" id="root-maint-type">'+typeOptions+'</select></div>'+
        '<div class="field"><label>'+esc(c.priority)+'</label><select name="Priority">'+priorityOptions+'</select></div>'+
        '<div class="field"><label>'+esc(c.situation)+'</label><select name="Situation" id="root-maint-situation"></select></div>'+
        `<div class="field hide" id="root-maint-situation-custom-field" hidden><label>${esc(uiText('Otra situación'))}</label><input id="root-maint-situation-custom" autocomplete="off"></div>`+
        '<div class="field"><label>'+esc(c.cause)+'</label><select name="Cause" id="root-maint-cause"></select></div>'+
        `<div class="field hide" id="root-maint-cause-custom-field" hidden><label>${esc(uiText('Otra causa'))}</label><input id="root-maint-cause-custom" autocomplete="off"></div>`+
        '<div class="field wide"><label>'+esc(c.description)+'</label><textarea name="Description">'+esc(r.Descripcion||'')+'</textarea></div>'+
        '<div class="field wide"><label>'+esc(c.reason)+'</label><textarea name="Reason" required placeholder="'+esc(c.reasonHint)+'"></textarea></div>'+
        '<div class="wide actions"><button type="button" class="secondary" id="root-maint-preview">'+esc(c.preview)+'</button>'+
        '<button type="button" id="root-maint-apply" disabled>'+esc(c.apply)+'</button></div>'+
        '</form>'+
        (F09_ROOT_UI_ENABLED&&r.Tipo==='Matrícula no registrada'
          ? '<section class="card" id="f09-root-reference" aria-label="Vivienda relacionada (F09.1)">'+
            '<h4>Vivienda relacionada (F09.1)</h4>'+
            '<p class="muted">Asociación informativa: no asigna responsabilidad ni modifica puntos.</p>'+
            '<div class="field"><label>Vivienda relacionada</label><select id="f09-root-dwelling"><option value="">Retirar relación</option></select></div>'+
            '<div class="field"><label>Motivo de corrección de vivienda</label><textarea id="f09-root-reason"></textarea></div>'+
            '<div class="actions"><button type="button" class="secondary" id="f09-root-preview" disabled>Previsualizar asociación</button>'+
            '<button type="button" id="f09-root-apply" disabled>Aplicar asociación ROOT</button></div>'+
            '<p class="muted">La asociación estará disponible tras aprobar el backend F09.1.</p></section>' : '')+
        '<div id="root-maint-result" aria-live="polite"></div></section>'+assignmentHtml(r);
      bindAssignment(r);
      const form=$('#root-maint-form'),previewButton=$('#root-maint-preview'),applyButton=$('#root-maint-apply'),resultBox=$('#root-maint-result');
      let reviewed=null;
      const rootType=$('#root-maint-type');
      const correctionFields=[
        {name:'Situation',label:c.situation,select:$('#root-maint-situation'),
          custom:$('#root-maint-situation-custom'),wrapper:$('#root-maint-situation-custom-field'),
          initial:r.Situacion||''},
        {name:'Cause',label:c.cause,select:$('#root-maint-cause'),
          custom:$('#root-maint-cause-custom'),wrapper:$('#root-maint-cause-custom-field'),
          initial:r.Causa||''}
      ];
      const rootCustomMarker='__root_custom__';
      let optionsReady=false;
      const updateCustomVisibility=item=>{
        const active=item.select.value===rootCustomMarker;
        item.wrapper.hidden=!active;
        item.wrapper.classList.toggle('hide',!active);
      };
      const refreshRootChoices=()=>{
        for(const item of correctionFields){
          const wasCustom=optionsReady&&item.select.value===rootCustomMarker;
          const current=optionsReady
            ? (wasCustom?item.custom.value:item.select.value)
            : item.initial;
          const values=incidentRootCorrectionOptionsClient(rootType.value,item.name,rows,current);
          item.select.innerHTML='<option value="">'+esc(uiText('Sin especificar'))+'</option>'+
            values.map(value=>'<option value="'+esc(value)+'">'+esc(uiText(value))+'</option>').join('')+
            `<option value="${rootCustomMarker}">${esc(uiText('Otra opción (escribir)'))}</option>`;
          item.select.value=wasCustom?rootCustomMarker:(values.includes(current)?current:'');
          updateCustomVisibility(item);
        }
        optionsReady=true;
      };
      const correctionValue=item=>{
        if(item.select.value!==rootCustomMarker)return String(item.select.value||'').trim();
        const value=String(item.custom.value||'').trim();
        if(!value)throw new Error(uiText('Escribe un valor para la opción personalizada.')+' ('+item.label+')');
        return value;
      };
      rootType.addEventListener('change',refreshRootChoices);
      for(const item of correctionFields)item.select.addEventListener('change',()=>updateCustomVisibility(item));
      refreshRootChoices();
      const same=(a,b)=>String(a??'').trim()===String(b??'').trim();
      const samePlate=(a,b)=>normalizePlateClient(a||'')===normalizePlateClient(b||'');
      const payload=()=>{
        const data=Object.fromEntries(new FormData(form));
        const patch={};
        if(!samePlate(data.ObservedPlate,r.MatriculaObservada))patch.observed_plate=normalizePlateClient(data.ObservedPlate||'');
        if(!samePlate(data.InfractionPlate,r.MatriculaInfraccion))patch.infraction_plate=normalizePlateClient(data.InfractionPlate||'');
        if(!samePlate(data.AuthorizedPlate,r.MatriculaAutorizada))patch.authorized_plate=normalizePlateClient(data.AuthorizedPlate||'');
        if(!samePlate(data.RelatedPlate,r.MatriculaRelacionada))patch.related_plate=normalizePlateClient(data.RelatedPlate||'');
        if(!same(data.Type,r.Tipo))patch.type=String(data.Type||'').trim();
        const situation=correctionValue(correctionFields[0]);
        const cause=correctionValue(correctionFields[1]);
        if(!same(situation,r.Situacion))patch.situation=situation;
        if(!same(cause,r.Causa))patch.cause=cause;
        if(!same(data.Description,r.Descripcion))patch.description=String(data.Description||'').trim();
        if(!same(data.Priority,r.Prioridad))patch.priority=String(data.Priority||'').trim();
        const secondaryId=String(data.SecondaryId||'').trim();
        const reason=String(data.Reason||'').trim();
        if(!secondaryId&&!Object.keys(patch).length)throw new Error(c.noChanges);
        if(reason.length<8)throw new Error(c.shortReason);
        return {primaryId:r.ID_Incidencia,secondaryId,patch,reason};
      };
      const invalidateReview=()=>{reviewed=null;applyButton.disabled=true;resultBox.innerHTML='';};
      form.addEventListener('input',invalidateReview);
      form.addEventListener('change',invalidateReview);
      $('#root-maint-cancel').onclick=()=>host.innerHTML='';
      previewButton.onclick=async()=>{
        busy(previewButton,true);
        try{
          const request=payload();
          const plan=await call('rootIncidentMaintenancePreview',request);
          if(plan?.readOnly!==true||!/^[0-9a-f]{32}$/i.test(String(plan?.fingerprint||'')))
            throw new Error(c.badPreview);
          reviewed={request,plan};
          applyButton.disabled=false;
          const changed=Object.keys(plan.patch||{}).map(k=>esc(k)).join(', ')||'—';
          resultBox.innerHTML='<div class="message"><b>'+esc(c.reviewed)+'</b>'+
            (plan.mergeMode==='linked_dossier'?'<div><b>'+esc(c.logicalMode)+'</b> '+esc(c.logicalExplanation)+'</div>':'')+
            '<div>'+esc(c.attempts)+': <b>'+esc(plan.attemptsAfter)+'</b></div>'+
            '<div>'+esc(c.obsolete)+': <b>'+esc(Number(plan.groupedUnsentToObsolete||0)+Number(plan.legacyUnsentToObsolete||0))+'</b></div>'+
            '<div>'+esc(c.preserved)+': <b>'+esc(Number(plan.groupedSentPreserved||0)+Number(plan.legacySentPreserved||0))+'</b></div>'+
            '<div>Patch: <b>'+changed+'</b></div><div class="muted">'+esc(c.sealed)+'</div></div>';
        }catch(e){reviewed=null;applyButton.disabled=true;resultBox.innerHTML='<div class="message bad">'+esc(e.message||String(e))+'</div>'}
        finally{busy(previewButton,false)}
      };
      applyButton.onclick=async()=>{
        if(!reviewed){toast(c.stale,true);return}
        if(!confirm(c.confirm))return;
        if(prompt(c.prompt)!=='APLICAR')return;
        busy(applyButton,true);
        try{
          const answer=await call('rootIncidentMaintenanceApply',{
            ...reviewed.request,fingerprint:reviewed.plan.fingerprint
          });
          if(answer?.applied!==true)throw new Error(c.stale);
          toast(c.applied);
          invalidateClientParkingData();
          host.innerHTML='';
          incidents(r.ID_Incidencia);
        }catch(e){toast(e.message||String(e),true);applyButton.disabled=true}
        finally{busy(applyButton,false)}
      };
      host.scrollIntoView({behavior:'smooth',block:'start'});
    };
    const detail=r=>{
      $('#incident-editor').innerHTML='';
      const canSeeActors=!ownerMode&&hasUiRole('ADMIN');
      const h=housingMap[r.ID_Vivienda],host=$('#incident-detail'),linked=!!r.ID_Vehiculo,isMoto=(r.TipoVehiculo||r.TipoVehiculoOrigen)==='Moto',actions=r.AccionesDisponibles||['Sin actuación','Aviso al propietario','Otra'];
      const qrLinked=incidentIsQrLinkedCase(r),relatedCases=incidentRelatedCasesClient(r,rows),relatedPlates=incidentRelatedPlatesClient(r,relatedCases,incidentPlate);
      const observedPlate=r.MatriculaHabitualVehiculo||r.MatriculaHabitualOrigen||r.MatriculaObservada||'vehículo observado',qrOwnerPlate=r.MatriculaRelacionada||r.MatriculaAutorizada||'vehículo propietario del QR';
      const actionLabel=a=>r.Tipo==='QR no corresponde con matrícula'&&a==='Revocar QR'?`Revocar QR de ${qrOwnerPlate}`:r.Tipo==='QR no corresponde con matrícula'&&a==='Suspender vehículo'?`Suspender vehículo ${observedPlate}`:r.Tipo==='QR no corresponde con matrícula'&&a==='Mantener suspensión'?`Mantener suspensión de ${observedPlate}`:a;
      const linkedLabel=x=>`${x.Tipo}${x.Situacion?` · ${x.Situacion}`:''} · ${incidentPlate(x)}`;
      const eventParticipants=event=>{const participants=event?rows.filter(row=>row.ID_Evento===event||(row.Seguimientos||[]).some(s=>s.ID_EventoSeguimiento===event)):[];return qrLinked?participants.filter(incidentIsQrLinkedCase):participants};
      const eventFollowupCount=x=>eventParticipants(x.ID_EventoSeguimiento||'').length||1;
      const eventFollowupRelated=x=>eventParticipants(x.ID_EventoSeguimiento||'').filter(row=>row.ID_Incidencia!==r.ID_Incidencia).map(linkedLabel);
      const rootActionLabel=esc(uiText('Corregir / Unificar'));
      const topActions=`<div class="actions">${!ownerMode&&(state.user?.IsRoot===true||hasUiRole('ADMIN'))?'<button class="secondary" id="inc-root-maintenance">'+rootActionLabel+'</button>':''}${!ownerMode&&hasUiRole('ADMIN')&&r.Estado==='Abierta'?`<button class="secondary" id="inc-detail-pdf">Generar PDF provisional</button><button id="inc-detail-close-case">Resolver incidencia</button>`:''}${!ownerMode&&hasUiRole('ADMIN')&&r.Estado==='Cerrada'?'<button class="secondary" id="inc-detail-official-pdf">Ver / descargar PDF</button>':''}<button class="secondary" id="inc-detail-close">Cerrar detalle</button></div>`;
      const relationHtml=qrLinked&&relatedPlates.length?`<div class="message"><b>Vehículos relacionados (${relatedPlates.length}):</b><div>${relatedPlates.map(x=>`<span class="subtle"><b>${esc(x)}</b></span>`).join(' · ')}</div></div>`:(!qrLinked&&r.MatriculaRelacionada?`<div class="message"><b>Relacionado con:</b> ${esc(r.MatriculaRelacionada)}${r.ID_Evento?` · Evento ${esc(r.ID_Evento)}`:''}</div>`:'');
      const linkedHtml=relatedCases.length?`<div class="message"><b>${qrLinked?'Incidencias vinculadas por uso de QR':'Incidencias vinculadas'}:</b><div class="actions">${relatedCases.map(x=>`<button type="button" class="secondary inc-linked" data-id="${esc(x.ID_Incidencia)}">${esc(linkedLabel(x))}</button>`).join('')}</div></div>`:'';
      const meaningful=v=>{const x=String(v??'').trim();return x&&!['—','-','No aplica'].includes(x)};
      // F07.1 display only: the window starts at incident creation, never after expiry.
      // Actual closing requires an authorized CONTROL QR scan on the backend.
      const proposalSettings=state.cache.bootstrap?.settings||{};
      const proposalDays=Number(proposalSettings.IncidenciaPlazoPropuestaDias||7);
      const proposalAge=Date.now()-Date.parse(String(r.CreadaEn||''));
      const protectedF114=['2014a6da-6004-4356-ae14-49387033ef93',
        'e4a07773-41f3-4c97-98bf-685db20057cf',
        '82e98a03-9a8f-4a96-bb6f-b3233b769272'];
      const deadlineProposal=!ownerMode&&String(proposalSettings.IncidenciaPlazoPropuestaActiva)==='true'
        &&r.Estado==='Abierta'&&r.Tipo==='QR no disponible'
        &&Number.isInteger(proposalDays)&&proposalDays>=1&&proposalDays<=90
        &&Number.isFinite(proposalAge)&&proposalAge>=0&&proposalAge<=proposalDays*86400000
        &&!protectedF114.includes(String(r.ID_Incidencia||''));
      const deadlineNote=deadlineProposal
        ?'<div class="message"><b>'+esc(t('common.qrWindowTitle'))+'</b> '+proposalDays+' '+esc(t('common.qrWindowInfo'))+'</div>'
        :'';
      const regularizationNote=!ownerMode&&r.RegularizacionDisponible
        ? '<div class="message"><b>'+esc(t('common.ownerRegularizationTitle'))+'</b> '+esc(t('common.ownerRegularizationInfo'))+'</div>'
        : '';
      const attributionNote=r.ViviendaAtribuidaManualmente
        ? '<div class="message"><b>Vivienda atribuida manualmente con posterioridad.</b> La incidencia cuenta en el índice de esta vivienda y en el índice conjunto de su propietario actual. No identifica al responsable en la fecha del hecho.</div>'
        : r.ViviendaAtribuidaPosteriormente
        ? '<div class="message"><b>Vivienda atribuida posteriormente por matrícula.</b> La incidencia cuenta en el índice de esta vivienda y en el índice conjunto de su propietario actual. No identifica al responsable en la fecha del hecho.</div>'
        : r.AsociacionActualNoHistorica
          ? '<div class="message"><b>Coincidencia actual de matrícula y vivienda.</b> La vivienda se muestra como referencia para revisar el expediente. No modifica la vivienda ni el propietario atribuidos en la fecha de la incidencia ni sus puntuaciones.</div>'
          : '';
      const identificationMethod=r.OrigenControl==='QR'?'QR':(r.Tipo==='QR no presentado'?'Matrícula · QR no presentado':'Matrícula');
      const observedIncidentPlate=r.MatriculaObservada||r.MatriculaInfraccion||r.MatriculaHabitualOrigen||r.MatriculaHabitualVehiculo||'';
      const qrAssociatedPlate=r.OrigenControl==='QR'?(r.MatriculaAutorizada||r.MatriculaRelacionada||''):'';
      const technicalItems=[
        ['Método de identificación',identificationMethod],
        ['Matrícula observada',observedIncidentPlate],
        ['Matrícula asociada al QR',qrAssociatedPlate],
        ['Causa',r.Causa||''],
        ['Situación detectada',r.EstadoOrigen||r.Situacion||''],
        ['Vehículo vinculado',linked?(r.MatriculaHabitualVehiculo||r.MatriculaHabitualOrigen||r.MatriculaAutorizada||''):(r.ID_VehiculoRegularizado?'Coincidencia actual (sin atribución histórica): '+r.MatriculaRegularizada:r.EstadoAsociacionPosterior?.startsWith('Revisión manual')?r.EstadoAsociacionPosterior:'')],
        ['Tipo vehículo',linked?(isMoto?'Moto':r.TipoVehiculo||r.TipoVehiculoOrigen||'Vehículo'):''],
        ['Estado actual',linked?r.EstadoVehiculo||'':''],
        ['Estado al crear',linked?r.EstadoVehiculoOrigen||'':''],
        ['Slot origen',linked&&!isMoto?r.SlotOrigen||'':''],
        ['Slot actual',linked&&!isMoto?(r.Slot||r.SlotActual||''):''],
        ['QR al crear',linked&&!isMoto?r.QREstadoOrigen||'':''],
        ['QR actual',linked&&!isMoto?r.EstadoQR||'':'']
      ].filter(([label,v])=>meaningful(v)&&!['Método de identificación','Matrícula observada','Tipo vehículo','Estado actual','Estado al crear','Estado al registrar','QR al crear','QR al registrar','QR actual','Slot actual','Situación detectada'].includes(label));
      if(r.Tipo==='Vehículo inmovilizado / posible abandono'){
        technicalItems.push(['ITV vencida',r.ITV_Vencida||'No verificado'],['Fuga / pérdida',r.FugaLiquidos||'No']);
      }
      const technicalHtml=technicalItems.length?`<details class="incident-technical"><summary>Datos técnicos <span>${technicalItems.length}</span></summary><div class="incident-technical-grid">${technicalItems.map(([k,v])=>`<div><small>${esc(k)}</small><b>${esc(v)}</b></div>`).join('')}</div></details>`:'';
      const followupsHtml=(r.Seguimientos||[]).length?`<section class="incident-detail-section incident-timeline"><div class="incident-section-title"><div><span class="eyebrow">EVOLUCIÓN</span><h4>Seguimientos</h4></div><span class="count">${esc((r.Seguimientos||[]).length)}</span></div>${(r.Seguimientos||[]).map(x=>{const eventCount=eventFollowupCount(x),related=eventFollowupRelated(x),actor=x.NombreUsuario||x.Usuario||'Usuario técnico / ROOT';return `<article class="incident-followup"><div class="incident-followup-head"><div><b>Intento ${esc(x.NumeroIntento||'')}</b><span>${esc(shortDateTime(x.FechaHora))}</span></div>${canSeeActors?`<span class="incident-actor">Registrado por ${esc(actor)}</span>`:''}</div><div class="incident-followup-meta">${x.Situacion?`<div><small>Situación</small><b>${esc(x.Situacion)}</b></div>`:''}${x.MatriculaObservada?`<div><small>Matrícula observada</small><b>${esc(x.MatriculaObservada)}</b></div>`:''}${x.MatriculaAutorizada?`<div><small>Matrícula QR</small><b>${esc(x.MatriculaAutorizada)}</b></div>`:''}</div>${eventCount>1?`<div class="subtle"><b>Evento vinculado:</b> ${esc(eventCount)} incidencias en este intento</div>`:''}${related.length?`<div class="subtle"><b>Relacionadas:</b> ${esc(related.join(' · '))}</div>`:''}${x.Observacion?`<div class="incident-narrative">${esc(x.Observacion)}</div>`:''}${ownerMode?ownerIncidentPhotoLinks(x,'Evidencia seguimiento'):incidentEvidenceLinks(x,'Evidencia seguimiento')}</article>`}).join('')}</section>`:'';
      const auditHtml=canSeeActors?`<div class="incident-audit-line"><span><b>Registrada por:</b> ${esc(r.NombreUsuario||r.Usuario||'Usuario técnico / ROOT')}</span><span>${esc(shortDateTime(r.FechaHora))}</span></div>`:'';
      const resolutionHtml=r.Estado==='Cerrada'?`<section class="incident-resolution"><div class="incident-resolution-head"><div><span class="eyebrow">RESOLUCIÓN</span><h4>${esc(r.AccionCierre||'Sin actuación')}</h4></div><span class="status">Cerrada</span></div><div class="incident-resolution-meta"><div><small>Fecha y hora</small><b>${esc(shortDateTime(r.FechaCierre))}</b></div>${canSeeActors?`<div><small>Cerrada por</small><b>${esc(r.NombreUsuarioCierre||r.UsuarioCierre||'Usuario técnico / ROOT')}</b></div>`:''}</div>${r.ComentarioCierre?`<div class="incident-narrative">${esc(r.ComentarioCierre)}</div>`:''}</section>`:'';
      host.innerHTML=parkingIncidentCaseFrame({
        row:r,plate:incidentPlate(r),title:'EXPEDIENTE DE INCIDENCIA',actions:topActions,
        overview:`
            <div><small>Vivienda</small><b>${esc(incidentHouse(r))}</b></div>
            <div><small>Fecha de registro</small><b>${esc(shortDateTime(r.FechaHora))}</b></div>
            <div><small>Vehículo</small><b>${esc(incidentPlate(r))} · ${esc(linked?r.EstadoVehiculo||'No informado':r.ID_VehiculoRegularizado?'Coincidencia actual · '+r.EstadoVehiculoRegularizado:r.EstadoAsociacionPosterior?.startsWith('Revisión manual')?'Revisión manual':'No informado')}</b></div>`,
        main:`
              <details class="parking-case-section parking-case-extra">
                <summary>Identificación y origen</summary>
                <div class="incident-primary-grid">
                  <div><small>Identificación</small><b>${esc(identificationMethod)}</b></div>
                  <div><small>Origen</small><b>${esc(r.OrigenControl||'Manual')}</b></div>
                  ${r.Situacion?`<div><small>Situación</small><b>${esc(r.Situacion)}</b></div>`:''}
                </div>
              </details>
              <section class="parking-case-section">        <section class="incident-detail-section">
          <div class="incident-section-title"><div><span class="eyebrow">REGISTRO INICIAL</span><h4>Hechos registrados</h4></div></div>
          <div class="incident-narrative">${esc(r.Descripcion||'Sin descripción.')}</div>
          ${ownerMode?'':attributionNote+regularizationNote+deadlineNote+relationHtml+linkedHtml}
          ${r.MatriculaAutorizada&&['QR no corresponde con matrícula','Uso indebido','Acceso no autorizado'].includes(r.Tipo)&&r.OrigenControl==='QR'?`<div class="subtle"><b>Matrícula asociada al QR:</b> ${esc(r.MatriculaAutorizada)}</div>`:''}
          <div class="incident-evidence-section">
            <div class="incident-section-title compact"><h4>Evidencias iniciales</h4></div>
            <div class="incident-main-evidence">${ownerMode?ownerIncidentPhotoLinks(r,'Evidencia inicial'):incidentEvidenceLinks(r,'Evidencia inicial')}</div>
          </div>
        </section>
</section>
              <div class="parking-case-followups">${followupsHtml}</div>
              <div class="parking-case-resolution">${resolutionHtml}</div>`,
        sidebar:`
              <section class="parking-case-section">
                <h4>Estado actual del vehículo</h4>
                <div class="incident-primary-grid">
                  <div><small>Tipo de vehículo</small><b>${esc(linked?(isMoto?'Moto':r.TipoVehiculo||r.TipoVehiculoOrigen||'No informado'):'No informado')}</b></div>
                  <div><small>Estado actual</small><b>${esc(linked?r.EstadoVehiculo||'No informado':'No informado')}</b></div>
                  ${!isMoto&&linked&&r.EstadoQR?`<div><small>QR actual</small><b>${esc(r.EstadoQR)}</b></div>`:''}
                  ${!isMoto&&linked&&(r.Slot||r.SlotActual)?`<div><small>Slot actual</small><b>${esc(r.Slot||r.SlotActual)}</b></div>`:''}
                </div>
                <details class="parking-case-extra parking-case-inline-extra">
                  <summary>Datos originales del vehículo</summary>
                  <div class="incident-primary-grid">
                    <div><small>Estado al registrar</small><b>${esc(r.EstadoVehiculoOrigen||'No informado')}</b></div>
                    ${!isMoto?`<div><small>QR al registrar</small><b>${esc(r.QREstadoOrigen||'No informado')}</b></div>`:''}
                    ${!isMoto&&r.SlotOrigen?`<div><small>Slot origen</small><b>${esc(r.SlotOrigen)}</b></div>`:''}
                    ${qrAssociatedPlate?`<div><small>Matrícula asociada al QR</small><b>${esc(qrAssociatedPlate)}</b></div>`:''}
                  </div>
                </details>
              </section>
              ${auditHtml}
              ${!ownerMode&&technicalHtml?`<section class="parking-case-section">${technicalHtml}</section>`:""}
              ${ownerMode?`<section class="parking-case-section"><h4>Documentos</h4><p class="muted">Consulta el PDF de esta incidencia.</p><div class="actions"><button type="button" class="secondary" id="owner-incident-pdf">${esc(ownerIncidentCaseText(r.Estado==='Cerrada'?'finalPdf':'downloadPreview'))}</button></div></section>`:`<div class="parking-case-score">${parkingCompliancePanel(r,rows).replace('id="incident-compliance-panel"','id="incident-compliance-detail-panel"')}</div>`}`,
        tail:'<div id="incident-close-editor"></div>'
      });
      if(ownerMode){
        const button=$('#owner-incident-pdf');
        if(button)button.onclick=async()=>{
          busy(button);
          try{
            // The authorized PDF flow downloads in one click. Open cases use
            // jsPDF's save() with strict photographic evidence; closed cases
            // use the authenticated final-PDF endpoint.
            await openIncidentPdfForRow(r,incidentHouse(r));
          }catch(error){
            toast(error?.message==='OFFICIAL_PDF_PHOTO_UNAVAILABLE'
              ?ownerIncidentCaseText('photoError')
              :(error?.message||ownerIncidentCaseText('pdfError')),true);
          }finally{busy(button,false)}
        };
      }
      const rootMaintenance=$('#inc-root-maintenance');
      if(rootMaintenance)rootMaintenance.onclick=()=>{
        if(state.user?.IsRoot===true||hasUiRole('ADMIN'))openRootMaintenance(r);
      };
      $('#inc-detail-close').onclick=()=>{host.innerHTML='';const editor=$('#incident-editor');if(editor)editor.innerHTML='';};const pdfBtn=$('#inc-detail-pdf');if(pdfBtn)pdfBtn.onclick=async()=>{busy(pdfBtn);try{await openIncidentPdfForRow(r,recordHousingLabel(r,h));toast(r.Estado==='Cerrada'?'PDF oficial descargado.':'PDF generado.')}catch(e){toast(e.message||'No se pudo generar el PDF.',true)}finally{busy(pdfBtn,false)}};document.querySelectorAll('.inc-linked').forEach(b=>b.onclick=()=>detail(rows.find(x=>x.ID_Incidencia===b.dataset.id)));
      // DOC-01: an official closed report is server-only and immutable.
      // A missing report may be prepared from the sealed closure snapshot, never
      // reconstructed and uploaded from mutable browser state.
      const officialPdf=$('#inc-detail-official-pdf');
      if(officialPdf)officialPdf.onclick=async()=>{
        busy(officialPdf);
        try{
          let result=await call('downloadIncidentPdf',{id:r.ID_Incidencia});
          if(result?.missing){
            if(!(state.user?.IsRoot===true||hasUiRole('ADMIN')))
              throw new Error('No existe un documento disponible para este expediente. Contacta con administración.');
            try{
              await call('prepareOfficialPdf',{id:r.ID_Incidencia});
            }catch(error){
              if(!/Missing sealed closing snapshot/i.test(String(error?.message||'')))
                throw error;
              const inspection=await call('inspectHistoricalPdf',{id:r.ID_Incidencia});
              if(inspection?.eligible){
                await reviewHistoricalIncidentPdf(r,recordHousingLabel(r,h),inspection);
                return;
              }
              throw new Error('Expediente anterior al sellado: informe histórico pendiente de revisión y habilitación por ADMIN/ROOT.');
            }
            result=await call('downloadIncidentPdf',{id:r.ID_Incidencia});
          }
          if(result?.missing||!result?.url)
            throw new Error('El documento sigue pendiente. Requiere revisión de administración.');
          await downloadIncidentPdfFile(result.url,r,result.document_kind||'SEALED_ORIGINAL');
          if(state.user?.IsRoot===true||hasUiRole('ADMIN')){
            if(result.document_kind==='HISTORICAL_REISSUE'){
              // An existing issued historical PDF is not replaced. Offer an
              // explicitly reviewed V2 only when backend correction is enabled.
              try{
                const inspection=await call('inspectHistoricalPdfCorrection',{id:r.ID_Incidencia});
                if(inspection?.eligible){
                  const host=$('#incident-close-editor');
                  if(host){
                    host.innerHTML='<section class="message">'+
                      '<p>La primera emisión permanece archivada. Existe una corrección de presentación V2 disponible para revisión.</p>'+
                      '<button type="button" id="hist-pdf-correction-start">Revisar rectificación V2</button>'+
                      '</section>';
                    $('#hist-pdf-correction-start').onclick=()=>reviewHistoricalIncidentPdf(
                      r,recordHousingLabel(r,h),inspection,{correction:true}
                    ).catch(error=>toast(error?.message||'No se pudo revisar el PDF V2.',true));
                  }
                }
              }catch(_error){ /* Never block the existing document download. */ }
            }
            if(result.document_kind==='HISTORICAL_REISSUE_CORRECTED_V2'){
              const host=$('#incident-close-editor');
              if(host){
                host.innerHTML='<section class="message">'+
                  '<p>La versión V2 está archivada. La primera emisión se conserva para auditoría.</p>'+
                  '<button type="button" id="hist-pdf-original-download">Descargar primera emisión V1</button>'+
                  '</section>';
                $('#hist-pdf-original-download').onclick=async()=>{
                  try{
                    const original=await call('downloadHistoricalPdfOriginal',{id:r.ID_Incidencia});
                    await downloadIncidentPdfFile(original.url,r,original.document_kind);
                  }catch(error){toast(error?.message||'No se pudo descargar V1.',true);}
                };
              }
            }
          }
        }catch(e){toast(e.message||'No se pudo preparar o abrir el PDF oficial.',true)}
        finally{busy(officialPdf,false)}
      };
      const close=$('#inc-detail-close-case');
      if(close)close.onclick=()=>{
        $('#incident-close-editor').innerHTML=`<form class="form" id="incident-close-form" style="margin-top:1rem"><div class="field"><label>Acción realizada</label><select name="AccionCierre" id="incident-close-action" required><option value="">Selecciona una acción</option>${actions.map(x=>`<option value="${esc(x)}">${esc(actionLabel(x))}</option>`).join('')}</select></div><div class="field wide"><label>Comentario de cierre</label><textarea name="ComentarioCierre" placeholder="Qué se hizo, contacto con propietario, observaciones..." required></textarea></div><div class="message wide" id="incident-action-help"></div><div class="wide actions"><button>CONFIRMAR Y CERRAR</button><button type="button" class="secondary" id="cancel-close-inc">Cancelar</button></div></form>`;
        const actionSel=$('#incident-close-action'),help=$('#incident-action-help');
        const refreshAction=()=>{const a=actionSel.value;const mismatch=r.Tipo==='QR no corresponde con matrícula';const messages={'Revocar QR':mismatch?`Se revocará el QR presentado, perteneciente a ${qrOwnerPlate}. El vehículo observado ${observedPlate} no cambia de estado.`:'El QR quedará revocado. El vehículo seguirá activo.','Renovar QR':'El QR anterior quedará invalidado y se generará uno nuevo.','Suspender vehículo':mismatch?`Se suspenderá el vehículo observado ${observedPlate}. El QR presentado de ${qrOwnerPlate} no se modifica.`:(isMoto?'La moto quedará suspendida.':'El vehículo quedará suspendido, liberará su slot y quedará sin QR asignado.'),'Mantener suspensión':mismatch?`La incidencia se cerrará manteniendo suspendido el vehículo observado ${observedPlate}.`:'La incidencia se cerrará manteniendo el vehículo suspendido.','Aviso al propietario':'Se registrará que se realizó un aviso. Esta acción no envía automáticamente un email ni una notificación.','Datos corregidos':'Se registrará que los datos fueron corregidos. Esta acción no modifica automáticamente la ficha del vehículo o vivienda.'};help.textContent=messages[a]||'La incidencia se cerrará con la acción seleccionada.'};
        const updateCompliancePreview=action=>{const panel=$('#incident-compliance-detail-panel');if(panel)panel.outerHTML=parkingCompliancePanel(r,rows,action?{action}:{}).replace('id="incident-compliance-panel"','id="incident-compliance-detail-panel"')};
        actionSel.onchange=()=>{refreshAction();updateCompliancePreview(actionSel.value)};refreshAction();
        $('#cancel-close-inc').onclick=()=>{$('#incident-close-editor').innerHTML='';updateCompliancePreview('')};
        $('#incident-close-form').onsubmit=async e=>{e.preventDefault();const data=Object.fromEntries(new FormData(e.target)),action=data.AccionCierre;if(!action){toast('Selecciona la acción realizada.',true);return}if(!data.ComentarioCierre?.trim()){toast('El comentario de cierre es obligatorio.',true);return}const mutating=['Revocar QR','Suspender vehículo'].includes(action),mismatch=r.Tipo==='QR no corresponde con matrícula',effects={'Revocar QR':mismatch?`Se revocará únicamente el QR presentado de ${qrOwnerPlate}.`:'El vehículo seguirá activo y su QR quedará revocado.','Suspender vehículo':mismatch?`Se suspenderá únicamente el vehículo observado ${observedPlate}.`:(isMoto?'La moto quedará suspendida.':'El vehículo quedará suspendido, liberará su slot y quedará sin QR asignado.'),'Dar de baja':isMoto?'La moto quedará de baja.':'El vehículo quedará de baja, liberará el slot y quedará sin QR asignado.'},target=action==='Revocar QR'&&mismatch?qrOwnerPlate:observedPlate;if(mutating&&!confirm(`${actionLabel(action)}.\n\n${effects[action]||''}\n\nObjetivo: ${target}.\n\n¿Confirmar y cerrar la incidencia?`))return;const b=e.submitter;busy(b);try{await call('closeIncident',Object.assign({id:r.ID_Incidencia},data));
      // El cierre está confirmado. Un error documental no revierte la incidencia.
      try {
        const pdf=await call('prepareOfficialPdf',{id:r.ID_Incidencia});
        toast(t(pdf?.ok===true?'common.pdfPrepared':'common.pdfPending'));
      } catch(pdfError) {
        console.warn('Preparación del PDF pendiente:',pdfError);
        toast(t('common.pdfPending'),true);
      }

            invalidateClientParkingData();incidents()}catch(x){toast(x.message,true);busy(b,false)}};
      };
      host.scrollIntoView({behavior:'smooth',block:'start'});
    };
    const dossierIncidentItem=(r,closed)=>{const rel=relationCount(r),when=lastActivity(r)||r.FechaHora;return `<article class="incident-dossier-item ${closed?'is-closed':''}"><div class="incident-dossier-item-main"><div class="incident-dossier-item-title"><b>${esc(incidentPlate(r))}</b><strong class="incident-dossier-item-type">${esc(r.Tipo||'Incidencia')}</strong>${r.Situacion?`<span>${esc(r.Situacion)}</span>`:''}</div><div class="incident-dossier-item-meta"><span class="incident-priority ${String(r.Prioridad||'Normal').toLowerCase()}">${esc(r.Prioridad||'Normal')}</span><span>${esc(r.Intentos||1)} intento(s)</span><span>${esc(shortDateTime(when))}</span>${rel?`<span>${rel} relacionado(s)</span>`:''}</div>${r.Descripcion?`<div class="subtle incident-dossier-description">${esc(r.Descripcion)}</div>`:''}</div><button type="button" class="secondary inc-dossier-incident" data-id="${esc(r.ID_Incidencia)}">Ver detalle</button></article>`};
    const showDossier=key=>{
      const items=rowsForDossier(key).sort((a,b)=>activityTs(b)-activityTs(a)),host=$('#incident-dossier');if(!items.length){host.innerHTML='';return}
      const current=items[0],plate=incidentPlate(current),house=incidentHouse(current),dossierTitle=groupByOwner?(key==='OWNER:UNASSIGNED'?'Vivienda sin propietario actual':housingMap[current.ID_Vivienda]?.Propietario||'Propietario actual sin nombre'):groupByHousing?(key==='HOUSING:unassigned'?'Vivienda sin identificar':house):plate,dossierSubtitle=groupByOwner?`${new Set(items.map(r=>r.ID_Vivienda).filter(Boolean)).size} vivienda(s) vinculada(s)`:groupByHousing?`${new Set(items.map(incidentPlate).filter(p=>p!=='SIN MATRÍCULA')).size} matrícula(s) vinculada(s)`:(house||'Sin vivienda asociada'),open=items.filter(r=>r.Estado!=='Cerrada'),closed=items.filter(r=>r.Estado==='Cerrada'),attempts=open.reduce((n,r)=>n+Number(r.Intentos||1),0),relations=[...new Set(items.flatMap(r=>incidentRelatedPlatesClient(r,incidentRelatedCasesClient(r,rows),incidentPlate)))],vehicleState=current.EstadoVehiculo||current.EstadoVehiculoOrigen||'';
      host.innerHTML=`<section class="card incident-dossier-detail"><div class="head"><div><div class="eyebrow">EXPEDIENTE</div><h2>${esc(dossierTitle)}</h2><div class="muted">${esc(dossierSubtitle)}${!groupByOwner&&!groupByHousing&&vehicleState?` · Estado del vehículo: ${esc(vehicleState)}`:''}</div></div><button type="button" class="secondary" id="incident-dossier-close">Cerrar expediente</button></div><div class="incident-dossier-metrics"><div><b>${open.length}</b><span>Abiertas</span></div><div><b>${attempts}</b><span>Intentos abiertos</span></div><div><b>${closed.length}</b><span>Resueltas</span></div><div><b>${relations.length}</b><span>Relacionados</span></div></div>${relations.length?`<div class="message incident-dossier-relations"><b>Vehículos relacionados:</b> ${relations.map(x=>`<span>${esc(x)}</span>`).join(' · ')}</div>`:''}<div class="incident-dossier-section"><div class="incident-dossier-section-head"><h3>Incidencias abiertas</h3><span>${open.length}</span></div>${open.length?open.map(r=>dossierIncidentItem(r,false)).join(''):'<div class="empty compact-empty">No hay incidencias abiertas.</div>'}</div><div class="incident-dossier-section"><div class="incident-dossier-section-head"><h3>Histórico resuelto</h3><span>${closed.length}</span></div>${closed.length?closed.slice(0,8).map(r=>dossierIncidentItem(r,true)).join(''):'<div class="empty compact-empty">No hay incidencias resueltas.</div>'}${closed.length>8?`<div class="subtle">Se muestran las 8 más recientes de ${closed.length}.</div>`:''}</div></section>`;
      $('#incident-dossier-close').onclick=()=>host.innerHTML='';document.querySelectorAll('.inc-dossier-incident').forEach(b=>b.onclick=()=>{const target=rows.find(r=>r.ID_Incidencia===b.dataset.id);if(target)detail(target)});host.scrollIntoView({behavior:'smooth',block:'start'});
    };
    const renderSummary=()=>{if(ownerMode)return;const open=rows.filter(r=>r.Estado!=='Cerrada'),critical=open.filter(r=>String(r.Prioridad||'').toLowerCase()==='crítica'),vehicleKeys=new Set(open.map(incidentPlate).filter(x=>x!=='SIN MATRÍCULA')),attempts=open.reduce((n,r)=>n+Number(r.Intentos||1),0);$('#inc-stat-open').textContent=open.length;$('#inc-stat-critical').textContent=critical.length;$('#inc-stat-vehicles').textContent=vehicleKeys.size;$('#inc-stat-attempts').textContent=attempts};
    const renderDossiers=list=>{
      const grouped=new Map();list.forEach(r=>{const key=dossierKey(r);if(!grouped.has(key))grouped.set(key,[]);grouped.get(key).push(r)});
      const groups=[...grouped.entries()].map(([key,items])=>{const all=rowsForDossier(key),openAll=all.filter(r=>r.Estado!=='Cerrada'),latest=all.slice().sort((a,b)=>activityTs(b)-activityTs(a))[0]||items[0],rank=Math.max(0,...openAll.map(r=>priorityRank(r.Prioridad)));const score=!ownerMode&&(groupByOwner?!!currentIncidentOwner(latest):groupByHousing?!!latest.ID_Vivienda:false)?parkingScore(all,{rules:parkingComplianceActiveRules()}).score:null,openAttempts=[...new Map(openAll.map(r=>[r.ID_Incidencia,r])).values()].reduce((n,r)=>n+Math.max(1,Number(r.Intentos)||1),0);return {key,items,all,openAll,latest,rank,score,openAttempts}}).sort((a,b)=>!groupByOwner&&!groupByHousing?(b.openAttempts-a.openAttempts||b.all.length-a.all.length||activityTs(b.latest)-activityTs(a.latest)):(Number(a.score===null)-Number(b.score===null)||(a.score??0)-(b.score??0)||b.openAll.length-a.openAll.length||activityTs(b.latest)-activityTs(a.latest)));
      const pages=Math.max(1,Math.ceil(groups.length/PAGE_SIZE));page=Math.min(page,pages);const slice=groups.slice((page-1)*PAGE_SIZE,page*PAGE_SIZE);$('#incident-count').textContent=`${groups.length} expediente${groups.length===1?'':'s'} · ${list.length} incidencia${list.length===1?'':'s'}`;
      $('#incident-dossier-list').innerHTML=slice.map(g=>{const plate=incidentPlate(g.latest),house=incidentHouse(g.latest),owner=g.key==='OWNER:UNASSIGNED'?'Vivienda sin propietario actual':housingMap[g.latest.ID_Vivienda]?.Propietario||'Propietario actual sin nombre',attempts=g.openAll.reduce((n,r)=>n+Number(r.Intentos||1),0),relations=[...new Set(g.all.flatMap(r=>incidentRelatedPlatesClient(r,incidentRelatedCasesClient(r,rows),incidentPlate)))],openTypes=[...new Set(g.openAll.map(r=>r.Tipo+(r.Situacion?` · ${r.Situacion}`:'')))],critical=g.openAll.some(r=>priorityRank(r.Prioridad)===4),last=lastActivity(g.latest),title=groupByOwner?owner:groupByHousing?(g.key==='HOUSING:unassigned'?'Vivienda sin identificar':house):plate,subtitle=groupByOwner?`${new Set(g.all.map(r=>r.ID_Vivienda).filter(Boolean)).size} vivienda(s) vinculada(s)`:house||'Sin vivienda asociada';return `<article class="card incident-dossier-card ${critical?'has-critical':''}"><div class="incident-dossier-card-main"><div class="incident-dossier-card-title"><div><b class="incident-dossier-plate">${esc(title)}</b><span class="subtle">${esc(subtitle)}</span></div><div class="incident-dossier-status">${critical?'<span class="incident-priority crítica">Crítica</span>':''}<span class="status ${g.openAll.length?'bad':''}">${g.openAll.length} abierta${g.openAll.length===1?'':'s'}</span></div></div><div class="incident-dossier-card-metrics"><span><b>${!ownerMode&&(groupByOwner||groupByHousing)?(g.score===null?'No evaluable':g.score+'/100'):g.openAttempts}</b> ${!ownerMode&&(groupByOwner||groupByHousing)?'índice de cumplimiento':'intentos abiertos'}</span><span><b>${attempts}</b> intentos abiertos</span><span><b>${relations.length}</b> relacionados</span><span>Última actividad <b>${esc(shortDateTime(last))}</b></span></div><div class="incident-dossier-tags">${openTypes.slice(0,3).map(x=>`<span>${esc(x)}</span>`).join('')}${openTypes.length>3?`<span>+${openTypes.length-3}</span>`:''}</div></div><div class="incident-dossier-card-action"><button type="button" class="secondary inc-open-dossier" data-key="${esc(g.key)}">Ver expediente</button></div></article>`}).join('')||'<div class="card empty">No hay expedientes que coincidan con los filtros.</div>';
      $('#incident-pager').innerHTML=pagerHtml('incident',page,groups.length);document.querySelectorAll('.inc-open-dossier').forEach(b=>b.onclick=()=>showDossier(b.dataset.key));const prev=$('#incident-prev'),next=$('#incident-next');if(prev)prev.onclick=()=>{page--;render()};if(next)next.onclick=()=>{page++;render()};
    };
    const bulkSelection=new Set();
    const bulkEnabled=!ownerMode&&hasUiRole('ADMIN');
    const bulkButton=$('#incident-bulk-download');
    const collageButton=$('#incident-unregistered-collage');
    // Collage always includes every OPEN unregistered vehicle incident in this authorized community.
    // Existing table filters and bulk ZIP selection do not affect its contents.
    const collageCandidates=()=>rows.filter(row=>row.Tipo==='Matrícula no registrada'&&row.Estado==='Abierta'&&unregisteredCollageItems([row]).length>0);
    const bulkSelectedRows=()=>rows.filter(r=>bulkSelection.has(String(r.ID_Incidencia)));
    function updateBulkControls(filteredRows){
      if(!bulkEnabled||!bulkButton)return;
      const available=new Set(filteredRows.map(r=>String(r.ID_Incidencia)));
      const count=[...bulkSelection].filter(id=>available.has(id)).length;
      bulkButton.textContent=`Descargar ZIP (${count})`;
      bulkButton.disabled=!count;
      if(collageButton){
        const eligible=collageCandidates();
        collageButton.disabled=!eligible.length;
        collageButton.textContent='Descargar collage ('+eligible.length+')';
      }
      const selectedVisible=$('#incident-select-visible');
      if(selectedVisible){
        const pageIds=filteredRows.slice((page-1)*PAGE_SIZE,page*PAGE_SIZE).map(r=>String(r.ID_Incidencia));
        selectedVisible.checked=!!pageIds.length&&pageIds.every(id=>bulkSelection.has(id));
        selectedVisible.indeterminate=pageIds.some(id=>bulkSelection.has(id))&&!selectedVisible.checked;
      }
    }
    const selectAllFiltered=$('#incident-bulk-select-filtered');
    if(selectAllFiltered)selectAllFiltered.onclick=()=>{
      const available=filtered();
      available.forEach(row=>bulkSelection.add(String(row.ID_Incidencia)));
      render();
    };
    const clearBulk=$('#incident-bulk-clear');
    if(clearBulk)clearBulk.onclick=()=>{bulkSelection.clear();render()};
    // Preview all open unregistered vehicle incidents, regardless of UI filters or ZIP selection.
    if(collageButton)collageButton.onclick=async()=>{
      if(!bulkEnabled)return;
      const source=collageCandidates();
      const items=unregisteredCollageItems(source);
      if(!items.length){toast('No hay fotografías de incidencias abiertas de vehículos no registrados.',true);return}
      const existing=document.getElementById('incident-collage-preview');
      if(existing)existing.remove();
      const overlay=document.createElement('div');
      overlay.id='incident-collage-preview';
      overlay.setAttribute('role','dialog');
      overlay.setAttribute('aria-modal','true');
      overlay.setAttribute('aria-label','Previsualizar collage de vehículos no registrados');
      overlay.style.cssText='position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;padding:1rem';
      overlay.innerHTML=`<section class="card" style="width:min(780px,100%);max-height:90vh;overflow:auto;padding:1rem" role="document">
        <h2>Previsualizar collage</h2>
        <p>${source.length} incidencias · ${new Set(items.map(item=>item.plate)).size} matrículas · ${items.length} fotografías</p>
        <p class="muted">Incluye todas las incidencias abiertas de tipo «Matrícula no registrada» con fotografías, independientemente de los filtros de la tabla.</p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:.75rem;max-height:48vh;overflow:auto">
          ${items.map(item=>`<figure style="margin:0"><img src="${esc(item.url)}" alt="Evidencia ${esc(item.plate)}" loading="lazy" style="width:100%;height:130px;object-fit:contain"><figcaption>${esc(item.plate)} · ${esc(String(item.date).slice(0,10))} · INC ${esc(String(item.incidentId).slice(0,8))}</figcaption></figure>`).join('')}
        </div>
        <div class="actions" style="margin-top:1rem">
          <button type="button" id="incident-collage-confirm">Descargar PDF</button>
          <button type="button" class="secondary" id="incident-collage-cancel">Cancelar</button>
        </div></section>`;
      document.body.appendChild(overlay);
      const previouslyFocused=document.activeElement;
      const close=()=>{overlay.remove();previouslyFocused?.focus?.()};
      const cancel=overlay.querySelector('#incident-collage-cancel');
      cancel.onclick=close;
      overlay.addEventListener('click',event=>{if(event.target===overlay)close()});
      overlay.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();close()}});
      const confirmDownload=overlay.querySelector('#incident-collage-confirm');
      confirmDownload.focus();
      confirmDownload.onclick=async()=>{
        confirmDownload.disabled=true;cancel.disabled=true;
        try{
          const result=await downloadUnregisteredCollage(source,(done,total)=>{
            confirmDownload.textContent='Preparando '+done+'/'+total;
          });
          close();
          toast('Collage descargado: '+result.photos+' fotografías de '+result.vehicles+' matrículas.');
        }catch(error){
          toast(error.message||'No se pudo generar el collage.',true);
          confirmDownload.textContent='Reintentar descarga';
          confirmDownload.disabled=false;cancel.disabled=false;
        }
      };
    };
    if(bulkButton)bulkButton.onclick=async()=>{
      const eligible=new Set(filtered().map(r=>String(r.ID_Incidencia)));
      const selection=bulkSelectedRows().filter(r=>eligible.has(String(r.ID_Incidencia)));
      if(!selection.length)return;
      if(!confirm(`¿Descargar ${selection.length} informes seleccionados en un ZIP?`))return;
      bulkButton.disabled=true;
      try{
        const result=await incidentBulkPdfZip(selection,incidentHouse,(n,total)=>{bulkButton.textContent=`Preparando ${n}/${total}…`});
        saveIncidentBulkZip(result.blob);
        toast(`ZIP preparado: ${result.added} informes; ${result.failed.length} no disponibles.`,!!result.failed.length);
      }catch(error){toast(error.message||'No se pudo descargar el ZIP.',true)}
      finally{updateBulkControls(filtered())}
    };
    const renderList=list=>{
      const pages=Math.max(1,Math.ceil(list.length/PAGE_SIZE));page=Math.min(page,pages);const slice=list.slice((page-1)*PAGE_SIZE,page*PAGE_SIZE);$('#incident-count').textContent=`Mostrando ${slice.length?((page-1)*PAGE_SIZE+1):0}–${Math.min(page*PAGE_SIZE,list.length)} de ${list.length}`;
      $('#incident-body').innerHTML=slice.map(r=>{const plate=incidentPlate(r),house=incidentHouse(r);return `<tr>${bulkEnabled?`<td data-label="Seleccionar"><input type="checkbox" class="incident-bulk-check" data-id="${esc(r.ID_Incidencia)}" ${bulkSelection.has(String(r.ID_Incidencia))?'checked':''} aria-label="Seleccionar incidencia ${esc(r.ID_Incidencia)}"></td>`:''}<td data-label="Fecha">${esc(shortDateTime(r.FechaHora))}</td>${ownerMode?'':`<td data-label="Último QR">${r.UltimoControlError?'<span class="subtle" title="Consulta de controles fallida">No disponible</span>':r.UltimoQR?esc(shortDateTime(r.UltimoQR)):'—'}</td><td data-label="Última búsqueda">${r.UltimoControlError?'<span class="subtle" title="Consulta de controles fallida">No disponible</span>':r.UltimaBusquedaMatricula?esc(shortDateTime(r.UltimaBusquedaMatricula)):'—'}</td>`}<td data-label="Matrícula"><b>${esc(plate)}</b></td><td data-label="Vivienda">${esc(house)}</td><td data-label="Incidencia"><b>${esc(r.Tipo)}</b>${r.Situacion?`<div class="subtle">Situación: ${esc(r.Situacion)}</div>`:''}${r.Causa?`<div class="subtle">Causa: ${esc(r.Causa)}</div>`:''}</td><td data-label="Prioridad"><span class="incident-priority ${String(r.Prioridad||'Normal').toLowerCase()}">${esc(r.Prioridad||'Normal')}</span></td><td data-label="Intentos"><b>${esc(r.Intentos||1)}</b>${r.UltimoSeguimiento?`<span class="subtle">${esc(shortDateTime(r.UltimoSeguimiento))}</span>`:''}</td><td data-label="Estado"><span class="status ${r.Estado==='Cerrada'?'':'bad'}">${esc(r.Estado||'Abierta')}</span></td><td data-label="Acciones">${ownerMode?`<button type="button" class="secondary inc-view" data-id="${esc(r.ID_Incidencia)}">Ver detalle</button><button type="button" class="secondary owner-row-pdf" data-id="${esc(r.ID_Incidencia)}">${esc(ownerIncidentCaseText(r.Estado==='Cerrada'?'finalPdf':'downloadPreview'))}</button>`:actionMenuHtml(`<button class="secondary inc-view" data-id="${esc(r.ID_Incidencia)}">Ver</button><button class="secondary inc-row-dossier" data-key="${esc(dossierKey(r))}">Expediente</button>`)}</td>${ownerMode?`<td data-label="Resolución">${r.Estado==='Cerrada'?`<b>Acción realizada:</b> ${esc(r.AccionCierre||'—')}<br><b>Comentario:</b> ${esc(r.ComentarioCierre||'—')}<br><span class="subtle">Fecha de cierre: ${esc(r.FechaCierre?shortDateTime(r.FechaCierre):'—')}</span>`:'—'}</td>`:''}</tr>`}).join('');$('#incident-empty').classList.toggle('hide',!!list.length);$('#incident-pager').innerHTML=pagerHtml('incident',page,list.length);document.querySelectorAll('.inc-view').forEach(b=>b.onclick=()=>detail(rows.find(r=>r.ID_Incidencia===b.dataset.id)));document.querySelectorAll('.inc-row-dossier').forEach(b=>b.onclick=()=>showDossier(b.dataset.key));document.querySelectorAll('.owner-row-pdf').forEach(b=>b.onclick=async()=>{
        const row=rows.find(r=>r.ID_Incidencia===b.dataset.id);
        if(!row)return;
        busy(b);
        try{
          await openIncidentPdfForRow(row,incidentHouse(row));
        }catch(error){
          toast(error?.message==='OFFICIAL_PDF_PHOTO_UNAVAILABLE'
            ?ownerIncidentCaseText('photoError')
            :(error?.message||ownerIncidentCaseText('pdfError')),true);
        }finally{busy(b,false)}
      });if(bulkEnabled){document.querySelectorAll('.incident-bulk-check').forEach(b=>b.onchange=()=>{b.checked?bulkSelection.add(b.dataset.id):bulkSelection.delete(b.dataset.id);updateBulkControls(list)});const selectVisible=$('#incident-select-visible');if(selectVisible)selectVisible.onchange=()=>{const pageRows=list.slice((page-1)*PAGE_SIZE,page*PAGE_SIZE);pageRows.forEach(row=>selectVisible.checked?bulkSelection.add(String(row.ID_Incidencia)):bulkSelection.delete(String(row.ID_Incidencia)));renderList(list)}}updateBulkControls(list);const prev=$('#incident-prev'),next=$('#incident-next');if(prev)prev.onclick=()=>{page--;render()};if(next)next.onclick=()=>{page++;render()};
    };
    const render=()=>{const list=filtered();if(!ownerMode)state.cache.incidentsFiltered=list;const eligible=new Set(list.map(r=>String(r.ID_Incidencia)));for(const id of bulkSelection)if(!eligible.has(id))bulkSelection.delete(id);renderSummary();const dossiers=viewMode==='dossiers';$('#incident-dossier-list').classList.toggle('hide',!dossiers);$('#incident-flat-list').classList.toggle('hide',dossiers);$('#incident-view-dossiers').classList.toggle('active',dossiers&&!groupByHousing&&!groupByOwner);$('#incident-view-housing').classList.toggle('active',dossiers&&groupByHousing);if(!ownerMode)$('#incident-view-owner').classList.toggle('active',dossiers&&groupByOwner);$('#incident-view-list').classList.toggle('active',!dossiers);if(dossiers)renderDossiers(list);else renderList(list);updateBulkControls(list)};
    // Load historical reports from parking_weekly_reports table
    async function loadHistoricalReports() {
      try {
        const response = await call('listWeeklyReports');
        const reports = Array.isArray(response) ? response : (response?.reports || []);
        const select = $('#incident-report-history');
        if (!select) return;
        // Keep the first option (placeholder)
        select.innerHTML = '<option value="">— Informes guardados —</option>';
        for (const r of reports) {
          if (r.state === 'ready' && r.period_start && r.period_end) {
            const opt = document.createElement('option');
            opt.value = r.period_start;
            opt.dataset.periodEnd = r.period_end;
            opt.textContent = `${r.period_start} → ${r.period_end} (${r.generated_at ? parkingMadridDateOnly(r.generated_at).split('-').reverse().join('/') : 'sin fecha'})`;
            select.appendChild(opt);
          }
        }
      } catch (e) {
        // Una consulta iniciada en una sesión anterior no debe reabrir ni
        // contaminar la pantalla de login tras SIGNED_OUT.
        if(state.authClosing||!state.token||!$('#incident-report-history'))return;
        console.error('Failed to load historical reports:', e);
      }
    }

    // Initial load of historical reports
    if (!ownerMode&&hasUiRole('ADMIN')) loadHistoricalReports();

    const currentWeeklyButton=$('#incident-weekly-current-download');
    if(currentWeeklyButton)currentWeeklyButton.onclick=async()=>{
      busy(currentWeeklyButton,true);
      try{
        const result=await call('downloadCurrentWeeklyReport');
        const period=currentWeekMadrid();
        if(!(result?.blob instanceof Blob)||!result.blob.size)throw new Error('Excel provisional vacío.');
        const sunday=new Date(Date.parse(period.end+'T12:00:00Z')-86400000).toISOString().slice(0,10);
        const objectUrl=URL.createObjectURL(result.blob);
        try{
          const anchor=document.createElement('a');
          anchor.href=objectUrl;
          anchor.download=`Informe_Incidencias_PROVISIONAL_${period.start}_al_${sunday}.xlsx`;
          document.body.appendChild(anchor);
          anchor.click();
          anchor.remove();
        }finally{
          setTimeout(()=>URL.revokeObjectURL(objectUrl),30000);
        }
        toast('Excel provisional de la semana vigente descargado.');
      }catch(e){toast(e.message||'No se pudo descargar la semana vigente.',true)}
      finally{busy(currentWeeklyButton,false)}
    };
    const reportButton=$('#incident-weekly-report');
    if(reportButton)reportButton.onclick=async()=>{busy(reportButton);try{
      const result=await call('weeklyManualReport');
      const period = result.period || result.report?.period;
      if (period) {
        // Update date inputs with the returned period
        $('#incident-report-period').value = period.start;
        $('#incident-report-period-end').value = period.end;
        // Solo un informe realmente disponible permite descarga.
        const reportReady=result.report?.status === 'ready' || result.report?.status === 'already_ready';
        $('#incident-download-weekly-report').disabled = !reportReady;
        if(weeklyVersionButton)weeklyVersionButton.disabled = !reportReady;
        if(weeklyRegenerateButton)weeklyRegenerateButton.disabled = !reportReady;
        // Refresh historical reports list
        loadHistoricalReports();
      }
      toast(result.report?.status==='already_ready'?'Informe semanal ya generado.':'Informe semanal Excel generado. Descárgalo desde el informe disponible.');
    }catch(e){toast(e.message||'No se pudo generar el informe.',true)}
    finally{busy(reportButton,false)}};

    const historySelect=$('#incident-report-history');
    if(historySelect)historySelect.onchange=()=>{
      const opt = historySelect.options[historySelect.selectedIndex];
      if (opt && opt.value) {
        $('#incident-report-period').value = opt.value;
        $('#incident-report-period-end').value = opt.dataset.periodEnd || '';
        $('#incident-download-weekly-report').disabled = false;
        if(weeklyVersionButton)weeklyVersionButton.disabled=false;
        if(weeklyRegenerateButton)weeklyRegenerateButton.disabled=false;
        if(weeklyVersionPanel)weeklyVersionPanel.hidden=true;
      } else {
        $('#incident-download-weekly-report').disabled = true;
        if(weeklyVersionButton)weeklyVersionButton.disabled=true;
        if(weeklyRegenerateButton)weeklyRegenerateButton.disabled=true;
        if(weeklyVersionPanel)weeklyVersionPanel.hidden=true;
      }
    };


    // These operations are available only for an already saved historical week.
    const weeklyVersionButton=$('#incident-weekly-versions');
    const weeklyRegenerateButton=$('#incident-weekly-regenerate');
    const weeklyVersionsSelect=$('#incident-weekly-version-list');
    const weeklyVersionPanel=$('#incident-weekly-version-controls');
    const weeklyPeriod=()=>({period_start:$('#incident-report-period')?.value||'',
      period_end:$('#incident-report-period-end')?.value||''});
    const reloadWeeklyVersions=async()=>{
      const period=weeklyPeriod();
      if(!period.period_start||!period.period_end)return;
      const response=await call('listWeeklyReportVersions',period);
      if(!weeklyVersionsSelect||!weeklyVersionPanel)return;
      weeklyVersionsSelect.innerHTML='';
      for(const version of [{id:'original',generated_at:'',active:response.original?.active},...(response.versions||[])]){
        const option=document.createElement('option');
        option.value=version.id;
        option.textContent=(version.id==='original'?'Original':parkingMadridDateTime(version.generated_at)||version.id)+(version.active?' · ACTIVA':'');
        weeklyVersionsSelect.appendChild(option);
      }
      weeklyVersionPanel.hidden=false;
    };
    if(weeklyVersionButton)weeklyVersionButton.onclick=async()=>{
      busy(weeklyVersionButton,true);
      try{await reloadWeeklyVersions()}catch(e){toast(e.message||'No se pudieron consultar las versiones.',true)}
      finally{busy(weeklyVersionButton,false)}
    };
    if(weeklyRegenerateButton)weeklyRegenerateButton.onclick=async()=>{
      if(!confirm('Se generará una nueva versión del Excel, conservando la original. ¿Continuar?'))return;
      busy(weeklyRegenerateButton,true);
      try{
        const out=await call('regenerateWeeklyReport',weeklyPeriod());
        toast(out.status==='regenerated'?'Nueva versión generada.':'Informe sin cambios.');
        await reloadWeeklyVersions();
      }catch(e){toast(e.message||'No se pudo regenerar el Excel.',true)}
      finally{busy(weeklyRegenerateButton,false)}
    };
    const weeklyRestoreButton=$('#incident-weekly-restore');
    if(weeklyRestoreButton)weeklyRestoreButton.onclick=async()=>{
      const version_id=weeklyVersionsSelect?.value;
      if(!version_id||!confirm('Esta versión pasará a ser la activa. Se conservarán las demás. ¿Restaurar?'))return;
      busy(weeklyRestoreButton,true);
      try{
        const out=await call('restoreWeeklyReport',{...weeklyPeriod(),version_id});
        toast(out.status==='already_active'?'Esta versión ya estaba activa.':'Versión restaurada.');
        await reloadWeeklyVersions();
      }catch(e){toast(e.message||'No se pudo restaurar la versión.',true)}
      finally{busy(weeklyRestoreButton,false)}
    };

    const downloadReportButton=$('#incident-download-weekly-report');
    if(downloadReportButton)downloadReportButton.onclick=async()=>{
      const periodStart = $('#incident-report-period').value;
      const periodEnd = $('#incident-report-period-end').value;
      if (!periodStart || !periodEnd) {
        toast('Selecciona un periodo válido.', true);
        return;
      }
      try{
        const result=await call('downloadWeeklyReport',{period_start:periodStart,period_end:periodEnd});
        if(result?.url){
          // The signed Storage URL has a generic object name (informe.xlsx for
          // versions). Fetch it as a Blob to control the browser download name.
          const response=await fetch(result.url,{cache:'no-store'});
          if(!response.ok)throw new Error('No se pudo recuperar el Excel semanal.');
          const blob=await response.blob();
          if(!blob.size)throw new Error('El Excel semanal está vacío.');
          const [y,m,d]=periodEnd.split('-').map(Number);
          const inclusiveEnd=new Date(Date.UTC(y,m-1,d-1)).toISOString().slice(0,10);
          const filename=`Informe_Incidencias_${periodStart}_al_${inclusiveEnd}.xlsx`;
          const objectUrl=URL.createObjectURL(blob);
          try{
            const anchor=document.createElement('a');
            anchor.href=objectUrl;
            anchor.download=filename;
            document.body.appendChild(anchor);
            anchor.click();
            anchor.remove();
          }finally{
            setTimeout(()=>URL.revokeObjectURL(objectUrl),30000);
          }
          toast('Excel semanal descargado.');
        }else{
          toast('No se encontró el informe para el periodo seleccionado.',true);
        }
      }catch(e){toast(e.message||'No se pudo descargar el informe.',true)}
    };
    const incidentExportRows=()=> (state.cache.incidentsFiltered||filtered()).map(row=>Object.fromEntries(Object.entries(row).map(([key,value])=>[
      key,/^(FechaHora|FechaCierre|UltimoSeguimiento|UltimoQR|UltimaBusquedaMatricula|FechaResolucion)$/.test(key)&&value?parkingMadridDateTime(value):value
    ])));
    if(!ownerMode){$('#incidents-export-xlsx').onclick=()=>downloadXlsx(`incidencias_${parkingMadridDateOnly(new Date())}.xlsx`,incidentExportRows(),null,'Incidencias').catch(err);
    $('#incidents-export-csv').onclick=()=>downloadCsv(`incidencias_${parkingMadridDateOnly(new Date())}.csv`,incidentExportRows());}
    const clearForSummary=navPreset?.resetFilters===true;$('#incident-search').value=clearForSummary?'':(navPreset?.search||ui.q||'');$('#incident-state').value=clearForSummary?'':(navPreset?.status!==undefined?navPreset.status:(ui.status===undefined?'Abierta':ui.status));$('#incident-priority').value=clearForSummary?'':(ui.priority||'');$('#incident-type').value=clearForSummary?'':(ui.type||'');$('#incident-origin').value=clearForSummary?'':(ui.origin||'');$('#incident-period').value=clearForSummary?(navPreset.period||'30'):(ui.period||'');$('#incident-from').value=clearForSummary?'':(ui.from||'');$('#incident-to').value=clearForSummary?'':(ui.to||'');bindPeriodVisibility('incident');
    const reset=()=>{page=1;$('#incident-dossier').innerHTML='';render()};$('#incident-search').oninput=reset;['incident-state','incident-priority','incident-type','incident-origin','incident-period','incident-from','incident-to'].forEach(id=>$("#"+id).onchange=reset);
    $('#incident-view-dossiers').onclick=()=>{groupByHousing=false;groupByOwner=false;viewMode='dossiers';page=1;$('#incident-detail').innerHTML='';render()};$('#incident-view-housing').onclick=()=>{groupByHousing=true;groupByOwner=false;viewMode='dossiers';page=1;$('#incident-detail').innerHTML='';render()};if(!ownerMode)$('#incident-view-owner').onclick=()=>{groupByHousing=false;groupByOwner=true;viewMode='dossiers';page=1;$('#incident-detail').innerHTML='';render()};$('#incident-view-list').onclick=()=>{viewMode='list';page=1;$('#incident-dossier').innerHTML='';render()};
    document.querySelectorAll('.sortable-th').forEach(th=>{th.dataset.dir=th.dataset.sort===sortKey?sortDir:'';th.onclick=()=>{const k=th.dataset.sort;sortDir=sortKey===k&&sortDir==='asc'?'desc':'asc';sortKey=k;page=1;document.querySelectorAll('.sortable-th').forEach(x=>x.dataset.dir=x.dataset.sort===sortKey?sortDir:'');render()}});
    render();if(focusId){const target=rows.find(r=>r.ID_Incidencia===focusId);if(target){
      showDossier(dossierKey(target));detail(target);
      if(consumeIncidentPdfDeepLink(target.ID_Incidencia)){
        try{await openIncidentPdfForRow(target,recordHousingLabel(target,housingMap[target.ID_Vivienda]));}
        catch(error){toast(error.message||'No se pudo consultar el PDF.',true)}
      }
    }else if(ownerMode)toast('No tienes acceso a esta incidencia.',true);}
  }catch(e){err(e)}
}
function auditValue(value,name){if(value===null||value===undefined||value==='')return '—';return name?`<b>${esc(name)}</b><span class="subtle">${esc(value)}</span>`:esc(value)}
function auditDateOnly(v){return parkingMadridDateOnly(v)}
function auditPresetRange(preset){
  const today=parkingMadridDateOnly(new Date());
  const [year,month,day]=today.split('-').map(Number);
  const fromDaysAgo=n=>new Date(Date.UTC(year,month-1,day-n)).toISOString().slice(0,10);
  if(preset==='today')return [today,today];
  if(preset==='7')return [fromDaysAgo(6),today];
  if(preset==='30')return [fromDaysAgo(29),today];
  if(preset==='month')return [today.slice(0,7)+'-01',today];
  if(preset==='prevmonth'){
    const first=new Date(Date.UTC(year,month-2,1));
    const last=new Date(Date.UTC(year,month-1,0));
    return [first.toISOString().slice(0,10),last.toISOString().slice(0,10)];
  }
  return ['',''];
}
async function audit(){
  try{
    const rows=await call('listAudit'),entities=[...new Set(rows.map(r=>r.Entidad).filter(Boolean))].sort(),actions=[...new Set(rows.map(r=>r.Accion).filter(Boolean))].sort(),users=[...new Map(rows.filter(r=>r.Usuario).map(r=>[r.Usuario,{email:r.Usuario,name:r.UsuarioNombre||r.Usuario}])).values()].sort((a,b)=>String(a.name).localeCompare(String(b.name),'es'));
    $('#main').innerHTML=`<div class="head"><h1>Auditoría</h1>${exportButtonsHtml('audit-export')}</div>
      <div class="mobile-filter-toggle-wrap">
          <button type="button" class="secondary mobile-filter-toggle" id="audit-filter-toggle">Filtros</button>
        </div>
        <div class="filterbar admin-record-filterbar admin-audit-filters">
        <div class="field"><label>Período</label><select id="audit-period"><option value="30" selected>Últimos 30 días</option><option value="today">Hoy</option><option value="7">Últimos 7 días</option><option value="month">Mes actual</option><option value="prevmonth">Mes anterior</option><option value="all">Todo</option><option value="custom">Personalizado</option></select></div>
        <div class="field"><label>Desde</label><input id="audit-from" type="date"></div>
        <div class="field"><label>Hasta</label><input id="audit-to" type="date"></div>
        <div class="field filter-search"><label>Buscar</label><input id="audit-search" class="search" placeholder="Nombre, email, acción, entidad o valor..."></div>
        <div class="field"><label>Usuario</label><select id="audit-user"><option value="">Todos</option>${users.map(u=>`<option value="${esc(u.email)}">${esc(u.name)}</option>`).join('')}</select></div>
        <div class="field"><label>Entidad</label><select id="audit-entity"><option value="">Todas</option>${entities.map(v=>`<option>${esc(v)}</option>`).join('')}</select></div>
        <div class="field"><label>Acción</label><select id="audit-action"><option value="">Todas</option>${actions.map(v=>`<option>${esc(v)}</option>`).join('')}</select></div>
        <button type="button" class="secondary" id="audit-clear">Limpiar</button><span class="count" id="audit-count"></span>
      </div>
      <div class="tablebox audit-tablebox"><table class="table audit-table responsive-data-table"><thead><tr><th class="sortable-th" id="audit-sort-date" data-dir="desc">Fecha</th><th>Usuario</th><th>Acción</th><th>Entidad</th><th>Campo</th><th>Antes</th><th>Después</th></tr></thead><tbody id="audit-body"></tbody></table><div id="audit-empty" class="empty hide">No hay registros para los filtros seleccionados.</div></div>
      <div class="pager audit-pager">
        <span id="audit-page-info" class="muted"></span>
        <div class="actions">
          <label class="audit-page-size-label">Filas
            <select id="audit-page-size">
              <option value="25" selected>25</option>
              <option value="50">50</option>
              <option value="100">100</option>
            </select>
          </label>
          <button type="button" class="secondary" id="audit-prev">← Anterior</button>
          <button type="button" class="secondary" id="audit-next">Siguiente →</button>
        </div>
      </div>`;
    const auditFilterToggle=$('#audit-filter-toggle');
      const auditFilterBar=document.querySelector('.admin-audit-filters');
      if(auditFilterToggle&&auditFilterBar){
        auditFilterBar.classList.add('mobile-filter-collapsed');
        auditFilterToggle.onclick=()=>{
          const collapsed=auditFilterBar.classList.toggle('mobile-filter-collapsed');
          auditFilterToggle.textContent=collapsed?'Filtros':'Ocultar filtros';
        };
      }

      const period=$('#audit-period'),from=$('#audit-from'),to=$('#audit-to');
    const applyPreset=()=>{if(period.value==='custom')return;const [a,b]=auditPresetRange(period.value);from.value=a;to.value=b;render()};
    const filteredRows=()=>{const q=$('#audit-search').value.trim().toLowerCase(),entity=$('#audit-entity').value,action=$('#audit-action').value,user=$('#audit-user').value,a=from.value,b=to.value;return rows.filter(r=>{const d=auditDateOnly(r.FechaHora);return (!a||d>=a)&&(!b||d<=b)&&(!entity||r.Entidad===entity)&&(!action||r.Accion===action)&&(!user||r.Usuario===user)&&Object.values(r).join(' ').toLowerCase().includes(q)})};
    let auditSortDir='desc',auditPage=1,auditPageSize=25;const render=()=>{const filtered=[...filteredRows()].sort((a,b)=>{const av=new Date(a.FechaHora||0).getTime(),bv=new Date(b.FechaHora||0).getTime();return auditSortDir==='asc'?av-bv:bv-av});const totalPages=Math.max(1,Math.ceil(filtered.length/auditPageSize));if(auditPage>totalPages)auditPage=totalPages;if(auditPage<1)auditPage=1;const start=(auditPage-1)*auditPageSize,pageRows=filtered.slice(start,start+auditPageSize);$('#audit-count').textContent=`Mostrando ${filtered.length} de ${rows.length}`;$('#audit-body').innerHTML=pageRows.map(r=>`<tr><td data-label="Fecha">${esc(shortDateTime(r.FechaHora))}</td><td data-label="Usuario"><b>${esc(r.UsuarioNombre||r.Usuario)}</b>${r.UsuarioNombre&&r.Usuario?`<span class="subtle">${esc(r.Usuario)}</span>`:''}</td><td data-label="Acción">${esc(r.Accion)}</td><td data-label="Entidad">${esc(r.Entidad)} · ${esc(r.ID_Entidad)}</td><td data-label="Campo">${esc(r.Campo)}</td><td data-label="Antes">${auditValue(r.ValorAnterior,r.ValorAnteriorNombre)}</td><td data-label="Después">${auditValue(r.ValorNuevo,r.ValorNuevoNombre)}</td></tr>`).join('');$('#audit-empty').classList.toggle('hide',!!filtered.length);const info=$('#audit-page-info'),prev=$('#audit-prev'),next=$('#audit-next');if(info)info.textContent=filtered.length?`Página ${auditPage} de ${totalPages} · ${start+1}-${Math.min(start+auditPageSize,filtered.length)} de ${filtered.length}`:'0 registros';if(prev)prev.disabled=auditPage<=1;if(next)next.disabled=auditPage>=totalPages};
    const sortDate=$('#audit-sort-date');if(sortDate){sortDate.onclick=()=>{auditSortDir=auditSortDir==='desc'?'asc':'desc';sortDate.dataset.dir=auditSortDir;auditPage=1;render()}};period.onchange=()=>{auditPage=1;applyPreset()};from.onchange=()=>{period.value='custom';auditPage=1;render()};to.onchange=()=>{period.value='custom';auditPage=1;render()};['#audit-search','#audit-user','#audit-entity','#audit-action'].forEach(id=>{const el=$(id);el[el.tagName==='INPUT'?'oninput':'onchange']=()=>{auditPage=1;render()}});const pageSize=$('#audit-page-size');if(pageSize)pageSize.onchange=()=>{auditPageSize=Number(pageSize.value)||25;auditPage=1;render()};const prev=$('#audit-prev'),next=$('#audit-next');if(prev)prev.onclick=()=>{if(auditPage>1){auditPage--;render()}};if(next)next.onclick=()=>{auditPage++;render()};
    $('#audit-clear').onclick=()=>{$('#audit-search').value='';$('#audit-user').value='';$('#audit-entity').value='';$('#audit-action').value='';period.value='30';auditPage=1;applyPreset()};
    $('#audit-export-xlsx').onclick=()=>{const filtered=filteredRows();if(!filtered.length){toast('No hay registros para exportar.',true);return}const suffix=[from.value||'inicio',to.value||'hoy'].join('_'),cols=['FechaHora','UsuarioNombre','Usuario','Accion','Entidad','ID_Entidad','Campo','ValorAnterior','ValorNuevo','Observaciones'];downloadXlsx(`auditoria_${suffix}.xlsx`,filtered.map(r=>({...r,FechaHora:shortDateTime(r.FechaHora)})),cols,'Auditoria').catch(err)};$('#audit-export-csv').onclick=()=>{const filtered=filteredRows();if(!filtered.length){toast('No hay registros para exportar.',true);return}const suffix=[from.value||'inicio',to.value||'hoy'].join('_');downloadCsv(`auditoria_${suffix}.csv`,filtered.map(r=>({...r,FechaHora:shortDateTime(r.FechaHora)})),['FechaHora','UsuarioNombre','Usuario','Accion','Entidad','ID_Entidad','Campo','ValorAnterior','ValorNuevo','Observaciones'])};
    applyPreset();
  }catch(e){err(e)}
}
async function ownerData(force=false){
  if(!force&&state.cache.ownerHousing&&state.cache.ownerVehicles&&state.cache.ownerRequests&&state.cache.ownerIncidents)return {hs:state.cache.ownerHousing,vs:state.cache.ownerVehicles,reqs:state.cache.ownerRequests,incs:state.cache.ownerIncidents};
  const bundle=await call('ownerBundle');
  const hs=bundle.housing||[],vs=bundle.vehicles||[],reqs=bundle.requests||[],incs=bundle.incidents||[];
  state.cache.ownerHousing=hs;state.cache.ownerVehicles=vs;state.cache.ownerRequests=reqs;state.cache.ownerIncidents=incs;
  return {hs,vs,reqs,incs}
}
function ownerHousingMap(hs){const out={};(hs||[]).forEach(h=>out[h.ID_Vivienda]=h);return out}
function ownerHousingCard(h,vs){const own=vs.filter(v=>v.ID_Vivienda===h.ID_Vivienda),slots=own.filter(v=>v.Estado==='Activo'&&v.Tipo!=='Moto'&&['1','2'].includes(String(v.Slot||''))).length,motos=own.filter(v=>v.Estado==='Activo'&&v.Tipo==='Moto').length,canAdd=h.Estado==='Activa';return `<div class="owner-list-row"><div class="owner-list-main"><div class="owner-list-title">${esc(housingShort(h))}</div><div class="owner-list-meta"><span>${esc(h.Estado)}</span><span>${slots}/2 slots ocupados</span><span>${Math.max(0,2-slots)} libres</span><span>${own.length} vehículos</span><span>${motos} motos activas</span></div></div><div class="actions"><button class="secondary owner-housing-vehicles" data-id="${esc(h.ID_Vivienda)}">Ver vehículos</button>${canAdd?`<button class="owner-housing-add" data-id="${esc(h.ID_Vivienda)}">＋ Añadir vehículo</button>`:''}</div></div>`}
function ownerVehicle(v,i,h){const temporary=temporaryActive(v),pending=(state.cache.ownerRequests||[]).filter(r=>r.ID_Vehiculo===v.ID_Vehiculo&&r.Estado==='Abierta'),hasSlot=v.Tipo!=='Moto'&&['1','2'].includes(String(v.Slot||'')),hasQr=['Activo','Desasignado'].includes(v.Estado)&&v.QR_Estado==='Activo'&&!!v.QR_Token,canRenew=hasSlot&&v.Estado==='Activo'&&v.QR_Estado==='Revocado';return `<div class="owner-list-row"><div class="owner-list-main"><div class="owner-list-title"><span class="owner-plate">${esc(temporary?v.MatriculaTemporal:v.MatriculaHabitual)}</span><span class="status ${v.Estado==='Activo'?'':'bad'}">${esc(v.Estado)}</span></div><div class="owner-list-meta"><span>${esc(v.Tipo)}</span><span>${hasSlot?'Slot '+esc(v.Slot):(v.Tipo==='Moto'?'Sin slot (moto)':'Sin slot')}</span>${hasSlot?`<span>QR ${esc(v.QR_Estado||'—')}</span>`:''}${v.Marca||v.Modelo?`<span>${esc([v.Marca,v.Modelo].filter(Boolean).join(' '))}</span>`:''}</div>${temporary?`<div class="subtle">Temporal vigente hasta ${esc(dateEs(v.TemporalHasta))} · habitual ${esc(v.MatriculaHabitual)}</div>`:''}${pending.length?`<div class="subtle">Solicitud abierta: ${esc(pending.map(x=>requestTypeLabel(x.Tipo)).join(', '))}</div>`:''}</div><div class="actions owner-row-actions"><button class="secondary owner-edit" data-i="${i}">Editar</button>${v.Estado==='Activo'? `<button class="secondary owner-periods" data-i="${i}">Temporales</button>` : ''}${hasQr?`<button class="secondary owner-qr" data-i="${i}">QR</button>`:''}${v.Tipo!=='Moto'&&['Activo','Desasignado'].includes(v.Estado)?`<button class="secondary owner-slot" data-i="${i}">${hasSlot?'Cambiar slot':'Asignar slot'}</button>${hasSlot?`<button class="secondary owner-release-slot" data-i="${i}">Liberar slot</button>`:''}${v.Estado==='Activo'?`<button class="secondary owner-replace" data-i="${i}">Reemplazar</button>`:''}`:''}${v.Estado==='Activo'?`<button class="secondary owner-longstay" data-i="${i}">Avisar permanencia</button>${canRenew?`<button class="secondary owner-renew" data-i="${i}">Solicitar renovación QR</button>`:''}<button class="danger owner-low" data-i="${i}">Dar de baja</button>`:['Suspendido','Baja'].includes(v.Estado)?`<button class="secondary owner-reactivate" data-i="${i}">Solicitar activación</button>`:''}</div></div>`}
async function ownerQr(v){if(v.Tipo==='Moto'){toast('Las motos se controlan por matrícula y no utilizan QR.',true);return}const available=['Activo','Desasignado'].includes(v.Estado)&&v.QR_Estado==='Activo'&&!!v.QR_Token;$('#main').innerHTML=`<div class="head"><h1>QR de mi vehículo</h1><button class="secondary" id="owner-qr-back">Volver</button></div><div class="grid qr-print-layout" data-print-plate="${esc(v.MatriculaHabitual||'—')}"><div class="card result ${available?'':'bad'}"><span class="status ${available?'':'bad'}">${esc(v.Estado)} · QR ${esc(v.QR_Estado)}</span>${qrVehicleIdentityHtml(v)}<div class="details" style="margin-top:.8rem"><div><small>Estado vehículo</small>${esc(v.Estado)}</div><div><small>Slot</small>${esc(v.Slot||'Liberado')}</div></div></div><div class="card" style="text-align:center"><h2>Código QR</h2>${available?`<div id="owner-qr-code" style="display:inline-block"></div><p class="muted">Este QR identifica al vehículo; solo autoriza estacionar si está Activo con plaza asignada.</p><div class="actions" style="justify-content:center;margin-top:1rem"><button class="secondary" id="owner-qr-print">Imprimir</button></div>`:`<div class="message bad">Este QR no está disponible.</div>`}</div></div>`;$('#owner-qr-back').onclick=ownerVehicles;if(!available)return;$('#owner-qr-print').onclick=async()=>{
  const img=$('#owner-qr-code img');
  try{
    if(img&&!img.complete){
      await new Promise((resolve,reject)=>{
        img.addEventListener('load',resolve,{once:true});
        img.addEventListener('error',reject,{once:true});
      });
    }
    if(img?.decode){
      try{await img.decode()}catch(_){}
    }
  }finally{
    window.print();
  }
};try{const size=qrSize();const url=await qrPngDataUrl(v.QR_Token);$('#owner-qr-code').innerHTML=`<img src="${url}" alt="QR" style="width:${size}px;height:${size}px;max-width:100%">`}catch(e){$('#owner-qr-code').innerHTML=`<div class="message bad">${esc(e.message)}</div>`}}
function ownerEditor(v){const host=$('#owner-editor');host.innerHTML=`<form class="card form" id="owner-form"><h2 class="wide">Editar vehículo</h2>${[['MatriculaHabitual','Matrícula habitual','text'],['Marca','Marca','text'],['Modelo','Modelo','text']].map(f=>field(f,v)).join('')}<div class="field"><label>Tipo</label><input value="${esc(v.Tipo||'—')}" disabled></div><input type="hidden" name="Tipo" value="${esc(v.Tipo)}"><input type="hidden" name="Estado" value="${esc(v.Estado)}"><input type="hidden" name="Slot" value="${esc(v.Tipo==='Moto'?'':v.Slot)}"><div class="message wide">Los períodos de matrícula temporal se gestionan desde <b>Temporales</b>. Para cambiar entre moto y vehículo con slot, contacta con administración.</div><div class="wide actions"><button>Guardar</button><button type="button" class="secondary" id="owner-cancel">Cancelar</button></div></form>`;$('#owner-cancel').onclick=()=>host.innerHTML='';$('#owner-form').onsubmit=async e=>{e.preventDefault();const b=e.submitter;busy(b);const data=Object.fromEntries(new FormData(e.target));data.ID_Vehiculo=v.ID_Vehiculo;data.ModoPropietario='1';try{await call('saveVehicle',data);toast('Vehículo actualizado.');await ownerData(true);ownerVehicles()}catch(x){toast(x.message,true);busy(b,false)}};host.scrollIntoView({behavior:'smooth'})}
function ownerAddVehicle(preselectedHousing=''){
  const host=$('#owner-editor')||$('#main'),hs=(state.cache.ownerHousing||[]).filter(h=>h.Estado==='Activa');if(!hs.length){toast('No hay viviendas activas disponibles.',true);return}
  const selected=hs.some(h=>h.ID_Vivienda===preselectedHousing)?preselectedHousing:hs[0].ID_Vivienda,housingOptions=hs.map(h=>`<option value="${esc(h.ID_Vivienda)}" ${h.ID_Vivienda===selected?'selected':''}>${esc(housingShort(h))}</option>`).join('');
  host.innerHTML=`<form class="card form" id="owner-add-form"><h2 class="wide">Añadir vehículo</h2><div class="message wide"><b>El slot se asigna automáticamente.</b> Se utilizará el primer slot libre de la vivienda. Si los dos están ocupados, el vehículo quedará Desasignado. Las motos no ocupan slot.</div><div class="field wide"><label>Vivienda</label><select name="ID_Vivienda" id="owner-add-housing" required>${housingOptions}</select></div><div class="field"><label>Tipo</label><select name="Tipo" id="owner-add-type">${['Particular','Empresa','Alquiler','Moto','Otro'].map(x=>`<option>${x}</option>`).join('')}</select></div>${[['MatriculaHabitual','Matrícula habitual','text'],['Marca','Marca','text'],['Modelo','Modelo','text']].map(f=>field(f,{})).join('')}<div class="wide" id="owner-slot-preview"></div><div class="wide actions"><button>Crear vehículo</button><button type="button" class="secondary" id="owner-add-cancel">Cancelar</button></div></form>`;
  const refresh=()=>{const hid=$('#owner-add-housing').value,type=$('#owner-add-type').value,vs=state.cache.ownerVehicles||[],used=vs.filter(v=>v.ID_Vivienda===hid&&v.Estado==='Activo'&&v.Tipo!=='Moto'&&['1','2'].includes(String(v.Slot||''))).map(v=>String(v.Slot)),free=['1','2'].filter(x=>!used.includes(x)),preview=$('#owner-slot-preview');if(type==='Moto')preview.innerHTML='<div class="message">La moto quedará Activa y no ocupará slot.</div>';else if(free.length)preview.innerHTML=`<div class="message">Se asignará automáticamente el <b>Slot ${esc(free[0])}</b>.</div>`;else preview.innerHTML='<div class="message">Los dos slots están ocupados: el vehículo quedará <b>Desasignado</b>.</div>'};
  $('#owner-add-housing').onchange=refresh;$('#owner-add-type').onchange=refresh;refresh();$('#owner-add-cancel').onclick=()=>ownerVehicles();$('#owner-add-form').onsubmit=async e=>{e.preventDefault();const b=e.submitter;busy(b);const data=Object.fromEntries(new FormData(e.target));data.ModoPropietario='1';try{const out=await call('saveVehicle',data);toast(out.Tipo==='Moto'?'Moto registrada.':out.Slot?`Vehículo creado y asignado automáticamente al Slot ${out.Slot}.`:'Vehículo registrado sin slot disponible.');await ownerData(true);ownerVehicles()}catch(x){toast(x.message,true);busy(b,false)}};host.scrollIntoView({behavior:'smooth'})
}

async function ownerGiveLow(v){const question=currentLanguage()==='en'
  ?`Deactivate ${v.MatriculaHabitual}? Its slot will be released where applicable and the vehicle will no longer have an assigned QR.`
  :`¿Dar de baja ${v.MatriculaHabitual}? Se liberará el slot si corresponde y el QR anterior quedará revocado permanentemente.`;
if(!confirm(question))return;try{await call('saveVehicle',{ID_Vehiculo:v.ID_Vehiculo,MatriculaHabitual:v.MatriculaHabitual,Marca:v.Marca,Modelo:v.Modelo,Tipo:v.Tipo,Estado:'Baja',ModoPropietario:'1'});toast('Vehículo dado de baja.');await ownerData(true);ownerVehicles()}catch(e){err(e)}}
async function ownerRequest(v,type){const existing=(state.cache.ownerRequests||[]).some(r=>r.ID_Vehiculo===v.ID_Vehiculo&&r.Tipo===type&&r.Estado==='Abierta');if(existing){toast('Ya existe una solicitud abierta de este tipo.',true);return}if(type==='REACTIVACION_VEHICULO'&&!['Suspendido','Baja'].includes(v.Estado)){toast('Este vehículo no está en un estado que permita solicitar activación.',true);return}if(type==='RENOVACION_QR'&&(v.Tipo==='Moto'||v.Estado!=='Activo'||!['1','2'].includes(String(v.Slot||''))||v.QR_Estado!=='Revocado')){toast(v.Tipo==='Moto'?'Las motos no utilizan QR.':!v.Slot?'El vehículo no tiene slot asignado.':'Solo se puede solicitar renovación cuando el QR está revocado.',true);return}const titulo=type==='REACTIVACION_VEHICULO'?'Solicitar activación':'Solicitar renovación QR',detalle=type==='REACTIVACION_VEHICULO'?(v.Tipo==='Moto'?'Al aprobar, la moto quedará Activa.':'Al aprobar, el vehículo recibirá un QR nuevo y quedará Desasignado hasta tener slot.'):'Al aprobar, el QR revocado será reemplazado por uno nuevo.';if(!confirm(`${titulo} para ${v.MatriculaHabitual}?\n\n${detalle}`))return;const motivo=prompt(type==='REACTIVACION_VEHICULO'?'Motivo de la activación (opcional):':'Motivo de la renovación QR (opcional):','');if(motivo===null)return;if(!motivo.trim()){toast('Indica el motivo de la solicitud.',true);return}try{await call('createRequest',{ID_Vehiculo:v.ID_Vehiculo,Tipo:type,Motivo:motivo});toast(type==='REACTIVACION_VEHICULO'?'Solicitud de activación registrada.':'Solicitud de renovación QR registrada.');await ownerData(true);ownerVehicles()}catch(e){err(e)}}

function ownerAssignSlot(v,allVehicles){if(v.Tipo==='Moto'||!['Activo','Desasignado'].includes(v.Estado)){toast('Este vehículo no puede ocupar un slot.',true);return}const same=(allVehicles||[]).filter(x=>x.ID_Vivienda===v.ID_Vivienda&&x.ID_Vehiculo!==v.ID_Vehiculo&&x.Estado==='Activo'&&x.Tipo!=='Moto'),bySlot={};same.forEach(x=>{if(['1','2'].includes(String(x.Slot||'')))bySlot[String(x.Slot)]=x});const host=$('#owner-editor');host.innerHTML=`<form class="card form" id="owner-slot-form"><h2 class="wide">${v.Slot?'Cambiar':'Asignar'} slot · ${esc(v.MatriculaHabitual)}</h2><div class="field wide"><label>Selecciona slot</label><select name="Slot" id="owner-slot-select"><option value="1" ${String(v.Slot)==='1'?'selected':''}>Slot 1${bySlot['1']?' · actualmente '+esc(bySlot['1'].MatriculaHabitual):' · libre'}</option><option value="2" ${String(v.Slot)==='2'?'selected':''}>Slot 2${bySlot['2']?' · actualmente '+esc(bySlot['2'].MatriculaHabitual):' · libre'}</option></select></div><div class="message wide" id="owner-slot-info"></div><div class="wide actions"><button>Confirmar asignación</button><button type="button" class="secondary" id="owner-slot-cancel">Cancelar</button></div></form>`;const select=$('#owner-slot-select'),info=$('#owner-slot-info');const refresh=()=>{const occ=bySlot[select.value];info.innerHTML=occ?`El Slot ${esc(select.value)} está asignado a <b>${esc(occ.MatriculaHabitual)}</b>. Al confirmar, ese vehículo quedará Desasignado y ${esc(v.MatriculaHabitual)} pasará a ocupar el slot con su propia credencial.`:`El Slot ${esc(select.value)} está libre. Se asociará a ${esc(v.MatriculaHabitual)}${v.Estado==='Desasignado'?' y conservará su QR original':''}.`};select.onchange=refresh;refresh();$('#owner-slot-cancel').onclick=()=>host.innerHTML='';$('#owner-slot-form').onsubmit=async e=>{e.preventDefault();const slot=select.value,occ=bySlot[slot];if(occ&&!confirm(`El Slot ${slot} está asignado a ${occ.MatriculaHabitual}.\n\n¿Liberarlo y asignarlo a ${v.MatriculaHabitual}?\n\nEl vehículo anterior quedará Desasignado y no se transferirá su QR.`))return;const b=e.submitter;busy(b);try{const fresh=await ownerData(true);const current=fresh.vs.find(x=>x.ID_Vehiculo===v.ID_Vehiculo);const actual=fresh.vs.find(x=>x.ID_Vivienda===v.ID_Vivienda&&x.ID_Vehiculo!==v.ID_Vehiculo&&x.Estado==='Activo'&&String(x.Slot||'')===String(slot));if(!current||current.Estado!==v.Estado||String(current.Slot||'')!==String(v.Slot||'')||(actual?.ID_Vehiculo||null)!==(occ?.ID_Vehiculo||null)){toast(t('ownerSwap.changed'),true);busy(b,false);ownerVehicles();return}const out=await call('assignVehicleSlot',{ID_Vehiculo:v.ID_Vehiculo,Slot:slot,confirmReplace:!!occ});toast(out.message||'Slot actualizado.');await ownerData(true);ownerVehicles()}catch(x){toast(x.message,true);busy(b,false)}};host.scrollIntoView({behavior:'smooth'})}

async function ownerReleaseSlot(v){if(!v.Slot)return;if(!confirm(`¿Liberar el Slot ${v.Slot} de ${v.MatriculaHabitual}?\n\nEl vehículo quedará en reserva y conservará su QR, sin autorización de estacionamiento.`))return;try{await call('releaseVehicleSlot',{ID_Vehiculo:v.ID_Vehiculo});toast('Slot liberado.');await ownerData(true);ownerVehicles()}catch(e){err(e)}}

function ownerReplaceVehicle(v){const host=$('#owner-editor');host.innerHTML=`<form class="card form" id="owner-replace-form"><h2 class="wide">Reemplazar vehículo · ${esc(v.MatriculaHabitual)}</h2><div class="message wide">El vehículo anterior quedará de baja con QR revocado. ${v.Slot?`El nuevo ocupará el Slot ${esc(v.Slot)} con su propio QR nuevo.`:'El nuevo quedará registrado sin slot, con su propio QR nuevo.'}</div><div class="field"><label>Matrícula nueva</label><input name="MatriculaHabitual" required></div><div class="field"><label>Tipo</label><select name="Tipo">${['Particular','Empresa','Alquiler','Moto','Otro'].map(x=>`<option ${x===v.Tipo?'selected':''}>${x}</option>`).join('')}</select></div><div class="field"><label>Marca <span class="muted">(opcional)</span></label><input name="Marca"></div><div class="field"><label>Modelo <span class="muted">(opcional)</span></label><input name="Modelo"></div><div class="wide actions"><button>Reemplazar vehículo</button><button type="button" class="secondary" id="owner-replace-cancel">Cancelar</button></div></form>`;$('#owner-replace-cancel').onclick=()=>host.innerHTML='';$('#owner-replace-form').onsubmit=async e=>{e.preventDefault();const data=Object.fromEntries(new FormData(e.target));if(!confirm(`¿Confirmar el reemplazo de ${v.MatriculaHabitual} por ${data.MatriculaHabitual}?`))return;const b=e.submitter;busy(b);try{await call('replaceVehicle',Object.assign(data,{ID_Vehiculo:v.ID_Vehiculo}));toast('Vehículo reemplazado.');await ownerData(true);ownerVehicles()}catch(x){toast(x.message,true);busy(b,false)}};host.scrollIntoView({behavior:'smooth'})}
function ownerLongStayRequest(v){const existing=(state.cache.ownerRequests||[]).some(r=>r.ID_Vehiculo===v.ID_Vehiculo&&r.Tipo==='PERMANENCIA_PROLONGADA'&&r.Estado==='Abierta');if(existing){toast('Ya existe una solicitud de permanencia abierta para este vehículo.',true);return}const host=$('#owner-editor');host.innerHTML=`<form class="card form" id="owner-longstay-form"><h2 class="wide">Solicitar permanencia prolongada · ${esc(v.MatriculaHabitual)}</h2><div class="message wide">La solicitud debe ser aprobada por administración. Una vez aprobada, Control verá que la permanencia está autorizada durante el período indicado.</div><div class="field"><label>Fecha inicio</label><input type="date" name="FechaInicio" required></div><div class="field"><label>Fecha fin prevista</label><input type="date" name="FechaFin" required></div><div class="field"><label>Motivo de permanencia</label><select name="MotivoTipo" id="owner-longstay-type" required><option value="">Seleccionar…</option><option>Viaje prolongado</option><option>Vehículo inmovilizado</option><option>Otro</option></select></div><div class="field wide"><label id="owner-longstay-detail-label">Detalle del motivo <span class="muted">(opcional)</span></label><textarea name="MotivoDetalle" id="owner-longstay-detail" placeholder="Podés agregar un detalle si lo considerás necesario."></textarea></div><div class="wide actions"><button>Enviar solicitud</button><button type="button" class="secondary" id="owner-longstay-cancel">Cancelar</button></div></form>`;const type=$('#owner-longstay-type'),detail=$('#owner-longstay-detail'),label=$('#owner-longstay-detail-label');const refresh=()=>{const required=type.value==='Otro';detail.required=required;label.innerHTML=required?'Detalle del motivo <b>(obligatorio)</b>':'Detalle del motivo <span class="muted">(opcional)</span>';detail.placeholder=required?'Indica el motivo de la permanencia.':'Podés agregar un detalle si lo considerás necesario.'};type.onchange=refresh;refresh();$('#owner-longstay-cancel').onclick=()=>host.innerHTML='';$('#owner-longstay-form').onsubmit=async e=>{e.preventDefault();const data=Object.fromEntries(new FormData(e.target)),motivoTipo=(data.MotivoTipo||'').trim(),motivoDetalle=(data.MotivoDetalle||'').trim();if(motivoTipo==='Otro'&&!motivoDetalle){toast('Para Otro tenés que indicar el detalle del motivo.',true);detail.focus();return}data.Motivo=`${motivoTipo}${motivoDetalle?' · '+motivoDetalle:''}`;delete data.MotivoTipo;delete data.MotivoDetalle;if(data.FechaFin<data.FechaInicio){toast('La fecha fin no puede ser anterior a la fecha inicio.',true);return}const b=e.submitter;busy(b);try{await call('createRequest',Object.assign(data,{ID_Vehiculo:v.ID_Vehiculo,Tipo:'PERMANENCIA_PROLONGADA'}));toast('Solicitud de permanencia enviada a administración.');await ownerData(true);ownerVehicles()}catch(x){toast(x.message,true);busy(b,false)}};host.scrollIntoView({behavior:'smooth'})}
function profile(){
  $('#main').innerHTML=`<form class="card form" id="profile-form"><h1 class="wide">Mis datos</h1><div class="field"><label>Email</label><input value="${esc(state.user.Email)}" disabled></div><div class="field"><label>Nombre</label><input name="Nombre" value="${esc(state.user.Nombre)}" required></div><div class="wide"><button>Guardar cambios</button></div></form><form class="card form" id="change-password-form" style="margin-top:1rem"><h2 class="wide">Cambiar contraseña</h2><div class="field"><label>Contraseña actual</label><input name="currentPassword" type="password" autocomplete="current-password" required></div><div class="field"><label>Nueva contraseña</label><input name="newPassword" type="password" minlength="8" autocomplete="new-password" required></div><div class="wide"><span class="muted" style="font-size:.8rem">Mínimo 8 caracteres, con una letra y un número.</span></div><div class="wide"><button>Cambiar contraseña</button></div></form>`;
  $('#profile-form').onsubmit=async e=>{e.preventDefault();try{state.user=await call('updateProfile',Object.fromEntries(new FormData(e.target)));toast('Datos actualizados.');shell();go('profile')}catch(x){err(x)}};
  $('#change-password-form').onsubmit=async e=>{e.preventDefault();const b=e.submitter;busy(b);try{await call('changePassword',Object.fromEntries(new FormData(e.target)));e.target.reset();toast('Contraseña actualizada.')}catch(x){toast(x.message,true)}finally{busy(b,false)}}
}

// 1.2.11.2 UX overrides
function bindOwnerVehicleActions(vs){document.querySelectorAll('.owner-add').forEach(b=>b.onclick=()=>ownerAddVehicle(b.dataset.id));document.querySelectorAll('.owner-edit').forEach(b=>b.onclick=()=>ownerEditor(vs[b.dataset.i]));document.querySelectorAll('.owner-qr').forEach(b=>b.onclick=()=>ownerQr(vs[b.dataset.i]));document.querySelectorAll('.owner-periods').forEach(b=>b.onclick=()=>temporaryPeriodsPanel(vs[b.dataset.i],ownerVehicles));document.querySelectorAll('.owner-low').forEach(b=>b.onclick=()=>ownerGiveLow(vs[b.dataset.i]));document.querySelectorAll('.owner-reactivate').forEach(b=>b.onclick=()=>ownerRequest(vs[b.dataset.i],'REACTIVACION_VEHICULO'));document.querySelectorAll('.owner-renew').forEach(b=>b.onclick=()=>ownerRequest(vs[b.dataset.i],'RENOVACION_QR'));document.querySelectorAll('.owner-longstay').forEach(b=>b.onclick=()=>ownerLongStayRequest(vs[b.dataset.i]));document.querySelectorAll('.owner-slot').forEach(b=>b.onclick=()=>ownerAssignSlot(vs[b.dataset.i],vs));document.querySelectorAll('.owner-release-slot').forEach(b=>b.onclick=()=>ownerReleaseSlot(vs[b.dataset.i]));document.querySelectorAll('.owner-replace').forEach(b=>b.onclick=()=>ownerReplaceVehicle(vs[b.dataset.i]))}



// 1.2.11.4 - UX propietario alineada con ADMIN
async function ownerHousing(){try{const {hs,vs}=await ownerData();hs.sort((a,b)=>naturalSort(housingShort(a),housingShort(b)));const rows=hs.map(h=>{const cars=vs.filter(v=>v.ID_Vivienda===h.ID_Vivienda&&v.Tipo!=='Moto'),motos=vs.filter(v=>v.ID_Vivienda===h.ID_Vivienda&&v.Tipo==='Moto'),slots=cars.filter(v=>v.Estado==='Activo'&&['1','2'].includes(String(v.Slot||''))).length;return {h,cars,motos,slots}});$('#main').innerHTML=`<div class="head"><h1>Mis viviendas</h1></div><div class="filterbar"><div class="field filter-search"><label>Buscar</label><input id="oh-search" class="search" placeholder="Buscar vivienda..."></div><span class="count" id="oh-count"></span></div><div class="tablebox compact-table owner-admin-like"><table class="table responsive-data-table"><thead><tr><th>Vivienda</th><th>Estado</th><th>Slots</th><th>Vehículos</th><th>Motos</th><th>Acciones</th></tr></thead><tbody id="oh-body"></tbody></table></div>`;const render=()=>{const q=$('#oh-search').value.trim().toLowerCase(),shown=rows.filter(x=>housingShort(x.h).toLowerCase().includes(q));$('#oh-count').textContent=`Mostrando ${shown.length} de ${rows.length}`;$('#oh-body').innerHTML=shown.map(x=>`<tr><td data-label="Vivienda"><b>${esc(housingShort(x.h))}</b></td><td data-label="Estado">${esc(x.h.Estado||'Activa')}</td><td data-label="Slots">${x.slots}/2 ocupados · ${Math.max(0,2-x.slots)} libres</td><td data-label="Vehículos">${x.cars.length}</td><td data-label="Motos">${x.motos.length}</td><td data-label="Acciones">${actionMenuHtml(`<button class="secondary owner-housing-vehicles" data-id="${esc(x.h.ID_Vivienda)}">Ver vehículos</button>${x.h.Estado==='Activa'?`<button class="secondary owner-housing-add" data-id="${esc(x.h.ID_Vivienda)}">Añadir vehículo</button>`:''}`)}</td></tr>`).join('')||'<tr><td colspan="6" class="empty">No tienes viviendas asignadas.</td></tr>';document.querySelectorAll('.owner-housing-vehicles').forEach(b=>b.onclick=()=>{state.cache.ownerHousingFilter=b.dataset.id;go('ownerVehicles')});document.querySelectorAll('.owner-housing-add').forEach(b=>b.onclick=()=>ownerAddVehicle(b.dataset.id))};$('#oh-search').oninput=render;render()}catch(e){err(e)}}



// 1.2.12 - navegación contextual, agrupación estable y detalle/resolución separados

function ownerVehicleActionBindings(vs){bindOwnerVehicleActions(vs);document.querySelectorAll('.owner-req-link').forEach(b=>b.onclick=()=>{state.cache.ownerNavPreset={view:'ownerRequests',filter:'pending',plate:b.dataset.plate};go('ownerRequests')});document.querySelectorAll('.owner-inc-link').forEach(b=>b.onclick=()=>{state.cache.ownerNavPreset={view:'ownerIncidents',filter:'open',plate:b.dataset.plate};go('ownerIncidents')})}
async function ownerVehicles(){try{const {hs,vs,reqs,incs}=await ownerData(),hm=Object.fromEntries(hs.map(h=>[h.ID_Vivienda,h])),ui=viewUiState('ownerVehiclesTable'),preset=state.cache.ownerNavPreset?.view==='ownerVehicles'?state.cache.ownerNavPreset:null;delete state.cache.ownerNavPreset;const activeH=state.cache.ownerHousingFilter||'';state.cache.ownerHousingFilter='';const vehiclePreset=state.cache.ownerVehiclePreset||{};delete state.cache.ownerVehiclePreset;const pendingReq=id=>reqs.some(r=>r.ID_Vehiculo===id&&r.Estado==='Abierta'),pendingInc=id=>incs.some(r=>r.ID_Vehiculo===id&&r.Estado!=='Cerrada'),houses=[...hs].sort((a,b)=>naturalSort(housingShort(a),housingShort(b)));$('#main').innerHTML=`<div class="head"><h1>Mis vehículos</h1><button id="ov-add-top">＋ Añadir vehículo</button></div><div class="filterbar"><div class="field filter-search"><label>Buscar</label><input id="ov-search" class="search" placeholder="Matrícula, temporal o vivienda..."></div>${houses.length>1?`<div class="field"><label>Vivienda</label><select id="ov-house"><option value="">Todas</option>${houses.map(h=>`<option value="${esc(h.ID_Vivienda)}">${esc(housingShort(h))}</option>`).join('')}</select></div>`:''}<div class="field"><label>Clase</label><select id="ov-class"><option value="">Todos</option><option>Vehículo</option><option>Moto</option></select></div><div class="field"><label>Slot</label><select id="ov-slot"><option value="">Todos</option><option>Con slot</option><option>Sin slot</option></select></div><div class="field"><label>Solicitudes</label><select id="ov-req"><option value="">Todas</option><option>Con abiertas</option><option>Sin abiertas</option></select></div><div class="field"><label>Incidencias</label><select id="ov-inc"><option value="">Todas</option><option>Con abiertas</option><option>Sin abiertas</option></select></div><button type="button" class="secondary" id="ov-clear">Limpiar</button><span class="count" id="ov-count"></span></div><div id="owner-editor"></div><div class="tablebox compact-table owner-admin-like"><table class="table responsive-data-table"><thead><tr><th>Matrícula habitual</th><th>Matrícula temporal</th><th>Vigencia temporal</th><th>Vivienda</th><th>Slot</th><th>Clase</th><th>Estado</th><th>QR</th><th>Solicitudes</th><th>Incidencias</th><th>Acciones</th></tr></thead><tbody id="ov-body"></tbody></table></div>`;const houseSel=$('#ov-house');if(houseSel)houseSel.value=activeH||ui.house||'';const addAfterNav=state.cache.ownerAddVehicleAfterNav||'';delete state.cache.ownerAddVehicleAfterNav;$('#ov-search').value=ui.q||'';$('#ov-class').value=vehiclePreset.vehicleClass||ui.cl||'';$('#ov-slot').value=vehiclePreset.slot||ui.slot||'';$('#ov-req').value=ui.req||'';$('#ov-inc').value=ui.inc||'';if(preset?.filter==='temporary')$('#ov-search').value='';const actions=(v,i)=>{const hasSlot=v.Tipo!=='Moto'&&['1','2'].includes(String(v.Slot||'')),canQr=v.Tipo!=='Moto'&&['Activo','Desasignado'].includes(v.Estado)&&v.QR_Estado==='Activo'&&!!v.QR_Token,renew=v.Tipo!=='Moto'&&v.Estado==='Activo'&&hasSlot&&v.QR_Estado==='Revocado';return actionMenuHtml(`<button class="secondary owner-edit" data-i="${i}">Editar</button>${v.Estado==='Activo'? `<button class="secondary owner-periods" data-i="${i}">Temporales</button>` : ''}${canQr?`<button class="secondary owner-qr" data-i="${i}">QR</button>`:''}${renew?`<button class="secondary owner-renew" data-i="${i}">Solicitar renovación QR</button>`:''}${v.Tipo!=='Moto'&&['Activo','Desasignado'].includes(v.Estado)?`<button class="secondary owner-slot" data-i="${i}">${hasSlot?'Cambiar slot':'Asignar slot'}</button>${hasSlot?`<button class="secondary owner-release-slot" data-i="${i}">Liberar slot</button>`:''}`:''}${v.Estado==='Activo'?`<button class="secondary owner-replace" data-i="${i}">Reemplazar</button><button class="secondary owner-longstay" data-i="${i}">Avisar permanencia</button><button class="danger owner-low" data-i="${i}">Dar de baja</button>`:['Suspendido','Baja'].includes(v.Estado)?`<button class="secondary owner-reactivate" data-i="${i}">Solicitar activación</button>`:''}`)};const render=()=>{const q=$('#ov-search').value.trim().toLowerCase(),house=houseSel?.value||'',cl=$('#ov-class').value,slot=$('#ov-slot').value,rq=$('#ov-req').value,ic=$('#ov-inc').value;saveViewUiState('ownerVehiclesTable',{q,house,cl,slot,req:rq,inc:ic,v:'1.2.12.2'});const rows=[...vs].sort((a,b)=>naturalSort(housingShort(hm[a.ID_Vivienda]),housingShort(hm[b.ID_Vivienda]))||naturalSort(a.MatriculaHabitual,b.MatriculaHabitual)).filter(v=>{const cls=v.Tipo==='Moto'?'Moto':'Vehículo',hasSlot=v.Tipo!=='Moto'&&['1','2'].includes(String(v.Slot||'')),blob=[v.MatriculaHabitual,v.PeriodoTemporalActual?.MatriculaTemporal,housingShort(hm[v.ID_Vivienda])].join(' ').toLowerCase();return blob.includes(q)&&(!house||v.ID_Vivienda===house)&&(!cl||cls===cl)&&(!slot||(slot==='Con slot'?hasSlot:!hasSlot))&&(!rq||(rq==='Con abiertas'?pendingReq(v.ID_Vehiculo):!pendingReq(v.ID_Vehiculo)))&&(!ic||(ic==='Con abiertas'?pendingInc(v.ID_Vehiculo):!pendingInc(v.ID_Vehiculo)))&&(!preset?.filter||preset.filter!=='temporary'||!!v.PeriodoTemporalActual)});$('#ov-count').textContent=`Mostrando ${rows.length} de ${vs.length}`;$('#ov-body').innerHTML=rows.map(v=>{const i=vs.indexOf(v),tmp=v.PeriodoTemporalActual,hasSlot=v.Tipo!=='Moto'&&['1','2'].includes(String(v.Slot||'')),plate=v.MatriculaHabitual||'';return `<tr><td data-label="Matrícula habitual"><b>${esc(plate||'—')}</b></td><td data-label="Matrícula temporal">${tmp?`<b class="temp-active">${esc(tmp.MatriculaTemporal)}</b>`:'—'}</td><td data-label="Vigencia temporal">${tmp?`${esc(dateEs(tmp.Desde))} → ${esc(dateEs(tmp.Hasta))}`:'—'}</td><td data-label="Vivienda">${esc(housingShort(hm[v.ID_Vivienda]))}</td><td data-label="Slot">${esc(v.Tipo==='Moto'?'No aplica':hasSlot?'Slot '+v.Slot:'Sin slot')}</td><td data-label="Clase">${v.Tipo==='Moto'?'Moto':'Vehículo'}</td><td data-label="Estado"><span class="status ${v.Estado==='Activo'?'':'bad'}">${esc(v.Estado)}</span></td><td data-label="QR">${esc(v.Tipo==='Moto'?'No aplica':(v.QR_Estado||'—'))}</td><td data-label="Solicitudes">${pendingReq(v.ID_Vehiculo)?`<button class="link-chip owner-req-link" data-plate="${esc(plate)}">Abierta</button>`:'—'}</td><td data-label="Incidencias">${pendingInc(v.ID_Vehiculo)?`<button class="link-chip owner-inc-link" data-plate="${esc(plate)}">Pendiente</button>`:'—'}</td><td data-label="Acciones">${actions(v,i)}</td></tr>`}).join('')||'<tr><td colspan="11" class="empty">No hay vehículos que coincidan con los filtros.</td></tr>';ownerVehicleActionBindings(vs)};$('#ov-add-top').onclick=()=>{if(houses.length===1)ownerAddVehicle(houses[0].ID_Vivienda);else if(houseSel&&houseSel.value)ownerAddVehicle(houseSel.value);else toast('Selecciona una vivienda para añadir el vehículo.',true)};$('#ov-search').oninput=render;['ov-house','ov-class','ov-slot','ov-req','ov-inc'].forEach(id=>{const el=$(`#${id}`);if(el)el.onchange=render});$('#ov-clear').onclick=()=>{['ov-search','ov-class','ov-slot','ov-req','ov-inc'].forEach(id=>{const el=$(`#${id}`);if(el)el.value=''});if(houseSel)houseSel.value='';render()};render();if(addAfterNav)ownerAddVehicle(addAfterNav)}catch(e){err(e)}}

// Read-only detail, exclusively for incidents returned by authorized ownerBundle.
function ownerIncidentReadonlyEvidence(row,label){
  const photos=incidentPhotoUrls(row).filter(url=>{
    if(typeof url!=='string')return false;
    try{return new URL(url).protocol==='https:'}catch(_){return false}
  });
  if(!photos.length)return '<p class="muted">Sin fotografías disponibles.</p>';
  return `<div class="actions">${photos.map((url,i)=>
    `<a class="btn secondary" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} ${i+1}</a>`
  ).join('')}</div>`;
}

function ownerIncidentPlateHistoryKey(row){
  const value=row.MatriculaInfraccion||row.MatriculaObservada||row.MatriculaHabitualOrigen||row.MatriculaHabitualVehiculo||'';
  return String(value).toUpperCase().replace(/[^A-Z0-9]/g,'');
}
// Present only already authorized ownerBundle records from exactly the same dwelling.
// This is a visual coincidence, NOT a private F11.2 logical-link lookup.
function ownerIncidentRelatedRows(row,authorizedRows){
  const plate=ownerIncidentPlateHistoryKey(row);
  const dwelling=String(row.ID_Vivienda||'');
  if(!dwelling||!plate||!row.ID_Incidencia)return [];
  return (authorizedRows||[]).filter(item=>item&&
    String(item.ID_Vivienda||'')===dwelling&&
    item.ID_Incidencia!==row.ID_Incidencia&&
    ownerIncidentPlateHistoryKey(item)===plate);
}
function ownerIncidentReadonlyHtml(row,house,related=[]){
  const chronology=(Array.isArray(row.Seguimientos)?row.Seguimientos:[]).map((item,i)=>`<article class="card">
    <strong>Seguimiento ${i+1} · ${esc(shortDateTime(item.FechaHora||item.Fecha))}</strong>
    <p>${esc(item.Observacion||item.Descripcion||'Sin comentario')}</p>
    ${ownerIncidentReadonlyEvidence(item,'Fotografía de seguimiento')}
  </article>`).join('');
  const history=related.length?(()=>{const cases=[row,...related];
    const section=(title,subset)=>subset.length?`<div class="owner-case-related-section"><h4>${esc(title)} (${subset.length})</h4>${subset.map(item=>
      `<div class="owner-case-related-item"><b>${esc(item.Tipo||'Incidencia')}</b> · ${esc(shortDateTime(item.FechaHora))} · ${esc(item.Estado||'Abierta')} ${item.ID_Incidencia===row.ID_Incidencia?'<span class="muted">· En pantalla</span>':`<button type="button" class="secondary owner-incident-related-open" data-incident-id="${esc(item.ID_Incidencia)}">Ver detalle</button>`}</div>`
    ).join('')}</div>`:'';
    return `<article class="card owner-incident-related"><h3>Historial de esta matrícula y vivienda</h3><p class="muted">Agrupación visual por matrícula y vivienda; no confirma vinculación lógica F11.2. Cada incidencia conserva su propio estado y documento.</p>${section('Abiertas',cases.filter(item=>item.Estado!=='Cerrada'))}${section('Cerradas',cases.filter(item=>item.Estado==='Cerrada'))}</article>`;
  })():'';
  return `<section class="owner-incident-case" aria-label="Detalle de incidencia">
    <div class="head"><h2>Expediente · ${esc(row.MatriculaObservada||row.MatriculaHabitualOrigen||'Sin matrícula')}</h2>
      <button type="button" class="secondary owner-incident-back">Volver a mis incidencias</button></div>
    <div class="message"><b>${esc(row.Tipo||'Incidencia')}</b> · ${esc(row.Estado||'Abierta')} ·
      ${esc(house)} · ${esc(shortDateTime(row.FechaHora))}</div>
    <div class="grid two"><article class="card"><h3>Hechos registrados</h3>
      <p><b>Situación:</b> ${esc(row.Situacion||'—')}</p>
      <p><b>Descripción:</b> ${esc(row.Descripcion||'—')}</p>
      <p><b>Prioridad:</b> ${esc(row.Prioridad||'Normal')}</p>
      ${ownerIncidentReadonlyEvidence(row,'Fotografía inicial')}</article>
      <article class="card"><h3>Seguimientos</h3>
        ${chronology||'<p class="muted">Sin seguimientos.</p>'}
      </article></div>
    ${row.Estado==='Cerrada'?`<article class="card"><h3>Resolución</h3>
      <p><b>Acción:</b> ${esc(row.AccionCierre||'—')}</p>
      <p><b>Comentario:</b> ${esc(row.ComentarioCierre||'—')}</p>
      <p><b>Fecha:</b> ${esc(shortDateTime(row.FechaCierre))}</p>
    </article>`:''}
    ${history}
    <div class="actions"><button type="button" class="secondary owner-incident-case-pdf">
      ${row.Estado==='Cerrada'?'Descargar PDF final':'Abrir PDF provisional'}</button></div>
  </section>`;
}
// Owner search is intentionally restricted to operational, non-actor fields.
// Do not index the complete ownerBundle row (which includes internal metadata).
function ownerIncidentSearchText(row,houseLabel){
  const safe=value=>typeof value==='string'||typeof value==='number'?String(value):'';
  const fields=[
    row.ID_Incidencia,row.MatriculaObservada,row.MatriculaInfraccion,
    row.MatriculaHabitualOrigen,row.MatriculaHabitualVehiculo,houseLabel,
    row.Tipo,row.Situacion,row.Causa,row.Descripcion,row.Estado,row.Prioridad,
    row.AccionCierre,row.ComentarioCierre
  ];
  for(const followup of (Array.isArray(row.Seguimientos)?row.Seguimientos:[])){
    fields.push(followup.Observacion,followup.Descripcion,followup.Situacion,followup.Causa);
  }
  return fields.map(safe).join(' ').toLowerCase();
}
async function ownerIncidentsLegacy(){try{const {hs,incs}=await ownerData(),hm=Object.fromEntries(hs.map(h=>[h.ID_Vivienda,h])),ui=viewUiState('ownerIncidentsTable'),preset=state.cache.ownerNavPreset?.view==='ownerIncidents'?state.cache.ownerNavPreset:null;delete state.cache.ownerNavPreset;let sortKey=ui.sortKey||'FechaHora',sortDir=ui.sortDir||'desc';const types=[...new Set(incs.map(r=>r.Tipo).filter(Boolean))].sort();$('#main').innerHTML=`<div class="head"><h1>Mis incidencias</h1></div><div class="filterbar"><div class="field filter-search"><label>Buscar</label><input id="oi-search" class="search" placeholder="Matrícula, vivienda, tipo o descripción..."></div>${periodFilterFields('oi')}<div class="field"><label>Estado</label><select id="oi-state"><option value="Abierta">Abiertas</option><option value="">Todas</option><option>Cerrada</option></select></div><div class="field"><label>Tipo</label><select id="oi-type"><option value="">Todos</option>${types.map(x=>`<option>${esc(x)}</option>`).join('')}</select></div><div class="field"><label>Agrupar por</label><select id="oi-group"><option value="none">Sin agrupar</option><option value="plate">Matrícula</option><option value="housing">Vivienda</option><option value="type">Tipo</option></select></div><span class="count" id="oi-count"></span></div><div id="owner-incident-detail-panel" hidden></div><div class="tablebox compact-table owner-admin-like"><table class="table responsive-data-table"><thead><tr><th class="sortable-th" data-sort="FechaHora">Fecha</th><th class="sortable-th" data-sort="plate">Matrícula</th><th class="sortable-th" data-sort="housing">Vivienda</th><th class="sortable-th" data-sort="Tipo">Tipo</th><th class="sortable-th" data-sort="Estado">Estado</th><th>Seguimiento</th><th>Detalle</th><th>Resolución</th></tr></thead><tbody id="oi-body"></tbody></table></div>`;$('#oi-search').value=preset?.incidentId||preset?.plate||ui.q||'';$('#oi-state').value=preset?.incidentId?'':preset?.filter==='open'?'Abierta':(ui.st===undefined?'Abierta':ui.st);$('#oi-type').value=ui.tp||'';$('#oi-period').value=ui.period||'';$('#oi-from').value=ui.from||'';$('#oi-to').value=ui.to||'';$('#oi-group').value=ui.group||'none';bindPeriodVisibility('oi');const plate=r=>r.MatriculaObservada||r.MatriculaHabitualOrigen||r.MatriculaHabitualVehiculo||'SIN MATRÍCULA',house=r=>recordHousingLabel(r,hm[r.ID_Vivienda]),val=(r,k)=>k==='plate'?plate(r):k==='housing'?house(r):r[k]||'',cmp=(a,b)=>{const c=String(val(a,sortKey)).localeCompare(String(val(b,sortKey)),'es',{numeric:true});return sortDir==='asc'?c:-c};const rowHtml=r=>`<tr><td data-label="Fecha">${esc(shortDateTime(r.FechaHora))}</td><td data-label="Matrícula"><b>${esc(plate(r))}</b></td><td data-label="Vivienda">${esc(house(r))}</td><td data-label="Tipo">${esc(r.Tipo)}</td><td data-label="Estado"><span class="status ${r.Estado==='Cerrada'?'':'bad'}">${esc(r.Estado||'Abierta')}</span></td><td data-label="Seguimiento"><b>${esc(r.Prioridad||'Normal')}</b><br><span class="subtle">${esc(r.Intentos||1)} intento(s)</span></td><td data-label="Detalle" class="detail-text">${esc(r.Descripcion||'—')}<br><button type="button" class="secondary owner-incident-open-detail" data-incident-id="${esc(r.ID_Incidencia)}">Ver detalle</button></td><td data-label="Resolución" class="resolution-cell">${r.Estado==='Cerrada'?`<div class="message owner-resolution"><b>Acción realizada:</b> ${esc(r.AccionCierre||'—')}<br><b>Comentario:</b> ${esc(r.ComentarioCierre||'—')}<br><span class="subtle">${esc(shortDateTime(r.FechaCierre))}</span></div><button type="button" class="secondary owner-incident-pdf" data-incident-id="${esc(r.ID_Incidencia)}">Descargar PDF final</button>`:'<button type="button" class="secondary owner-incident-pdf" data-incident-id="${esc(r.ID_Incidencia)}">Ver PDF provisional</button>'}</td></tr>`;const render=()=>{const q=$('#oi-search').value.trim().toLowerCase(),st=$('#oi-state').value,tp=$('#oi-type').value,period=$('#oi-period').value,from=$('#oi-from').value,to=$('#oi-to').value,group=$('#oi-group').value;saveViewUiState('ownerIncidentsTable',{q,st,tp,period,from,to,group,sortKey,sortDir,v:'1.2.12.2'});const rows=incs.filter(r=>(!st||r.Estado===st)&&(!tp||r.Tipo===tp)&&periodMatches(r.FechaHora,period,from,to)&&ownerIncidentSearchText(r,house(r)).includes(q));$('#oi-count').textContent=`${rows.length} incidencia${rows.length===1?'':'s'}`;if(group==='none')$('#oi-body').innerHTML=[...rows].sort(cmp).map(rowHtml).join('')||'<tr><td colspan="8" class="empty">No tienes incidencias con estos filtros.</td></tr>';else{const keyFn=group==='plate'?plate:group==='housing'?house:r=>r.Tipo||'Sin tipo',entries=groupedRowsStable(rows,keyFn,cmp,(a,b)=>b[1].length-a[1].length||naturalSort(a[0],b[0]));$('#oi-body').innerHTML=entries.map(([key,list])=>`<tr class="table-group-row"><td colspan="8"><b>${esc(key)}</b> · ${list.length} incidencia(s)</td></tr>${list.map(rowHtml).join('')}`).join('')||'<tr><td colspan="8" class="empty">No tienes incidencias con estos filtros.</td></tr>'}};$('#oi-search').oninput=render;['oi-state','oi-type','oi-period','oi-from','oi-to','oi-group'].forEach(id=>$(`#${id}`).onchange=render);document.querySelectorAll('.sortable-th').forEach(th=>{th.dataset.dir=th.dataset.sort===sortKey?sortDir:'';th.onclick=()=>{const k=th.dataset.sort;sortDir=sortKey===k&&sortDir==='asc'?'desc':'asc';sortKey=k;document.querySelectorAll('.sortable-th').forEach(x=>x.dataset.dir=x.dataset.sort===sortKey?sortDir:'');render()}});const showOwnerReadonlyCase=row=>{
  const panel=$('#owner-incident-detail-panel');
  panel.innerHTML=ownerIncidentReadonlyHtml(row,recordHousingLabel(row,hm[row.ID_Vivienda]),ownerIncidentRelatedRows(row,incs));
  panel.hidden=false;
  panel.querySelector('.owner-incident-back').onclick=()=>{panel.hidden=true;panel.innerHTML='';};
  panel.querySelector('.owner-incident-case-pdf').onclick=async e=>{
    const pdfButton=e.currentTarget;
    busy(pdfButton);
    try{await openIncidentPdfForRow(row,recordHousingLabel(row,hm[row.ID_Vivienda]));}
    catch(error){toast(error.message||'No se pudo consultar el PDF.',true)}
    finally{busy(pdfButton,false)}
  };
  panel.querySelectorAll('.owner-incident-related-open').forEach(button=>button.onclick=()=>{
    const relatedCase=incs.find(item=>item.ID_Incidencia===button.dataset.incidentId);
    if(relatedCase)showOwnerReadonlyCase(relatedCase);
  });
  panel.scrollIntoView({behavior:'smooth',block:'start'});
};$('#oi-body').addEventListener('click',async event=>{
  const detailButton=event.target.closest('.owner-incident-open-detail');
  if(detailButton){
    // No remote lookup by arbitrary input: select exclusively from scoped ownerBundle.
    const row=incs.find(item=>item.ID_Incidencia===detailButton.dataset.incidentId);
    if(row)showOwnerReadonlyCase(row);
    return;
  }
  const button=event.target.closest('.owner-incident-pdf');
  if(!button)return;
  const incident=incs.find(row=>row.ID_Incidencia===button.dataset.incidentId);
  if(!incident)return;
  busy(button);
  try{await openIncidentPdfForRow(incident,recordHousingLabel(incident,hm[incident.ID_Vivienda]));}
  catch(error){toast(error.message||'No se pudo consultar el PDF.',true)}
  finally{busy(button,false)}
});render();
  if(preset?.incidentId&&consumeIncidentPdfDeepLink(preset.incidentId)){
    const incident=incs.find(row=>row.ID_Incidencia===preset.incidentId);
    if(incident){
      try{await openIncidentPdfForRow(incident,recordHousingLabel(incident,hm[incident.ID_Vivienda]));}
      catch(error){toast(error.message||'No se pudo consultar el PDF.',true)}
    }else toast('No tienes acceso a esta incidencia.',true);
  }
}catch(e){err(e)}}

function ownerIncidentCaseText(key,params={}){
  return t('ownerIncidentCase.'+key,params);
}
function ownerIncidentPhotoLinks(row,label){
  const urls=incidentPhotoUrls(row).filter(url=>typeof url==='string' && /^https:\/\//i.test(url));
  if(!urls.length)return `<p class="muted">${esc(ownerIncidentCaseText('noPhotos'))}</p>`;
  return `<div class="actions owner-incident-evidence">${urls.map((url,i)=>
    `<a class="btn secondary" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} ${i+1}</a>`
  ).join('')}</div>`;
}

// PRE parity route; PRO legacy renderer remains inert until post-release QA.
async function ownerIncidents(){return ownerSharedIncidents('',{owner:true});}

async function ownerRequests(){try{const {reqs}=await ownerData(),ui=viewUiState('ownerRequestsTable'),preset=state.cache.ownerNavPreset?.view==='ownerRequests'?state.cache.ownerNavPreset:null;delete state.cache.ownerNavPreset;let sortKey=ui.sortKey||'FechaHora',sortDir=ui.sortDir||'desc';$('#main').innerHTML=`<div class="head"><h1>Mis solicitudes</h1></div><div class="filterbar"><div class="field filter-search"><label>Buscar</label><input id="or-search" class="search" placeholder="Matrícula, vivienda o tipo..."></div>${periodFilterFields('or')}<div class="field"><label>Estado</label><select id="or-state"><option value="Abierta">Abiertas</option><option value="">Todas</option><option>Aprobada</option><option>Rechazada</option></select></div><div class="field"><label>Tipo</label><select id="or-type"><option value="">Todos</option><option value="REACTIVACION_VEHICULO">Activación</option><option value="RENOVACION_QR">Renovación QR</option><option value="PERMANENCIA_PROLONGADA">Permanencia prolongada</option></select></div><div class="field"><label>Agrupar por</label><select id="or-group"><option value="none">Sin agrupar</option><option value="plate">Matrícula</option><option value="housing">Vivienda</option><option value="type">Tipo</option></select></div><span class="count" id="or-count"></span></div><div class="tablebox compact-table owner-admin-like"><table class="table responsive-data-table"><thead><tr><th class="sortable-th" data-sort="FechaHora">Fecha</th><th class="sortable-th" data-sort="plate">Matrícula</th><th class="sortable-th" data-sort="housing">Vivienda</th><th class="sortable-th" data-sort="Tipo">Tipo</th><th class="sortable-th" data-sort="Estado">Estado</th><th>Resolución</th></tr></thead><tbody id="or-body"></tbody></table></div>`;$('#or-search').value=preset?.requestId||preset?.plate||ui.q||'';$('#or-state').value=preset?.requestId?'':preset?.filter==='pending'?'Abierta':(ui.st===undefined?'Abierta':ui.st);$('#or-type').value=ui.tp||'';$('#or-period').value=ui.period||'';$('#or-from').value=ui.from||'';$('#or-to').value=ui.to||'';$('#or-group').value=ui.group||'none';bindPeriodVisibility('or');const plate=r=>r.MatriculaHabitual||r.MatriculaOrigen||'SIN MATRÍCULA',house=r=>`Bloque ${r.Bloque}, ${r.Planta} ${r.Apartamento}`,val=(r,k)=>k==='plate'?plate(r):k==='housing'?house(r):k==='Tipo'?requestTypeLabel(r.Tipo):r[k]||'',cmp=(a,b)=>{const c=String(val(a,sortKey)).localeCompare(String(val(b,sortKey)),'es',{numeric:true});return sortDir==='asc'?c:-c},rowHtml=r=>`<tr><td data-label="Fecha">${esc(shortDateTime(r.FechaHora))}</td><td data-label="Matrícula"><b>${esc(plate(r))}</b></td><td data-label="Vivienda">${esc(house(r))}</td><td data-label="Tipo">${esc(requestTypeLabel(r.Tipo))}</td><td data-label="Estado"><span class="status ${r.Estado==='Abierta'?'bad':''}">${esc(r.Estado)}</span></td><td data-label="Resolución" class="resolution-cell">${r.Estado==='Abierta'?'<span class="muted">Abierta</span>':`<div class="message owner-resolution"><b>Resolución:</b> ${esc(r.Estado)}<br><b>Comentario:</b> ${esc(r.ObservacionesResolucion||'—')}<br><span class="subtle">${esc(r.Estado==='Aprobada'?'Aprobada':'Rechazada')} por ${esc(r.NombreResolucion||r.UsuarioResolucion||'—')} · ${esc(shortDateTime(r.FechaResolucion))}</span></div>`}</td></tr>`;const render=()=>{const q=$('#or-search').value.trim().toLowerCase(),st=$('#or-state').value,tp=$('#or-type').value,period=$('#or-period').value,from=$('#or-from').value,to=$('#or-to').value,group=$('#or-group').value;saveViewUiState('ownerRequestsTable',{q,st,tp,period,from,to,group,sortKey,sortDir,v:'1.2.12.2'});const rows=reqs.filter(r=>(!st||r.Estado===st)&&(!tp||r.Tipo===tp)&&periodMatches(r.FechaHora,period,from,to)&&Object.values(r).join(' ').toLowerCase().includes(q));$('#or-count').textContent=`${rows.length} solicitud${rows.length===1?'':'es'}`;if(group==='none')$('#or-body').innerHTML=[...rows].sort(cmp).map(rowHtml).join('')||'<tr><td colspan="6" class="empty">No tienes solicitudes con estos filtros.</td></tr>';else{const keyFn=group==='plate'?plate:group==='housing'?house:r=>requestTypeLabel(r.Tipo),entries=groupedRowsStable(rows,keyFn,cmp,(a,b)=>naturalSort(a[0],b[0]));$('#or-body').innerHTML=entries.map(([key,list])=>`<tr class="table-group-row"><td colspan="6"><b>${esc(key)}</b> · ${list.length} solicitud(es)</td></tr>${list.map(rowHtml).join('')}`).join('')||'<tr><td colspan="6" class="empty">No tienes solicitudes con estos filtros.</td></tr>'}};$('#or-search').oninput=render;['or-state','or-type','or-period','or-from','or-to','or-group'].forEach(id=>$(`#${id}`).onchange=render);document.querySelectorAll('.sortable-th').forEach(th=>{th.dataset.dir=th.dataset.sort===sortKey?sortDir:'';th.onclick=()=>{const k=th.dataset.sort;sortDir=sortKey===k&&sortDir==='asc'?'desc':'asc';sortKey=k;document.querySelectorAll('.sortable-th').forEach(x=>x.dataset.dir=x.dataset.sort===sortKey?sortDir:'');render()}});render()}catch(e){err(e)}}


// 1.2.12.2 - Inicio propietario alineado visualmente con Resumen ADMIN
// Cambio de coche guiado dentro de Inicio. Solo escribe despues de aceptar el resumen.
function ownerHomeSwapWizard(house,vehicles){
  const panel=[...document.querySelectorAll('.owner-home-exchange-panel')]
    .find(el=>el.dataset.houseId===String(house.ID_Vivienda));
  if(!panel||house.Estado!=='Activa')return;
  const cars=vehicles.filter(v=>v.ID_Vivienda===house.ID_Vivienda&&v.Tipo!=='Moto');
  const reserve=cars.filter(v=>v.Estado==='Desasignado'&&!v.Slot&&v.QR_Estado==='Activo'&&!!v.QR_Token);
  if(!reserve.length){toast(t('ownerSwap.none'),true);return}
  const occupants={};
  for(const n of ['1','2']){
    const rows=cars.filter(v=>v.Estado==='Activo'&&String(v.Slot||'')===n);
    if(rows.length>1){toast(t('ownerSwap.changed'),true);return}
    occupants[n]=rows[0]||null;
  }
  document.querySelectorAll('.owner-home-exchange-panel').forEach(el=>{
    el.hidden=true;el.innerHTML='';
  });
  let incomingId='',slot='',saving=false;
  const plate=v=>v?.MatriculaHabitual||'—';
  const close=()=>{if(saving)return;panel.innerHTML='';panel.hidden=true};
  const render=()=>{
    panel.hidden=false;
    const incoming=reserve.find(v=>v.ID_Vehiculo===incomingId);
    const outgoing=occupants[slot]||null;
    const options=reserve.map(v=>`<label class="owner-swap-choice">
      <input type="radio" name="owner-home-incoming" value="${esc(v.ID_Vehiculo)}" ${incomingId===v.ID_Vehiculo?'checked':''}>
      <span><b>${esc(plate(v))}</b><small>${esc(t('ownerSwap.onReserve'))}</small></span>
    </label>`).join('');
    const slots=['1','2'].map(n=>`<label class="owner-swap-choice">
      <input type="radio" name="owner-home-slot" value="${n}" ${slot===n?'checked':''} ${incoming?'':'disabled'}>
      <span><b>Slot ${n}</b><small>${esc(occupants[n]?t('ownerSwap.occupied',{plate:plate(occupants[n])}):t('ownerSwap.free'))}</small></span>
    </label>`).join('');
    const slotText=(n,v)=>`Slot ${n}: ${v?plate(v):t('ownerSwap.free')}`;
    const summary=incoming&&slot?`<section class="owner-swap-preview" aria-live="polite">
      <h5>${esc(t('ownerSwap.review'))}</h5>
      <div class="owner-swap-preview-grid">
        <div><b>${esc(t('ownerSwap.before'))}</b>
          <p>${esc(slotText('1',occupants['1']))}</p><p>${esc(slotText('2',occupants['2']))}</p></div>
        <div><b>${esc(t('ownerSwap.after'))}</b>
          <p>${esc(slotText('1',slot==='1'?incoming:occupants['1']))}</p>
          <p>${esc(slotText('2',slot==='2'?incoming:occupants['2']))}</p></div>
      </div>
      <p class="owner-swap-consequence">${esc(outgoing?t('ownerSwap.outgoing',{plate:plate(outgoing)}):t('ownerSwap.noOutgoing'))}</p>
      <p>${esc(t('ownerSwap.qrUnchanged'))}</p>
      <label class="owner-swap-agreement"><input type="checkbox" id="owner-swap-agree">
        <span>${esc(t('ownerSwap.agree'))}</span></label>
    </section>`:`<p class="owner-swap-hint">${esc(t('ownerSwap.selectCarAndSlot'))}</p>`;
    panel.innerHTML=`<section class="card owner-swap-wizard" aria-label="${esc(t('ownerSwap.title'))}">
      <div class="owner-swap-top">
        <h4>${esc(t('ownerSwap.title'))} · ${esc(housingShort(house))}</h4>
        <button type="button" class="secondary owner-swap-cancel" aria-label="${esc(t('ownerSwap.close'))}">×</button>
      </div>
      <p>${esc(t('ownerSwap.help'))}</p>
      <fieldset class="owner-swap-choice-list"><legend>1. ${esc(t('ownerSwap.chooseCar'))}</legend>${options}</fieldset>
      <fieldset class="owner-swap-choice-list owner-swap-slots"><legend>2. ${esc(t('ownerSwap.chooseSlot'))}</legend>${slots}</fieldset>
      ${summary}
      <div class="owner-swap-buttons">
        <button type="button" class="secondary owner-swap-cancel">${esc(t('ownerSwap.close'))}</button>
        <button type="button" id="owner-swap-confirm" disabled>${esc(outgoing?t('ownerSwap.confirmExchange'):t('ownerSwap.confirmFree'))}</button>
      </div>
    </section>`;
    panel.querySelectorAll('.owner-swap-cancel').forEach(b=>b.onclick=close);
    panel.querySelectorAll('input[name="owner-home-incoming"]').forEach(r=>{
      r.onchange=()=>{incomingId=r.value;slot='';render()};
    });
    panel.querySelectorAll('input[name="owner-home-slot"]').forEach(r=>{
      r.onchange=()=>{slot=r.value;render()};
    });
    const checkbox=panel.querySelector('#owner-swap-agree');
    const commit=panel.querySelector('#owner-swap-confirm');
    if(checkbox)checkbox.onchange=()=>{commit.disabled=!checkbox.checked};
    commit.onclick=async()=>{
      if(saving||!incoming||!['1','2'].includes(slot)||!checkbox?.checked)return;
      saving=true;commit.disabled=true;commit.textContent=t('ownerSwap.saving');
      let attempted=false;
      try{
        const fresh=await ownerData(true);
        const home=fresh.hs.find(h=>h.ID_Vivienda===house.ID_Vivienda);
        const target=fresh.vs.find(v=>v.ID_Vehiculo===incoming.ID_Vehiculo);
        const same=fresh.vs.filter(v=>v.ID_Vivienda===house.ID_Vivienda&&v.Tipo!=='Moto');
        const match=(a,b)=>a?.ID_Vehiculo===b?.ID_Vehiculo&&(!a||a.QR_Token===b.QR_Token);
        const occupancySafe=['1','2'].every(n=>{
          const rows=same.filter(v=>v.Estado==='Activo'&&String(v.Slot||'')===n);
          return rows.length<=1&&match(occupants[n],rows[0]||null);
        });
        if(!home||home.Estado!=='Activa'||!target||target.ID_Vivienda!==house.ID_Vivienda||
           target.Tipo==='Moto'||target.Estado!=='Desasignado'||!!target.Slot||
           target.QR_Estado!=='Activo'||target.QR_Token!==incoming.QR_Token||!occupancySafe){
          toast(t('ownerSwap.changed'),true);await ownerHome();return;
        }
        attempted=true;
        await call('assignVehicleSlot',{ID_Vehiculo:target.ID_Vehiculo,Slot:slot,
          confirmReplace:!!occupants[slot]});
        await ownerData(true);await ownerHome();
        toast(t('ownerSwap.done',{plate:plate(target)}));
      }catch(e){
        toast(attempted?t('ownerSwap.uncertain'):String(e.message||e),true);
        if(attempted){try{await ownerData(true);await ownerHome()}catch(_){}}
        else{saving=false;render()}
      }
    };
  };
  render();
  panel.scrollIntoView({behavior:'smooth',block:'center'});
}

async function ownerHome(){
  try{
    const {hs,vs,reqs,incs}=await ownerData();

    const houses=[...hs].sort((a,b)=>naturalSort(housingShort(a),housingShort(b)));

    const activeCars=vs.filter(v=>v.Estado==='Activo'&&v.Tipo!=='Moto');
    const withSlot=activeCars.filter(v=>['1','2'].includes(String(v.Slot||'')));
    const motos=vs.filter(v=>v.Estado==='Activo'&&v.Tipo==='Moto');

    const pendingReq=reqs.filter(r=>r.Estado==='Abierta');
    const openInc=incs.filter(r=>(r.Estado||'Abierta')!=='Cerrada');
    const longstay=reqs.filter(r=>r.Tipo==='PERMANENCIA_PROLONGADA'&&r.Estado==='Aprobada');

    const available=Math.max(0,hs.length*2-withSlot.length);
    // Las acciones del inicio reutilizan los flujos existentes, sin escribir en Supabase.
    const activeForActions=vs.filter(v=>v.Estado==='Activo');
    const pendingFor=(v,type)=>reqs.some(r=>r.ID_Vehiculo===v.ID_Vehiculo
      &&r.Tipo===type&&r.Estado==='Abierta');
    const attention=vs.flatMap(v=>{
      if(v.Estado==='Baja'||v.Estado==='Suspendido'){
        return pendingFor(v,'REACTIVACION_VEHICULO')?[]:
          [{v,kind:'reactivate',title:v.MatriculaHabitual+' está '+(v.Estado==='Baja'?'dado de baja.':'suspendido.'),
            detail:v.Estado==='Baja'?'Si querés volver a utilizar este vehículo, solicitá su reactivación.':
              'Su reactivación requiere aprobación de Administración.',
            cta:'Solicitar reactivación'}];
      }
      if(v.Estado==='Desasignado'&&v.Tipo!=='Moto'){
        return [{v,kind:'manage',title:v.MatriculaHabitual+' está registrado pero no tiene slot asignado.',
          detail:'Gestioná el vehículo desde Mis vehículos.',cta:'Gestionar vehículo'}];
      }
      if(v.Estado==='Activo'&&v.Tipo!=='Moto'&&['1','2'].includes(String(v.Slot||''))
        &&v.QR_Estado==='Revocado'&&!pendingFor(v,'RENOVACION_QR')){
        return [{v,kind:'renew',title:'El QR de '+v.MatriculaHabitual+' está revocado.',
          detail:'Necesita aprobación para emitir uno nuevo.',cta:'Solicitar nuevo QR'}];
      }
      return [];
    });

    const card=(value,label,detail='',action='',alert=false)=>`
      <article
        class="summary-card ${action?'clickable':''} ${alert?'alert':''}"
        ${action?`data-owner-summary="${action}"`:''}>
        <b>${esc(value)}</b>
        <span>${esc(label)}</span>
        ${detail?`<small>${esc(detail)}</small>`:''}
      </article>`;

    const houseCards=houses.map(h=>{
      const own=vs.filter(v=>v.ID_Vivienda===h.ID_Vivienda);

      const cars=own.filter(v=>v.Tipo!=='Moto');
      const activeMotos=own.filter(v=>v.Estado==='Activo'&&v.Tipo==='Moto');

      const slot1=cars.find(v=>
        v.Estado==='Activo'&&String(v.Slot||'')==='1'
      );

      const slot2=cars.find(v=>
        v.Estado==='Activo'&&String(v.Slot||'')==='2'
      );

      const occupied=[slot1,slot2].filter(Boolean).length;
      const free=Math.max(0,2-occupied);
      const reserve=cars.filter(v=>v.Estado==='Desasignado'&&v.QR_Estado==='Activo'&&!!v.QR_Token&&!v.Slot);

      const slotHtml=(n,v)=>`
        <div class="owner-home-slot ${v?'occupied':'free'}">
          <span class="owner-home-slot-label">Slot ${n}</span>
          ${
            v
              ? `<b>${esc(v.MatriculaHabitual||'Sin matrícula')}</b>
                 <small>${esc([v.Marca,v.Modelo].filter(Boolean).join(' ')||'Vehículo activo')}</small>
                 <small>${esc(v.QR_Estado==='Revocado'?'QR revocado':v.QR_Estado==='Activo'?'QR activo':'Sin QR activo')}</small>
                 ${v.Estado==='Activo'&&v.Tipo!=='Moto'&&['1','2'].includes(String(v.Slot||''))
                    &&v.QR_Estado==='Activo'&&v.QR_Token
                      ? `<button type="button" class="secondary owner-home-slot-qr"
                           data-vehicle-id="${esc(v.ID_Vehiculo)}">Ver QR</button>` : ''}`
              : `<b>Libre</b>
                 <small>Disponible para asignar</small>`
          }
        </div>`;

      return `
        <article class="card owner-home-house">
          <div class="owner-home-house-head">
            <div>
              <h3>${esc(housingShort(h))}</h3>
              <div class="owner-home-house-meta">
                <span class="status ${h.Estado==='Activa'?'':'bad'}">${esc(h.Estado||'Activa')}</span>
                <span>${occupied}/2 slots ocupados</span>
                <span>${free} libre${free===1?'':'s'}</span>
              </div>
            </div>

            <div class="owner-home-house-actions">
              ${h.Estado==='Activa'
                ? `<button type="button" class="owner-home-house-exchange"
                    data-id="${esc(h.ID_Vivienda)}" ${reserve.length?'':'disabled'}
                    title="${esc(reserve.length?t('ownerSwap.action'):t('ownerSwap.none'))}">
                    ${esc(t('ownerSwap.action'))}</button>`
                : ''}
              <button
                class="secondary owner-home-house-vehicles"
                data-id="${esc(h.ID_Vivienda)}">
                Ver vehículos
              </button>

              ${
                h.Estado==='Activa'
                  ? `<button
                       class="owner-home-house-add"
                       data-id="${esc(h.ID_Vivienda)}">
                       ＋ Añadir vehículo
                     </button>`
                  : ''
              }
            </div>
          </div>

          <div class="owner-home-slots">
            ${slotHtml(1,slot1)}
            ${slotHtml(2,slot2)}
          </div>

          <div class="owner-home-house-footer">
            <span>
              <b>${cars.length}</b>
              vehículo${cars.length===1?'':'s'} registrado${cars.length===1?'':'s'}
            </span>

            <span>
              <b>${activeMotos.length}</b>
              moto${activeMotos.length===1?'':'s'} activa${activeMotos.length===1?'':'s'}
            </span>
            ${reserve.length? `<span>${esc(reserve.length===1?t('ownerSwap.reserveOne'):t('ownerSwap.reserveCount',{count:reserve.length}))}</span>`:''}
            ${h.Estado==='Activa'&&!reserve.length?`<span>${esc(t('ownerSwap.noReserveHelp'))}</span>`:''}
          </div>
          <div class="owner-home-exchange-panel" data-house-id="${esc(h.ID_Vivienda)}" hidden></div>
        </article>`;
    }).join('');

    $('#main').innerHTML=`
      <section class="hero">
        <h1>Inicio</h1>
        <p>Resumen de tus viviendas, vehículos y gestiones.</p>
      </section>

      <section class="summary-section owner-home-houses-section">
        <div class="head">
          <div>
            <h2>Mis viviendas</h2>
            <div class="muted">
              ${hs.length===1
                ? '1 vivienda asociada a tu usuario'
                : `${hs.length} viviendas asociadas a tu usuario`}
            </div>
          </div>
        </div>

        <div class="owner-home-houses">
          ${
            houseCards ||
            '<div class="card empty">No tienes viviendas asociadas.</div>'
          }
        </div>
      </section>

      <section class="summary-section">
        <div class="head">
          <h2>Estado general</h2>
        </div>

        <div class="summary-grid">
          ${card(
            hs.length,
            hs.length===1?'Vivienda asociada':'Viviendas asociadas',
            'Ver viviendas',
            'housing'
          )}

          ${card(
            vs.length,
            'Vehículos registrados',
            `${withSlot.length} con slot · ${motos.length} moto${motos.length===1?'':'s'}`,
            'vehicles'
          )}

          ${card(
            withSlot.length,
            'Vehículos con slot',
            `${available} slots libres`,
            'vehicles-slot'
          )}

          ${card(
            motos.length,
            'Motos activas',
            'Control por matrícula',
            'vehicles-moto'
          )}
        </div>
      </section>

      <section class="summary-section">
        <div class="head">
          <h2>Pendientes</h2>
        </div>

        <div class="summary-grid">
          ${card(
            pendingReq.length,
            'Solicitudes abiertas',
            `${reqs.length} solicitudes en total`,
            'requests',
            pendingReq.length>0
          )}

          ${card(
            openInc.length,
            'Incidencias abiertas',
            `${incs.length} incidencias asociadas`,
            'incidents',
            openInc.length>0
          )}

          ${card(
            longstay.length,
            'Permanencias autorizadas',
            'Solicitudes aprobadas',
            'longstay'
          )}
        </div>
      </section>


      <section class="summary-section owner-home-quick-section">
        <div class="head"><h2>Acciones rápidas</h2></div>
        <div class="owner-home-quick-grid">
          <article class="card owner-home-quick-card">
            <h3>Vehículo temporal</h3>
            <p>Usá otro vehículo temporalmente sin perder tu QR actual.</p>
            <button type="button" class="secondary owner-home-quick-action"
              data-action="temporary" ${activeForActions.length?'':'disabled'}>Asignar vehículo temporal</button>
          </article>
          <article class="card owner-home-quick-card">
            <h3>Reemplazar vehículo</h3>
            <p>Sustituí tu vehículo actual por uno nuevo. El vehículo anterior quedará de baja.</p>
            <button type="button" class="secondary owner-home-quick-action"
              data-action="replace" ${activeForActions.length?'':'disabled'}>Reemplazar vehículo</button>
          </article>
          <article class="card owner-home-quick-card">
            <h3>Avisar permanencia</h3>
            <p>¿Viaje o avería? Indicá las fechas previstas y solicitá autorización a Administración.</p>
            <button type="button" class="secondary owner-home-quick-action"
              data-action="longstay" ${activeForActions.length?'':'disabled'}>Avisar permanencia</button>
          </article>
        </div>
      </section>
      ${attention.length?`<section class="summary-section owner-home-attention-section">
        <div class="head"><h2>Requiere tu atención</h2></div>
        <div class="owner-home-attention-list">
          ${attention.map((item,i)=>`<article class="card owner-home-attention-item">
            <div><h3>${esc(item.title)}</h3><p>${esc(item.detail)}</p></div>
            <button type="button" class="secondary owner-home-attention-action"
              data-attention-index="${i}">${esc(item.cta)}</button>
          </article>`).join('')}
        </div>
      </section>`:''}
      <div id="owner-editor"></div>
    `;

    document.querySelectorAll('[data-owner-summary]').forEach(el=>{
      el.onclick=()=>{
        const a=el.dataset.ownerSummary;

        if(a==='housing'){
          go('ownerHousing');
          return;
        }

        if(a==='vehicles'){
          delete state.cache.ownerHousingFilter;
          go('ownerVehicles');
          return;
        }

        if(a==='vehicles-slot'){
          state.cache.ownerVehiclePreset={slot:'Con slot'};
          go('ownerVehicles');
          return;
        }

        if(a==='vehicles-moto'){
          state.cache.ownerVehiclePreset={vehicleClass:'Moto'};
          go('ownerVehicles');
          return;
        }

        if(a==='requests'){
          state.cache.ownerNavPreset={
            view:'ownerRequests',
            filter:'pending'
          };
          go('ownerRequests');
          return;
        }

        if(a==='incidents'){
          state.cache.ownerNavPreset={
            view:'ownerIncidents',
            filter:'open'
          };
          go('ownerIncidents');
          return;
        }

        if(a==='longstay'){
          state.cache.ownerNavPreset={
            view:'ownerRequests',
            type:'PERMANENCIA_PROLONGADA'
          };
          go('ownerRequests');
        }
      };
    });

    document.querySelectorAll('.owner-home-house-vehicles').forEach(b=>{
      b.onclick=()=>{
        state.cache.ownerHousingFilter=b.dataset.id;
        go('ownerVehicles');
      };
    });

    document.querySelectorAll('.owner-home-house-add').forEach(b=>{
      b.onclick=()=>{
        state.cache.ownerHousingFilter=b.dataset.id;
        state.cache.ownerAddVehicleAfterNav=b.dataset.id;
        go('ownerVehicles');
      };
    });
    document.querySelectorAll('.owner-home-house-exchange').forEach(button=>{
      button.onclick=()=>{
        const house=houses.find(h=>h.ID_Vivienda===button.dataset.id);
        if(house)ownerHomeSwapWizard(house,vs);
      };
    });
    document.querySelectorAll('.owner-home-slot-qr').forEach(button=>{
      button.onclick=()=>{
        const vehicle=vs.find(v=>v.ID_Vehiculo===button.dataset.vehicleId);
        if(vehicle&&vehicle.Estado==='Activo'&&vehicle.Tipo!=='Moto'&&
           ['1','2'].includes(String(vehicle.Slot||''))&&
           vehicle.QR_Estado==='Activo'&&vehicle.QR_Token)ownerQr(vehicle);
      };
    });
    document.querySelectorAll('.owner-home-quick-action').forEach(button=>{
      button.onclick=()=>{
        const action=button.dataset.action,eligible=activeForActions;
        const editor=$('#owner-editor');
        const title=action==='temporary'?'Asignar vehículo temporal'
          :action==='replace'?'Reemplazar vehículo':'Avisar permanencia';
        editor.innerHTML=`<section class="card owner-home-action-picker">
          <div class="head"><h3>${title}</h3>
            <button type="button" class="secondary" id="owner-home-picker-close">Cerrar</button></div>
          <p>Seleccioná el vehículo activo sobre el que querés realizar la gestión.</p>
          <div class="actions">
          ${eligible.map(v=>`<button type="button" class="secondary owner-home-select-vehicle"
            data-vehicle-id="${esc(v.ID_Vehiculo)}" ${action==='longstay'&&pendingFor(v,'PERMANENCIA_PROLONGADA')?'disabled':''}>${esc(v.MatriculaHabitual)}${action==='longstay'&&pendingFor(v,'PERMANENCIA_PROLONGADA')?' · Solicitud abierta':''}</button>`).join('')}
          </div></section>`;
        $('#owner-home-picker-close').onclick=()=>editor.innerHTML='';
        document.querySelectorAll('.owner-home-select-vehicle').forEach(select=>{
          select.onclick=()=>{
            const v=eligible.find(item=>item.ID_Vehiculo===select.dataset.vehicleId);
            if(!v||v.Estado!=='Activo')return;
            if(action==='replace')ownerReplaceVehicle(v);
            else if(action==='longstay')ownerLongStayRequest(v);
            else temporaryPeriodsPanel(v,ownerVehicles);
          };
        });
        editor.scrollIntoView({behavior:'smooth',block:'start'});
      };
    });
    document.querySelectorAll('.owner-home-attention-action').forEach(button=>{
      button.onclick=()=>{
        const item=attention[Number(button.dataset.attentionIndex)];
        if(!item)return;
        if(item.kind==='reactivate')ownerRequest(item.v,'REACTIVACION_VEHICULO');
        else if(item.kind==='renew')ownerRequest(item.v,'RENOVACION_QR');
        else {
          state.cache.ownerHousingFilter=item.v.ID_Vivienda;
          go('ownerVehicles');
        }
      };
    });


  }catch(e){
    err(e);
  }
}
