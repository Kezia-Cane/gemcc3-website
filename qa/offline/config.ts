import {defineConfig} from '@playwright/test';
export default defineConfig({testDir:'.',workers:2,timeout:45000,use:{channel:'chrome',baseURL:'http://127.0.0.1:4173'}});
