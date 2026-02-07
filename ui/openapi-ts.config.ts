import { defineConfig } from '@hey-api/openapi-ts';

export default defineConfig({
  input: '../server/openapi.json',
  output: {
    path: './lib/api/generated',
  },
  client: '@hey-api/client-fetch',
  types: {
    enums: 'javascript',
  },
  postProcess: ['prettier'],
});
