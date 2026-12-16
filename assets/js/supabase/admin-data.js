(() => {
  'use strict';

  window.ParkingSupabaseAdminData = ({
    listUsers,
    formOptions,
    listHousing,
    listVehicles,
    listRequests,
    listIncidents,
    parkingAdmin
  }) => {
    async function managerData(
      payload = {}
    ) {
      const kind = payload.kind;

      if (kind === 'users') {
        // Activity is independent of Auth sign-ins or renewed sessions.
        const [rows, options, activity] =
          await Promise.all([
            listUsers(),
            formOptions(),
            parkingAdmin('getUserLastActivities')
          ]);
        if (!activity || !activity.lastActivities) {
          throw new Error('No se pudo obtener la actividad de usuarios.');
        }
        const lastActivities = activity.lastActivities;
        return {
          rows: rows.map((row) => ({
            ...row,
            LastActivityAt: Object.prototype.hasOwnProperty.call(lastActivities, row.ID_Usuario)
              ? lastActivities[row.ID_Usuario] || ''
              : ''
          })),
          options
        };
      }

      if (kind === 'housing') {
        const [rows, options] =
          await Promise.all([
            listHousing(),
            formOptions()
          ]);

        return {
          rows,
          options
        };
      }

      if (kind === 'vehicles') {
        const [
          rows,
          options,
          requests,
          incidents
        ] = await Promise.all([
          listVehicles(),
          formOptions(),
          listRequests(),
          listIncidents()
        ]);

        return {
          rows,
          options,
          requests,
          incidents,
          requestStats: {}
        };
      }

      throw new Error(
        `managerData no soporta el tipo "${kind || ''}".`
      );
    }

    return {
      managerData
    };
  };
})();
