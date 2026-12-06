import {defineConfig} from 'vite';
import {viteSingleFile} from 'vite-plugin-singlefile';
export default defineConfig({root:'widget',plugins:[viteSingleFile()],build:{outDir:'../dist-widget',emptyOutDir:true}});
