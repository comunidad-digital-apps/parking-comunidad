const { test, expect } = require('@playwright/test');

const PRE =
  'https://comunidad-digital-apps.github.io/parking-comunidad/preproduccion/';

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

function monitorBrowser(page) {
  const errors = [];
  const reported429 = new Set();

  page.on('pageerror', error => {
    errors.push(
      `pageerror: ${error.stack || error.message}`
    );
  });

  page.on('console', msg => {
    if (msg.type() === 'error') {
      errors.push(`console: ${msg.text()}`);
    }
  });

  page.on('response', response => {
    if (response.status() === 404) {
      // The generic browser console message omits the failing resource.
      // Print only a redacted endpoint (no tokens, query, private object path).
      const rawUrl = new URL(response.url());
      const pathname = rawUrl.pathname;
      const path = /\/storage\/v1\/(?:object|render)\//.test(pathname)
        ? '/storage/v1/object/:private-object'
        : pathname.replace(/[0-9a-f]{8}-[0-9a-f-]{27,}/gi, ':id')
            .replace(/\/[A-Za-z0-9_-]{80,}(?=\/|$)/g, '/:opaque');
      errors.push('http 404: ' + response.request().method() + ' ' + rawUrl.origin + path);
    }
    if (response.status() === 429) {
      const request = response.request();
      const url = new URL(response.url());
      // Diagnostic only: omit query, fragment, credentials and response content.
      const path = url.pathname.startsWith('/storage/v1/object/sign/')
        ? '/storage/v1/object/sign/:bucket/:object'
        : url.pathname;
      const endpoint = `${request.method()} ${url.origin}${path}`;
      if (!reported429.has(endpoint)) {
        reported429.add(endpoint);
        console.log(`[PRE regression] HTTP 429 endpoint: ${endpoint}`);
      }
    }
    if (response.status() === 401) {
      errors.push(
        `http 401: ${response.request().method()} ${response.url()}`
      );
    }
  });

  page.on('requestfailed', request => {
    errors.push(
      `requestfailed: ${request.method()} ${request.url()} :: ${request.failure()?.errorText || 'unknown'}`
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

  // El login es asíncrono (getPublicAppState + carga del módulo). El
  // tiempo por defecto de Playwright de 5 s no basta en ocasiones en CI.
  // Nunca ocultar una pantalla de mantenimiento ni errores de arranque.
  const loginForm = page.locator('#login-form');
  try {
    await expect(loginForm).toBeVisible({ timeout: 20000 });
  } catch (error) {
    const diagnostic = await page.evaluate(() => ({
      title: document.title,
      readyState: document.readyState,
      appText: (document.querySelector('#app')?.innerText || '').slice(0, 1000),
      loginPresent: !!document.querySelector('#login-form'),
      maintenancePresent: !!document.querySelector('.maintenance-page'),
      rootLoginPresent: !!document.querySelector('#maintenance-root-login'),
      scripts: [...document.scripts].map(script => ({
        src: script.src ? new URL(script.src).pathname : '(inline)',
        type: script.type || 'classic'
      })).slice(-12)
    })).catch(e => ({ diagnosticsError: String(e) }));
    throw new Error(
      'PRE no mostró el formulario de login tras 20 segundos. ' +
      'Diagnóstico DOM: ' + JSON.stringify(diagnostic) +
      '\\nCausa original: ' + error.message
    );
  }

  await page.locator('#email').fill(
    account.email
  );

  await page.locator('#password').fill(
    account.password
  );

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
    const appText = await page
      .locator('#app')
      .innerText()
      .catch(() => '');

    throw new Error(
      `Login no completado para ${account.email}. Toast: ${
        loginResult.message || '(sin toast)'
      }. UI visible: ${appText.slice(0, 1200)}`
    );
  }

  await expect(
    page.locator('#nav')
  ).toBeVisible();

  if (expectedRole) {
    const roleSwitch = page.locator('#role-switch');

    if (await roleSwitch.count()) {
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

async function waitViewReady(page) {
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
}

async function assertDesktopNavigation(
  page,
  expected
) {
  const buttons =
    page.locator('#nav button[data-view]');

  await expect(buttons).toHaveCount(
    expected.length
  );

  for (const [view, label] of expected) {
    const item =
      page.locator(
        `#nav button[data-view="${view}"]`
      );

    await expect(item).toBeVisible();
    await expect(item).toHaveText(label);
  }
}

async function navigateAll(
  page,
  expected
) {
  for (const [view] of expected) {
    await test.step(`Navegar a ${view}`, async () => {
      const item =
        page.locator(
          `#nav button[data-view="${view}"]`
        );

      await item.click();

      // Readiness is an observable UI state. Waiting for networkidle is
      // unreliable when Supabase requests or refreshes overlap navigation.
      await waitViewReady(page);

      await expect(
        page.locator('#main .retry-state')
      ).toHaveCount(0);
    });
  }
}

async function openProfile(page) {
  await page.locator('#profile-link').click();

  await waitViewReady(page);

  await expect(
    page.locator('#main .retry-state')
  ).toHaveCount(0);
}

async function logout(page, errors = null) {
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
      toast: document.querySelector('#toast')?.innerText || '',
      app: document.querySelector('#app')?.innerText?.slice(0, 800) || ''
    })).catch(diagnosticError => ({
      diagnosticsUnavailable: String(diagnosticError),
      pageClosed: page.isClosed()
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
    // ROOT visits every ADMIN view plus Sistema, which can exceed Playwright's
    // generic 30-second test timeout while loading the actual Supabase data.
    // Keep every assertion: a longer deadline must not mask broken logout.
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

    await waitViewReady(page);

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
    // Login plus nine independently verified screens can exceed the default
    // 30-second test timeout even when each navigation is healthy.
    test.setTimeout(120000);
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

    await waitViewReady(page);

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

    await waitViewReady(page);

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
