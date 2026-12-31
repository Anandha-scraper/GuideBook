import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classify, fromGit } from './classify-deploy.mjs';
const none = { sql:false, functions:false, web:false };
const all = { sql:true, functions:true, web:true };
test('UI/Route Handlers deploy only App Hosting', () => assert.deepEqual(classify(['apps/web/app/api/route.ts']),{...none,web:true}));
test('background code deploys only functions', () => assert.deepEqual(classify(['functions/src/sync.ts']),{...none,functions:true}));
test('both changed deploy both', () => assert.deepEqual(classify(['apps/web/public/brand/logo.svg','functions/src/index.ts']),{...none,web:true,functions:true}));
test('schema and shared changes deploy all dependents', () => {
  for(const path of ['dataconnect/schema/schema.gql','packages/shared/src/types.ts','package-lock.json','firebase.json','.github/workflows/release.yml','scripts/smoke.mjs']) assert.deepEqual(classify([path]),all);
});
test('docs and tests do not deploy', () => assert.deepEqual(classify(['README.md','docs/plan.md','tests/e2e/role.spec.ts','functions/tests/sync.test.ts','apps/web/components/card.test.tsx']),none));
test('empty diff skips', () => assert.deepEqual(classify([]),none));
test('unknown file conservatively deploys all', () => assert.deepEqual(classify(['new-framework-config.yaml']),all));
test('untrusted baseline conservatively deploys all', () => assert.deepEqual(classify(['README.md'],false),all));
test('absent, invalid baseline, and forced recovery deploy all', () => {
  assert.deepEqual(fromGit('', 'a'.repeat(40)),all);
  assert.deepEqual(fromGit('bad','invalid'),all);
  assert.deepEqual(fromGit('a'.repeat(40),'b'.repeat(40),true),all);
});
