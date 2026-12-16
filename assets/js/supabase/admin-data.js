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
        // Read real Supabase Auth sign-in timestamps, not the Sheet-imported
        // profiles.last_access_at value. This action is ADMIN/ROOT only.
        const [rows, options, access] =
          await Promise.all([
            listUsers(),
            formOptions(),
            parkingAdmin('getUserLastSignIns')
          ]);
        const lastSignIns = access?.lastSignIns || {};

        return {
          rows: rows.map((row) => ({
            ...row,
            LastAccessAt: Object.prototype.hasOwnProperty.call(lastSignIns, row.ID_Usuario)
              ? lastSignIns[row.ID_Usuario] || ''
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
