import {defineConfig} from '@playwright/test';
export default defineConfig({testDir:'test/e2e',workers:1,use:{channel:'chrome',headless:true,viewport:{width:1440,height:900}},reporter:'list'});
