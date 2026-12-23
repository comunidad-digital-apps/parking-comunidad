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
      ownerRegularizationTitle:'Regularización acreditada por el propietario.',
      ownerRegularizationInfo:'Se puede resolver manualmente con la acción Regularización. No se ha cerrado automáticamente.',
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
      pdfPrepared:'PDF preparado correctamente',
      pdfExists:'PDF ya existe',
      pdfDisabled:'Preparación de documentos deshabilitada',
      pdfPending:'PDF pendiente de preparación',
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
      pdfPrepared:'PDF prepared successfully',
      pdfExists:'PDF already exists',
      pdfDisabled:'Document preparation disabled',
      pdfPending:'PDF preparation pending',
      pdfServerPreparing:'Supabase is preparing the official PDF. Please try again later.',
      pdfServerClosed:'Incident closed. Supabase will prepare the official PDF automatically.',
      ownerRegularizationTitle:'Owner-verified regularization.',
      ownerRegularizationInfo:'This case may be manually closed with the Regularization action. It has not been closed automatically.',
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



// F06.2 — reviewed regularization proposals in Administración → Revisión de datos.
Object.assign(PARKING_I18N.es,{
  f062Review:{
    accessDenied:"Revisión de datos solo disponible para ADMIN/ROOT.",
    missingIncidents:"Datos de incidencias no disponibles",
    partialFailure:"Algunas evidencias no pudieron verificarse; esos casos están excluidos.",
    unavailable:"No se pudo consultar la elegibilidad de regularización. No se mostrarán propuestas.",
    count:"{count} propuesta(s) acreditada(s) para revisión individual.",
    noPlate:"Sin matrícula",
    verifiedMatch:"Coincidencia validada en PostgreSQL",
    openCase:"Revisar expediente",
    noCases:"No hay incidencias acreditadas para revisar.",
    disabled:"Desactivado en Configuración → Identidad. Los automatismos de cierre siguen siendo independientes.",
    title:"Propuestas de regularización",
    description:"Revisión manual de incidencias con evidencia acreditada. No modifica ni cierra expedientes.",
    staffOnly:"ADMIN / ROOT"
  }
});

Object.assign(PARKING_I18N.en,{
  f062Review:{
    accessDenied:"Data review is available to ADMIN/ROOT only.",
    missingIncidents:"Incident data is unavailable",
    partialFailure:"Some evidence could not be verified; those cases have been excluded.",
    unavailable:"Regularization eligibility could not be checked. No proposals will be shown.",
    count:"{count} verified proposal(s) for individual review.",
    noPlate:"No plate",
    verifiedMatch:"Match verified in PostgreSQL",
    openCase:"Review case",
    noCases:"There are no verified incidents to review.",
    disabled:"Disabled under Settings → Identity. Automatic closure controls remain independent.",
    title:"Regularization proposals",
    description:"Manual review of incidents with verified evidence. No cases are changed or closed.",
    staffOnly:"ADMIN and ROOT"
  }
});

const PARKING_UI_EN_EXACT={
  // DOC-01 V2 immutable historical correction (ADMIN-only controls).
  "Rectificación de presentación V2": "Presentation correction V2",
  "Se conservará la primera emisión y su huella SHA-256 sin sobrescribirlas. La versión V2 solo corrige la superposición del aviso documental; los datos del expediente, las fotografías, el cierre y los puntos no se modifican. Revisa todo el PDF antes de confirmar.": "The first issuance and its SHA-256 hash will be preserved without overwriting them. V2 only corrects the overlapping document notice. Case data, photos, closure and points are unchanged. Review the full PDF before confirming.",
  "2. Confirmar rectificación V2": "2. Confirm correction V2",
  "PDF V2 rectificado y vinculado; la primera emisión permanece archivada.": "Corrected V2 PDF attached; the first issuance remains archived.",
  "La primera emisión permanece archivada. Existe una corrección de presentación V2 disponible para revisión.": "The first issuance remains archived. A V2 presentation correction is available for review.",
  "Revisar rectificación V2": "Review correction V2",
  "La versión V2 está archivada. La primera emisión se conserva para auditoría.": "V2 is archived. The first issuance is retained for audit.",
  "Descargar primera emisión V1": "Download first issuance V1",
  // DOC-01: historically issued PDFs never masquerade as sealed originals.
  "Emisión histórica posterior": "Historical report issued later",
  "Se conservarán el cierre, los puntos y las pruebas originales. Este PDF refleja la información conservada actualmente y NO es una copia del documento sellado al cierre. Revísalo íntegramente antes de vincularlo.": "The original closure, points and evidence will be preserved. This PDF reflects the information currently retained and is NOT a copy of a document sealed at the time of closure. Review it in full before attaching it.",
  "1. Revisar PDF": "1. Review PDF",
  "2. Confirmar y vincular": "2. Confirm and link",
  "Informe histórico emitido y vinculado al expediente.": "Historical report issued and linked to this incident.",
  "Expediente anterior al sellado: informe histórico pendiente de revisión y habilitación por ADMIN/ROOT.": "This incident predates official sealing. A historical report requires ADMIN/ROOT review and activation.",
  "No existe un documento disponible para este expediente. Contacta con administración.": "No document is available for this incident. Contact administration.",
  // F09.1 ROOT gated markup.
  "Vivienda relacionada (F09.1)": "Related dwelling (F09.1)",
  "Asociación informativa: no asigna responsabilidad ni modifica puntos.": "Informational association: does not assign responsibility or change points.",
  "Vivienda relacionada": "Related dwelling",
  "Retirar relación": "Withdraw association",
  "Motivo de corrección de vivienda": "Reason for dwelling correction",
  "Previsualizar asociación": "Preview association",
  "Aplicar asociación ROOT": "Apply ROOT association",
  "La asociación estará disponible tras aprobar el backend F09.1.": "The association will become available after the F09.1 backend is approved.",
  // F09 informational housing reference (never incident attribution).
  'Vivienda relacionada (opcional, no atribuye responsabilidad)': 'Related dwelling (optional, does not assign responsibility)',
  'No identificada': 'Not identified',
  'Solo para matrícula no registrada; no modifica puntos ni acceso del propietario.': 'Only for unregistered plates; does not change points or owner access.',
  'Motivo de la relación': 'Reason for association',
  'Indica cómo conoces la posible vivienda': 'Explain how you identified the possible dwelling',
  'Vivienda relacionada solo para matrícula no registrada.': 'Related dwelling is available only for unregistered plates.',
  'Motivo de vivienda: mínimo 8 caracteres.': 'Dwelling association reason: at least 8 characters.',

  // F11 manual incident attribution.
  'Asignar vivienda a incidencia': 'Assign dwelling to incident',
  'Atribuye la penalización a la vivienda sin registrar el vehículo.': 'Attributes the penalty to the dwelling without registering the vehicle.',
  'Selecciona una vivienda': 'Select a dwelling',
  'Motivo': 'Reason',
  'Asignar vivienda': 'Assign dwelling',
  '¿Asignar esta vivienda y atribuirle la penalización?': 'Assign this dwelling and attribute the penalty to it?',
  'Vivienda asignada a la incidencia.': 'Dwelling assigned to the incident.',
  'Corregir / Unificar': 'Correct / Merge',
  'Vivienda atribuida manualmente con posterioridad.': 'Dwelling assigned manually afterward.',
  'vivienda atribuida manualmente con posterioridad': 'dwelling assigned manually afterward',

  'PDF ausente. Revisa el expediente antes de preparar el documento desde sus datos actuales.': 'PDF missing. Review the case before preparing a report from its current data.',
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
  'Otra situación': 'Other situation',
  'Otra causa': 'Other cause',
  'Sin especificar': 'Not specified',
  'Otra opción (escribir)': 'Other (enter a value)',
  'Escribe un valor para la opción personalizada.': 'Enter a value for the custom option.',
  'Consulta de incidencias de tus viviendas y vehículos.': 'Incidents linked to your properties and vehicles.',
  'Consulta el PDF de esta incidencia.': 'View the PDF for this incident.',
  'No tienes acceso a esta incidencia.': 'You do not have access to this incident.',
  'Vista de propietario no autorizada.': 'Owner view is not authorized.',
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
  'Fecha de cierre:':'Closing date:',
  'Ver PDF provisional':'Open draft PDF',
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
  'Revisión documental histórica': 'Historical document review',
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

// Expediente de incidencia del propietario: mismo diseño ADMIN, lectura sin
// herramientas CONTROL y sin identidades de quienes registran/cierran.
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
