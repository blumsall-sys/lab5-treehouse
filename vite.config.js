import {defineConfig} from 'vite';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
const contentVersion=createHash('sha256');
for(const name of ['world','projects','dialogue','runtime'])contentVersion.update(readFileSync(new URL(`./public/content/${name}.json`,import.meta.url)));
export default defineConfig({base:'./',define:{__CONTENT_VERSION__:JSON.stringify(contentVersion.digest('hex').slice(0,16))},build:{chunkSizeWarningLimit:2000},server:{host:'127.0.0.1',watch:{usePolling:true,interval:300,ignored:['**/source-assets/**','**/docs/**','**/.git/**']}}});
