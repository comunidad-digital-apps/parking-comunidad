(() => {
  'use strict';

  window.ParkingSupabaseEvidence = ({
    sb,
    unwrap,
    dataUrlBlob,
    appBootstrap,
    sessionUser
  }) => {
    if (
      !sb ||
      !unwrap ||
      !dataUrlBlob ||
      !appBootstrap ||
      !sessionUser
    ) {
      throw new Error('ParkingSupabaseEvidence: faltan dependencias.');
    }

    async function evidenceUrl(path) {
      if (!path || !String(path).startsWith('storage:')) {
        return path || '';
      }

      const objectPath = String(path).slice('storage:'.length);

      const result = await sb.storage
        .from('parking-private')
        .createSignedUrl(objectPath, 900);

      return result.error ? '' : result.data.signedUrl;
    }


    // Reduce rate-limit bursts by signing private evidence in sequential batches.
    async function evidenceUrls(paths) {
      const urls = new Map();
      const unique = [...new Set((paths || []).filter(Boolean))];
      const privatePaths = [];
      unique.forEach(path => {
        if (!String(path).startsWith('storage:')) {
          urls.set(path, path);
        } else {
          privatePaths.push([path, String(path).slice('storage:'.length)]);
        }
      });
      const storage = sb.storage.from('parking-private');
      const batchSize = 20;
      for (let start = 0; start < privatePaths.length; start += batchSize) {
        const batch = privatePaths.slice(start, start + batchSize);
        const objectPaths = batch.map(([, objectPath]) => objectPath);
        const result = await storage.createSignedUrls(objectPaths, 900);
        batch.forEach(([originalPath, objectPath], index) => {
          const item = result.error ? null : result.data?.[index];
          urls.set(originalPath, item && !item.error && item.path === objectPath
            ? item.signedUrl || '' : '');
        });
      }
      return urls;
    }

    // Digest cache is local to this session and stores only opaque private keys,
    // never signed URLs or image bytes.
    const uploadedDigests = new Map();

    async function uploadPhoto(payload) {
      const boot = await appBootstrap();
      const { blob, mime } = dataUrlBlob(payload.dataUrl);

      if (blob.size > 10 * 1024 * 1024) {
        throw new Error(
          'La fotografía supera el máximo de 10 MB.'
        );
      }

      const extension =
        mime === 'image/png'
          ? 'png'
          : mime === 'image/webp'
            ? 'webp'
            : 'jpg';

      const objectPath =
        `${boot.communityId}/pending/` +
        `${crypto.randomUUID()}.${extension}`;

      const rawBytes=new Uint8Array(await blob.arrayBuffer());
      const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',rawBytes));
      const sha256=[...digest].map(x=>x.toString(16).padStart(2,'0')).join('');

      const result = await sb.storage
        .from('parking-private')
        .upload(
          objectPath,
          blob,
          {
            contentType: mime,
            upsert: false
          }
        );

      if (result.error) {
        throw result.error;
      }

      uploadedDigests.set(objectPath,sha256);
      return {
        url: `storage:${objectPath}`,
        sha256
      };
    }

    async function registerEvidence(
      photoPath,
      incidentId = null,
      followupId = null,
      expectedCount = null
    ) {
      if (!photoPath?.startsWith('storage:')) {
        return;
      }

      const boot = await appBootstrap();
      const user = await sessionUser();

      const objectPath=photoPath.slice('storage:'.length);
      const sha256=uploadedDigests.get(objectPath);
      if(!sha256||!Number.isInteger(expectedCount)||
         expectedCount<1||expectedCount>5||
         !objectPath.startsWith(boot.communityId+'/pending/'))
        throw new Error('Evidence digest or expected photo count missing');
      const row = {
        community_id: boot.communityId,
        incident_id: incidentId,
        followup_id: followupId,
        object_path: objectPath,
        sha256,
        created_by: boot.user.IsRoot ? null : user.id,
        metadata: {
          source: 'SUPABASE_FRONTEND',
          expected_count: expectedCount
        }
      };

      unwrap(
        await sb
          .from('file_objects')
          .insert(row)
      );
    }

    return {
      evidenceUrl,
      evidenceUrls,
      uploadPhoto,
      registerEvidence
    };
  };
})();
