const { defineConfig } = require('@playwright/test');

const baseURL = 'http://127.0.0.1:8000';
const python = process.platform === 'win32' ? 'python' : 'python3';

module.exports = defineConfig({
  testDir: './tests',
  use: { baseURL, channel: 'chrome' },
  webServer: {
    command: `${python} -m http.server 8000 --bind 127.0.0.1`,
    url: baseURL,
    stderr: 'ignore',
  },
});
