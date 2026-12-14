import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../../assets/css/app.css', import.meta.url), 'utf8');
const management = readFileSync(new URL('../../assets/js/admin/management.js', import.meta.url), 'utf8');

test('mobile filtered rows are hidden despite the admin card display overrides', () => {
  assert.match(management, /tr\.classList\.toggle\('hide'/);
  assert.match(css, /@media\(max-width:720px\)\s*\{\s*body:has\(#mobile-nav\) \.responsive-data-table tbody tr\.hide:not\(:root\)\s*\{\s*display:none!important;/);
  const mobileCards = css.indexOf('.responsive-data-table tr:not(.table-group-row){display:block!important;');
  const hideOverride = css.lastIndexOf('body:has(#mobile-nav) .responsive-data-table tbody tr.hide:not(:root)');
  assert.ok(mobileCards !== -1 && hideOverride > mobileCards, 'hide override must follow mobile card layout');
});
