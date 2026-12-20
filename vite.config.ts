import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';
import {defineConfig} from 'vite';

// The Google Web client ID is public (it ships in every Google sign-in page), so it is read
// from api-keys.env at build time. The Gemini key in that file is never exposed to the browser.
function readGoogleWebClientId(): string {
  const file = path.resolve(__dirname, 'api-keys.env');
  if (!fs.existsSync(file)) return '';
  return (dotenv.parse(fs.readFileSync(file)).GOOGLE_WEB_CLIENT_ID || '').trim();
}

export default defineConfig(() => {
  return {
    define: {
      'import.meta.env.VITE_GOOGLE_WEB_CLIENT_ID': JSON.stringify(readGoogleWebClientId()),
    },
    plugins: [react(), tailwindcss()],
    build: {
      target: ['es2020', 'chrome87', 'safari14'],
      cssTarget: ['chrome87', 'safari14'],
      sourcemap: false,
      reportCompressedSize: false,
      chunkSizeWarningLimit: 1500,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (!id.includes('node_modules')) return undefined;
            if (id.includes('/three/') || id.includes('/@react-three/') || id.includes('/three-stdlib/')) return 'vendor-3d';
            if (id.includes('/firebase/') || id.includes('/@firebase/')) return 'vendor-firebase';
            if (id.includes('/recharts/') || id.includes('/d3-') || id.includes('/d3/')) return 'vendor-charts';
            if (id.includes('/docx/') || id.includes('/jspdf/') || id.includes('/html2canvas/') || id.includes('/mammoth/')) return 'vendor-docs';
            if (id.includes('/katex/') || id.includes('/konva/') || id.includes('/react-konva/')) return 'vendor-math-canvas';
            if (id.includes('/hls.js/')) return 'vendor-media';
            return undefined;
          },
        },
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // The dev server is reachable on the local network (phone testing), so secrets and
      // non-web project files must never be served: Vite only blocks ".env*" by default.
      fs: {
        deny: [
          '.env', '.env.*', '*.{crt,pem}', '**/.git/**',
          'api-keys.env', '**/api-keys.env', '**/api-keys/**', 'firebase-admin-key.json', '**/firebase-admin-key.json',
          '**/keystore.properties', '**/local.properties', '*.jks', '**/*.jks', '*.keystore', '**/*.keystore',
          '**/android/**', '**/desktop/**', '**/scripts/**', '**/release/**',
          'server.ts', '**/server.ts', '**/src/server/**',
        ],
      },
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      allowedHosts: true as const,
      hmr: process.env.DISABLE_HMR !== 'true',
      ...(process.env.DISABLE_HMR === 'true' ? { ws: false as const } : {}),
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
