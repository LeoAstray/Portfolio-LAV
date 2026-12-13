const { defineConfig } = require('@playwright/test');

const baseURL = 'http://127.0.0.1:8000';
const python = process.platform === 'win32' ? 'python' : 'python3';
// Varios navegadores solicitan los módulos a la vez. La cola predeterminada
// de Python 3.8 puede rechazar conexiones antes de servir los archivos.
const server = [
  'from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler',
  'ThreadingHTTPServer.request_queue_size = 128',
  "ThreadingHTTPServer(('127.0.0.1', 8000), SimpleHTTPRequestHandler).serve_forever()",
].join('; ');

module.exports = defineConfig({
  testDir: './tests',
  use: { baseURL },
  workers: 3,
  projects: [
    { name: 'chrome', use: { channel: 'chrome' } },
    { name: 'firefox', use: { browserName: 'firefox' } },
    { name: 'webkit', use: { browserName: 'webkit' } },
    { name: 'edge', use: { channel: 'msedge' } },
  ],
  webServer: {
    command: `${python} -c "${server}"`,
    url: baseURL,
    stderr: 'ignore',
  },
});
