import {mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
const root=fileURLToPath(new URL('../',import.meta.url)),destination=join(root,'release');
mkdirSync(destination,{recursive:true});
for(const name of ['core','sdk','adapters','react'])execFileSync('npm',['pack','--workspace','@branch-conversation/'+name,'--pack-destination',destination],{cwd:root,stdio:'inherit'});
