import test from 'node:test';import assert from 'node:assert/strict';
import {redactText,normalize} from '../packages/core/src/index.ts';
test('obvious credentials are redacted before extraction or storage',()=>{
 const raw='API_KEY=abc123secret\nAuthorization: Bearer super-secret-token\npassword: hunter2';
 const clean=redactText(raw);
 assert.doesNotMatch(clean,/abc123secret|super-secret-token|hunter2/);
 assert.equal(normalize('generic',[{id:'1',role:'user',text:raw}])[0].text,clean);
});
