const { test, expect } = require('@playwright/test');

// Read-only navigation regression can target PRE (default) or PRO.
// Never run mutations, incident creation, request approvals or configuration writes.
const PRE = process.env.E2E_BASE_URL ||
  'https://floresderiviera.github.io/parking-comunidad/preproduccion/';

const ACCOUNTS = {
  ROOT: {
    email: process.env.E2E_ROOT_EMAIL || '',
    password: process.env.E2E_ROOT_PASSWORD || ''
  },
  ADMIN: {
    email: process.env.E2E_ADMIN_EMAIL || '',
    password: process.env.E2E_ADMIN_PASSWORD || ''
  },
  CONTROL: {
    email: process.env.E2E_CONTROL_EMAIL || '',
    password: process.env.E2E_CONTROL_PASSWORD || ''
  },
  PROPIETARIO: {
    email: process.env.E2E_OWNER_EMAIL || '',
    password: process.env.E2E_OWNER_PASSWORD || ''
  }
};

const NAV = {
  ADMIN: [
    ['dashboard', 'Resumen'],
    ['dataReview', 'Revisión de datos'],
    ['users', 'Usuarios'],
    ['housing', 'Viviendas'],
    ['vehicles', 'Vehículos'],
    ['incidents', 'Incidencias'],
    ['requests', 'Solicitudes'],
    ['audit', 'Auditoría'],
    ['config', 'Configuración']
  ],
  CONTROL: [
    ['control', 'Control'],
    ['incidents', 'Incidencias']
  ],
  PROPIETARIO: [
    ['ownerHome', 'Inicio'],
    ['ownerHousing', 'Mis viviendas'],
    ['ownerVehicles', 'Mis vehículos'],
    ['ownerIncidents', 'Mis incidencias'],
    ['ownerRequests', 'Mis solicitudes']
  ]
};

// A failed live E2E must never print user emails, page data, URL parameters or tokens.
// Keep only static test phases and coarse HTTP resource categories for GitHub status.
const SAFE_E2E_PHASE = new WeakMap();
function markE2ePhase(page, phase) { SAFE_E2E_PHASE.set(page, phase); }
function e2eResourceKind(input) {
  try {
    const path = new URL(input).pathname;
    if(path.startsWith('/auth/v1/'))return 'AUTH';
    if(path.startsWith('/rest/v1/rpc/'))return 'RPC';
    if(path.startsWith('/rest/v1/'))return 'REST';
    if(path.startsWith('/storage/v1/'))return 'STORAGE';
    return 'PAGE_OR_ASSET';
  } catch {return 'UNKNOWN';}
}
test.afterEach(async ({page}, info) => {
  if(info.status===info.expectedStatus)return;
  const title=info.titlePath().join(' ');
  const role=['ROOT','ADMIN','CONTROL','PROPIETARIO'].find(r=>title.includes('· '+r))||'UNKNOWN';
  const env=process.env.E2E_BASE_URL?.includes('/preproduccion/')?'PRE':'PRO';
  const stage=SAFE_E2E_PHASE.get(page)||'NOT_STARTED';
  const errorName=String(info.error?.name||'');
  const kind=/Timeout/i.test(errorName)?'TIMEOUT':/Assertion/i.test(errorName)?'ASSERTION':'OTHER';
  let dom={};
  try {
    dom=await page.evaluate(() => ({
      login:!!document.querySelector('#login-form'),
      logout:!!document.querySelector('#logout'),
      nav:!!document.querySelector('#nav'),
      main:!!document.querySelector('#main'),
      loading:!!document.querySelector('#main .loading-state'),
      retry:!!document.querySelector('#main .retry-state'),
      review:!!document.querySelector('#review-regularization'),
      situation:!!document.querySelector('#root-maint-situation'),
      cause:!!document.querySelector('#root-maint-cause')
    }));
  }catch {dom={unavailable:true};}
  // Whitelisted, content-free diagnostic for both GitHub Actions and humans.
  console.log('PARKING_AUTH_PARITY_DIAG='+JSON.stringify({env,role,stage,kind,dom}));
});

function monitorBrowser(page) {
  const errors = [];
  const reported429 = new Set();

  page.on('pageerror', error => {
    errors.push('pageerror: '+(error.name==='TypeError'?'TypeError':'JavaScriptError'));
  });

  page.on('console', msg => {
    if (msg.type() === 'error') {
      errors.push('console: browser error');
    }
  });

  page.on('response', response => {
    if (response.status() === 429) {
      const endpoint=e2eResourceKind(response.url());
      if(!reported429.has(endpoint)){
        reported429.add(endpoint);
        console.log('[Auth parity] HTTP 429 category: '+endpoint);
      }
    }
    if (response.status() === 401) {
      errors.push(
        'http 401: '+e2eResourceKind(response.url())
      );
    }
  });

  page.on('requestfailed', request => {
    errors.push(
      'requestfailed: '+e2eResourceKind(request.url())
    );
  });

  return errors;
}

function assertNoBrowserErrors(errors, phase) {
  expect(
    errors,
    `Errores de navegador en fase: ${phase}`
  ).toEqual([]);
}

async function login(page, account, expectedRole='') {
  markE2ePhase(page,'LOGIN_OPEN');
  await page.goto(PRE, {
    waitUntil: 'networkidle'
  });

  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
    localStorage.setItem(
      'parking_language',
      'es'
    );
  });

  await page.reload({
    waitUntil: 'networkidle'
  });

  markE2ePhase(page,'LOGIN_FORM');
  await expect(
    page.locator('#login-form')
  ).toBeVisible();

  await page.locator('#email').fill(
    account.email
  );

  await page.locator('#password').fill(
    account.password
  );

  markE2ePhase(page,'LOGIN_SUBMIT');
  await page
    .getByRole('button', { name: 'Entrar' })
    .click();

  const loginResult = await Promise.race([
    page.locator('#logout')
      .waitFor({
        state: 'visible',
        timeout: 15000
      })
      .then(() => ({
        type: 'success'
      })),

    page.locator('#toast')
      .waitFor({
        state: 'visible',
        timeout: 15000
      })
      .then(async () => ({
        type: 'error',
        message: await page
          .locator('#toast')
          .innerText()
          .catch(() => '')
      }))
  ]).catch(() => ({
    type: 'timeout'
  }));

  if (loginResult.type !== 'success') {
    // Never include account email, toast contents, profile or incident text in CI.
    throw new Error('Login no completado. Resultado: '+String(loginResult.type||'unknown'));

  }

  markE2ePhase(page,'LOGIN_NAV_READY');
  await expect(
    page.locator('#nav')
  ).toBeVisible();

  if (expectedRole) {
    const roleSwitch = page.locator('#role-switch');

    if (await roleSwitch.count()) {
      markE2ePhase(page,'LOGIN_ROLE_SWITCH');
      await roleSwitch.selectOption(expectedRole);

      await expect(
        roleSwitch
      ).toHaveValue(expectedRole);

      await expect(
        page.locator('#nav')
      ).toBeVisible();
    }
  }
}

async function waitViewReady(page, view='UNKNOWN') {
  try {
  await expect(
    page.locator('#main')
  ).toBeVisible();

  // A loading view has non-empty text; do not treat it as a ready view.
  await expect(
    page.locator('#main .loading-state')
  ).toHaveCount(0, { timeout: 15000 });

  await expect(
    page.locator('#main .retry-state')
  ).toHaveCount(0);

  await expect
    .poll(
      async () => {
        return page
          .locator('#main')
          .innerText()
          .catch(() => '');
      },
      {
        timeout: 15000
      }
    )
    .not.toBe('');
  } catch (cause) {
    // Preserve the failure; publish only the fixed name of the failing view.
    const retry=await page.locator('#main .retry-state').count().catch(()=>0);
    if(retry){
      const allowed=['dashboard','dataReview','users','housing','vehicles',
        'incidents','requests','audit','config','control','profile'];
      // Classify the *private* displayed error into a fixed code only.
      // Never log or persist the actual message, plate or personal details.
      const message=await page.locator('#main .retry-state p.muted')
        .first().innerText().catch(()=>'');
      const category=/PGRST202|schema cache|could not find the function/i.test(message)?'RPC_SCHEMA':
        /42P01|42703|relation .* does not exist|column .* does not exist/i.test(message)?'DB_SCHEMA':
        /42501|permission denied|forbidden|permiso denegado/i.test(message)?'PERMISSION':
        /JWT expired|invalid JWT|invalid token|authentication required/i.test(message)?'AUTH':
        /PGRST116|row not found/i.test(message)?'NOT_FOUND':
        /429|rate limit|too many requests/i.test(message)?'RATE_LIMIT':
        /Failed to fetch|NetworkError|net::ERR_/i.test(message)?'NETWORK':
        /timed out|timeout|tiempo de espera/i.test(message)?'TIMEOUT':
        /ReferenceError|TypeError|Cannot read properties/i.test(message)?'JAVASCRIPT':
        /internal server error|service unavailable/i.test(message)?'SERVER':'OTHER';
      throw new Error('E2E_VIEW_RETRY_'+(allowed.includes(view)?view:'UNKNOWN')+'_'+category);
    }
    throw cause;
  }
}

async function assertDesktopNavigation(
  page,
  expected
) {
  // Keep each *fixed, non-sensitive* navigation contract as a named JSON step.
  // This identifies the exact failed view without logging page text or users.
  const buttons =
    page.locator('#nav button[data-view]');

  await test.step('NAV_MENU_COUNT', async () => {
    await expect(buttons).toHaveCount(expected.length);
  });

  for (const [view, label] of expected) {
    const item =
      page.locator(
        `#nav button[data-view="${view}"]`
      );

    await test.step('NAV_ITEM_' + view, async () => {
      await expect(item).toBeVisible();
      await expect(item).toHaveText(label);
    });
  }
}

async function navigateAll(
  page,
  expected
) {
  for (const [view] of expected) {
    // Keep each read-only route as an independent, named Playwright step.
    // Never consider a previous view's content proof that this route rendered.
    await test.step('Vista de solo lectura: '+view,async()=>{
      const item = page.locator(
        `#nav button[data-view="${view}"]`
      );

      markE2ePhase(page,'NAV_'+view);
      await item.click();

      if(view==='dataReview'){
        markE2ePhase(page,'F062_REVIEW_PANEL');
        // This view performs more than one remote read before rendering. Wait
        // for its OWN heading and panel, not for arbitrary non-empty #main.
        await expect(page.locator('#main h1'))
          .toHaveText('Revisión de datos',{timeout:18000});
        await expect(page.locator('#main #review-regularization'))
          .toBeVisible({timeout:18000});
      }else{
        await waitViewReady(page,view);
      }

      // Keep error paths and missing/hidden F06.2 panels as genuine failures.
      await expect(page.locator('#main .retry-state')).toHaveCount(0);

      // Supabase async requests overlap navigation: networkidle is NOT an
      // application readiness condition (as already resolved in PRE tests).
    });
  }
}

async function openProfile(page) {
  markE2ePhase(page,'PROFILE');
  await page.locator('#profile-link').click();

  await waitViewReady(page,'profile');

  await expect(
    page.locator('#main .retry-state')
  ).toHaveCount(0);
}

async function logout(page, errors = null) {
  markE2ePhase(page,'LOGOUT');
  const errorCountBeforeLogout =
    Array.isArray(errors)
      ? errors.length
      : 0;

  await page.locator('#logout').click();

  try {
    await expect(
      page.locator('#login-form')
    ).toBeVisible({ timeout: 15000 });
  } catch (error) {
    const snapshot = await page.evaluate(() => ({
      loginVisible: !!document.querySelector('#login-form'),
      logoutVisible: !!document.querySelector('#logout'),
      toastVisible:!!document.querySelector('#toast')
    }));

    throw new Error(
      `Logout incompleto: ${JSON.stringify(snapshot)}\n${error.message}`
    );
  }

  await expect(
    page.locator('#logout, #nav, #main')
  ).toHaveCount(0);

  const signedOutState =
    await page.evaluate(async () => {
      const result =
        await window.parkingSupabase
          ?.auth
          ?.getSession();

      return {
        hasSession: !!result?.data?.session,
        hasStoredToken: !!localStorage.getItem('parking_token')
      };
    });

  expect(signedOutState).toEqual({
    hasSession: false,
    hasStoredToken: false
  });

  await page.waitForLoadState(
    'networkidle',
    { timeout: 5000 }
  ).catch(() => {});

  if (Array.isArray(errors)) {
    // Filter the EXACT expected residual: HTTP 401 POST /rest/v1/rpc/app_bootstrap
    // This residual is a known race condition after logout when the login page reloads
    const expectedResidualPattern = /^http 401: POST .*\/rest\/v1\/rpc\/app_bootstrap/;

    const filtered = errors.filter(message => {
      const value = String(message || '');
      return !expectedResidualPattern.test(value);
    });

    errors.splice(0, errors.length, ...filtered);
  }
}

/* =========================================================
 * ROOT
 * ========================================================= */

test.describe('PRE · ROOT', () => {
  test.skip(
    !ACCOUNTS.ROOT.email ||
    !ACCOUNTS.ROOT.password,
    'Faltan secrets E2E ROOT'
  );

  test('login, navegación ADMIN, Sistema y logout', async ({ page }) => {
    // 9 separate read-only views, plus login/profile/logout. Each view still
    // has a bounded readiness check; this is only the total test budget.
    test.setTimeout(90000);
    const errors =
      monitorBrowser(page);

    await login(
      page,
      ACCOUNTS.ROOT,
      'ADMIN'
    );

    await assertDesktopNavigation(
      page,
      NAV.ADMIN
    );

    await navigateAll(
      page,
      NAV.ADMIN
    );

    assertNoBrowserErrors(
      errors,
      'ROOT · navegación ADMIN'
    );

    await page
      .locator(
        '#nav button[data-view="config"]'
      )
      .click();

    await waitViewReady(page,'config');

    // Configuration replaces the loading view after fetching settings.
    // Wait for its actual tabset before interacting with a tab.
    await expect(
      page.locator('#main .config-tabs')
    ).toBeVisible({ timeout: 15000 });

    const systemTab =
      page.locator(
        '#main .config-tabs [data-config-tab="system"]'
      );

    // Configuration may be replaced by a late async render while Playwright
    // waits for a stable element. Retry only when the UI is genuinely replaced,
    // and require the actual System panel heading before declaring success.
    const systemHeading = page.getByRole(
      'heading',
      { name: 'Sistema' }
    ).first();

    await expect.poll(
      async () => {
        if (await systemHeading.isVisible().catch(() => false)) {
          return true;
        }
        try {
          await systemTab.click({ timeout: 2500 });
        } catch (error) {
          if (!/detached|not stable|Timeout/i.test(String(error))) {
            throw error;
          }
          return false;
        }
        return systemHeading.isVisible().catch(() => false);
      },
      {
        message: 'ROOT should open the actual Sistema panel after config rerenders',
        timeout: 20000,
        intervals: [300, 600, 1000]
      }
    ).toBe(true);

    await expect(systemHeading).toBeVisible();

    await expect(
      page.locator(
        '#main .retry-state'
      )
    ).toHaveCount(0);

    markE2ePhase(page,'ROOT_SYSTEM');
    assertNoBrowserErrors(
      errors,
      'ROOT · Sistema'
    );

    await openProfile(page);

    assertNoBrowserErrors(
      errors,
      'ROOT · perfil'
    );

    await logout(page, errors);

    assertNoBrowserErrors(
      errors,
      'ROOT · logout'
    );
  });
});

/* =========================================================
 * ADMIN
 * ========================================================= */

test.describe('PRE · ADMIN', () => {
  test.skip(
    !ACCOUNTS.ADMIN.email ||
    !ACCOUNTS.ADMIN.password,
    'Faltan secrets E2E ADMIN'
  );

  test('navegación completa sin acceso a Sistema', async ({ page }) => {
    test.setTimeout(90000);
    const errors =
      monitorBrowser(page);

    await login(
      page,
      ACCOUNTS.ADMIN,
      'ADMIN'
    );

    await assertDesktopNavigation(
      page,
      NAV.ADMIN
    );

    await navigateAll(
      page,
      NAV.ADMIN
    );

    await page
      .locator(
        '#nav button[data-view="config"]'
      )
      .click();

    await waitViewReady(page,'config');

    await expect(
      page.locator(
        '[data-config-tab="system"]'
      )
    ).toHaveCount(0);

    await openProfile(page);

    await logout(page);
  });
});

/* =========================================================
 * CONTROL
 * ========================================================= */

test.describe('PRE · CONTROL', () => {
  test.skip(
    !ACCOUNTS.CONTROL.email ||
    !ACCOUNTS.CONTROL.password,
    'Faltan secrets E2E CONTROL'
  );

  test('solo ve Control e Incidencias', async ({ page }) => {
    const errors =
      monitorBrowser(page);

    await login(
      page,
      ACCOUNTS.CONTROL,
      'CONTROL'
    );

    await assertDesktopNavigation(
      page,
      NAV.CONTROL
    );

    await navigateAll(
      page,
      NAV.CONTROL
    );

    assertNoBrowserErrors(
      errors,
      'CONTROL · navegación'
    );

    await expect(
      page.locator(
        '#nav button[data-view="config"]'
      )
    ).toHaveCount(0);

    await page
      .locator('#nav button[data-view="control"]')
      .click();

    await waitViewReady(page,'control');

    await expect(
      page.locator('#scan')
    ).toBeVisible();

    await expect(
      page.locator('#plate')
    ).toBeVisible();

    assertNoBrowserErrors(
      errors,
      'CONTROL · vista Control'
    );

    await openProfile(page);

    assertNoBrowserErrors(
      errors,
      'CONTROL · perfil'
    );

    await logout(page, errors);

    assertNoBrowserErrors(
      errors,
      'CONTROL · logout'
    );
  });
});

/* =========================================================
 * PROPIETARIO
 * ========================================================= */

test.describe('PRE · PROPIETARIO', () => {
  test.skip(
    !ACCOUNTS.PROPIETARIO.email ||
    !ACCOUNTS.PROPIETARIO.password,
    'Faltan secrets E2E PROPIETARIO'
  );

  test('navega únicamente por sus vistas', async ({ page }) => {
    const errors =
      monitorBrowser(page);

    await login(
      page,
      ACCOUNTS.PROPIETARIO,
      'PROPIETARIO'
    );

    await assertDesktopNavigation(
      page,
      NAV.PROPIETARIO
    );

    await navigateAll(
      page,
      NAV.PROPIETARIO
    );

    assertNoBrowserErrors(
      errors,
      'PROPIETARIO · navegación'
    );

    await expect(
      page.locator(
        '#nav button[data-view="config"]'
      )
    ).toHaveCount(0);

    await expect(
      page.locator(
        '#nav button[data-view="control"]'
      )
    ).toHaveCount(0);

    await openProfile(page);

    assertNoBrowserErrors(
      errors,
      'PROPIETARIO · perfil'
    );

    await logout(page, errors);

    assertNoBrowserErrors(
      errors,
      'PROPIETARIO · logout'
    );
  });
});
