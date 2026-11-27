import {defineConfig} from 'vite';
export default defineConfig({base:'./',build:{chunkSizeWarningLimit:2000},server:{host:'127.0.0.1',watch:{usePolling:true,interval:300,ignored:['**/source-assets/**','**/docs/**','**/.git/**']}}});
