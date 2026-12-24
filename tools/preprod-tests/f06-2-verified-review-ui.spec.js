// F06.2 browser integration: real PRE bundle + synthetic service responses.
// No credentials, real Supabase, remote navigation or persistent data writes.
const { test, expect } = require('@playwright/test');
const { readFileSync } = require('node:fs');
const BUNDLE = readFileSync('assets/js/app.bundle.js', 'utf8');

const ELIGIBLE = {
  ID_Incidencia: 'fixture-owner-temporary-1',
  MatriculaInfraccion: 'F062TST',
  Estado: 'Abierta',
  Tipo: 'Matrícula no registrada',
  RegularizacionDisponible: true,
  RegularizacionEstadoConsulta: 'VERIFICADO',
  RegularizacionMotivo: 'Regularización acreditada por el propietario',
  FechaCierre: null,
  MergedIntoIncidentId: null
};

test.beforeEach(async ({ page }) => {
  // All HTML is served by Playwright, never from GitHub Pages or Supabase.
  await page.route('**/*', route => route.abort('blockedbyclient'));
  await page.route('http://parking.test/', route => route.fulfill({
    status: 200,
    contentType: 'text/html',
    body: '<!doctype html><html lang="es"><head><meta charset="utf-8"></head><body><main id="main"></main></body></html>'
  }));
  await page.goto('http://parking.test/', { waitUntil: 'domcontentloaded' });
  await page.evaluate(source => {
    window.WEB_APP_URL = 'http://parking.test/';
    window.EXTERNAL_SCANNER_URL = 'http://parking.test/scanner/';
    localStorage.setItem('parking_language','es');
    const installFixtures = () => {
      state.token = 'synthetic-only-not-a-real-token';
      state.user = {Rol:'ADMIN', IsRoot:false, CanConfigure:true};
      state.cache.bootstrap = {settings:{
        IncidenciaPlazoPropuestaActiva:'true',
        IncidenciaAutoRegularizacionQRActiva:'false',
        IncidenciaAutoRegularizacionVehiculoActiva:'false'
      }};
      window.__f062 = {
        calls:[], navigation:[], errors:[], rows:[],
        fail:false, invalidPayload:false,
        setRole(role) {
          state.user = {Rol:role==='ROOT'?'ADMIN':role, IsRoot:role==='ROOT'};
        },
        setEnabled(value) {
          state.cache.bootstrap.settings.IncidenciaPlazoPropuestaActiva=String(value);
        },
        async render() { return consistencyReviewView(); },
        focus() { return state.cache.incidentFocus; }
      };
      call = async action => {
        window.__f062.calls.push(action);
        if (action === 'consistencyReport') {
          return { errors:0, warnings:0, items:[] };
        }
        if (action === 'listIncidentsPayload') {
          if (window.__f062.fail) throw new Error('RPC unavailable in synthetic fixture');
          if (window.__f062.invalidPayload) return {wrongShape:true};
          return { rows:window.__f062.rows };
        }
        throw new Error('Unexpected non-read-only action: '+action);
      };
      go = view => window.__f062.navigation.push({
        view, incidentFocus:state.cache.incidentFocus
      });
      err = error => window.__f062.errors.push(String(error?.message||error));
    };
    // Same lexical-scope evaluation strategy as the repo's i18n browser suite.
    eval(source + '\n(' + installFixtures.toString() + ')();');
  }, BUNDLE);
});

test('ADMIN renders only verified owner evidence, then navigates to existing incident detail', async ({page}) => {
  const rows = [
    ELIGIBLE,
    { ...ELIGIBLE, ID_Incidencia:'unverified', RegularizacionDisponible:false },
    { ...ELIGIBLE, ID_Incidencia:'rpc-down', RegularizacionEstadoConsulta:'NO_DISPONIBLE' },
    { ...ELIGIBLE, ID_Incidencia:'closed', Estado:'Cerrada' },
    { ...ELIGIBLE, ID_Incidencia:'merged', MergedIntoIncidentId:'original' },
    { ...ELIGIBLE, ID_Incidencia:'wrong-type', Tipo:'QR no disponible' },
    { ...ELIGIBLE, ID_Incidencia:'has-close-date', FechaCierre:'2026-12-01T10:00:00Z' }
  ];
  await page.evaluate(rows => { window.__f062.rows=rows; return window.__f062.render(); }, rows);
  const review = page.locator('#review-regularization');
  await expect(review).toBeVisible();
  await expect(review.locator('.review-regularization-case')).toHaveCount(1);
  await expect(review).toContainText('F062TST');
  await expect(review).toContainText('Regularización acreditada por el propietario');
  // A failed row reports a warning but does not make that row eligible.
  await expect(review.locator('#review-regularization-status')).toContainText(/no pudieron verificarse/i);
  await review.locator('.review-regularization-case').click();
  expect(await page.evaluate(() => ({
    nav:window.__f062.navigation,
    calls:window.__f062.calls,
    focused:window.__f062.focus()
  }))).toEqual({
    nav:[{view:'incidents', incidentFocus:ELIGIBLE.ID_Incidencia}],
    calls:['consistencyReport','listIncidentsPayload'],
    focused:ELIGIBLE.ID_Incidencia
  });
});

test('ROOT in UI ADMIN role sees the same verified proposal', async ({page}) => {
  await page.evaluate(row => {
    window.__f062.setRole('ROOT');
    window.__f062.rows=[row];
    return window.__f062.render();
  }, ELIGIBLE);
  await expect(page.locator('.review-regularization-case')).toHaveCount(1);
  await page.locator('.review-regularization-case').click();
  expect(await page.evaluate(() => window.__f062.navigation))
    .toEqual([{view:'incidents',incidentFocus:ELIGIBLE.ID_Incidencia}]);
});

for (const role of ['CONTROL','PROPIETARIO']) {
  test(role+' cannot read or open review proposals through the view', async ({page}) => {
    const actual=await page.evaluate(async ({row,role}) => {
      window.__f062.setRole(role);
      window.__f062.rows=[row];
      await window.__f062.render();
      return {errors:window.__f062.errors,calls:window.__f062.calls,
        nav:window.__f062.navigation};
    }, {row:ELIGIBLE,role});
    expect(actual.errors.join(' ')).toMatch(/ADMIN|ROOT/);
    expect(actual.calls).toEqual([]);
    expect(actual.nav).toEqual([]);
    await expect(page.locator('.review-regularization-case')).toHaveCount(0);
  });
}

test('disabled proposal switch blocks incident loading even if a candidate exists',async ({page}) => {
  await page.evaluate(row => {
    window.__f062.setEnabled(false);
    window.__f062.rows=[row];
    return window.__f062.render();
  }, ELIGIBLE);
  await expect(page.locator('#review-regularization')).toContainText(/Desactivado/);
  await expect(page.locator('.review-regularization-case')).toHaveCount(0);
  expect(await page.evaluate(()=>window.__f062.calls)).toEqual(['consistencyReport']);
});

test('RPC error, unavailable eligibility and invalid payload fail closed',async ({page}) => {
  await page.evaluate(async row => {
    window.__f062.rows=[{...row,RegularizacionEstadoConsulta:'NO_DISPONIBLE'}];
    await window.__f062.render();
  },ELIGIBLE);
  await expect(page.locator('.review-regularization-case')).toHaveCount(0);
  await expect(page.locator('#review-regularization-status')).toContainText(/no pudieron verificarse/i);
  await page.evaluate(async ()=>{
    window.__f062.fail=true;
    await window.__f062.render();
  });
  await expect(page.locator('.review-regularization-case')).toHaveCount(0);
  await expect(page.locator('#review-regularization-status')).toContainText(/No se pudo consultar/i);
  await page.evaluate(async ()=>{
    window.__f062.fail=false;
    window.__f062.invalidPayload=true;
    await window.__f062.render();
  });
  await expect(page.locator('.review-regularization-case')).toHaveCount(0);
  await expect(page.locator('#review-regularization-status')).toContainText(/No se pudo consultar/i);
  expect(await page.evaluate(()=>window.__f062.navigation)).toEqual([]);
});

test('refresh updates proposals and untrusted plate is rendered as text', async ({page}) => {
  await page.evaluate(async row => {
    window.__f062.rows=[{...row, MatriculaInfraccion:'<img src=x onerror=alert(1)>'}];
    await window.__f062.render();
  },ELIGIBLE);
  await expect(page.locator('.review-regularization-case')).toHaveCount(1);
  await expect(page.locator('#review-regularization img')).toHaveCount(0);
  await expect(page.locator('#review-regularization')).toContainText('<img src=x onerror=alert(1)>');
  await page.evaluate(()=>{window.__f062.rows=[];});
  await page.locator('#review-refresh').click();
  await expect(page.locator('.review-regularization-case')).toHaveCount(0);
  await expect(page.locator('#review-regularization-status')).toContainText(/0 propuesta/);
  expect(await page.evaluate(()=>window.__f062.calls)).toEqual([
    'consistencyReport','listIncidentsPayload','consistencyReport','listIncidentsPayload'
  ]);
});
