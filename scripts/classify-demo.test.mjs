import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classifyDemo, fromGit } from './classify-demo.mjs';
test('demo/shared/workflow changes select Hosting',()=>{for(const path of ['apps/demo/app/page.tsx','apps/web/components/charts.tsx','apps/web/public/brand/logo.svg','apps/web/app/globals.css','apps/web/lib/demo-activity.ts','packages/demo-data/src/fixtures.ts','packages/shared/src/index.ts','.github/workflows/deploy.yml','firebase.demo.json','package-lock.json','new.config'])assert.equal(classifyDemo([path]),true,path);});
test('backend, docs and tests never activate a demo or paid backend release',()=>assert.equal(classifyDemo(['apps/web/app/api/session/route.ts','apps/web/lib/server/firebase.ts','functions/src/index.ts','dataconnect/schema/schema.gql','packages/sql-admin/index.js','docs/RELEASE.md','tests/demo/demo.spec.ts','apps/demo/lib/state.test.ts','README.md']),false));
test('empty diff skips and untrusted baseline rebuilds Hosting only',()=>{assert.equal(classifyDemo([]),false);assert.equal(classifyDemo(['README.md'],false),true);assert.equal(fromGit('', 'a'.repeat(40)),true);assert.equal(fromGit('bad','invalid'),true);});
