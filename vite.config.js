import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';

function saveIntroVideoPlugin() {
  return {
    name: 'save-intro-video',
    configureServer(server) {
      server.middlewares.use('/__save-video', (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end('Method Not Allowed');
          return;
        }
        const chunks = [];
        req.on('data', (chunk) => chunks.push(chunk));
        req.on('end', () => {
          const buf = Buffer.concat(chunks);
          const outPath = path.resolve('d:/BaiHTTQT/Smart_Enterprise_3D_Intro.webm');
          fs.writeFileSync(outPath, buf);
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ ok: true, path: outPath, bytes: buf.length }));
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [saveIntroVideoPlugin()],
  server: {
    host: '127.0.0.1',
    port: 5173,
    watch: {
      ignored: ['**/lab-iis-nginx/**', '**/*.zip', '**/*.pptx', '**/.zalo-bot.json', '**/*.webm', '**/*.mp4'],
    },
  },
});
