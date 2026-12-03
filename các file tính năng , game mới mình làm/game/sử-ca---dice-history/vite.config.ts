import path from 'path';
import fs from 'fs';
import https from 'https';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

function downloadFile(url: string, dest: string): Promise<void> {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      if (res.statusCode && res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return downloadFile(res.headers.location, dest).then(resolve).catch(reject);
      }
      
      if (res.statusCode !== 200) {
        return reject(new Error(`Failed to download: Status code ${res.statusCode}`));
      }

      const file = fs.createWriteStream(dest);
      res.pipe(file);
      file.on('finish', () => {
        file.close();
        resolve();
      });
      file.on('error', (err) => {
        fs.unlink(dest, () => {});
        reject(err);
      });
    }).on('error', reject);
  });
}

function downloadGoogleDriveFile(id: string, dest: string): Promise<void> {
  const url = `https://docs.google.com/uc?export=download&id=${id}&confirm=t`;
  return downloadFile(url, dest);
}

export default defineConfig(async ({ mode }) => {
    const env = loadEnv(mode, '.', '');
    
    // Ensure public folder exists
    const publicDir = path.resolve(__dirname, 'public');
    if (!fs.existsSync(publicDir)) {
      fs.mkdirSync(publicDir, { recursive: true });
    }
    
    const targetFile = path.join(publicDir, 'bg-music.mp3');
    if (!fs.existsSync(targetFile)) {
      console.log("Downloading background music on initialization...");
      try {
        await downloadGoogleDriveFile('15CdkkFXD7xk_1JxSTnp0XfugjkDWobUy', targetFile);
        console.log("Background music downloaded successfully!");
      } catch (err) {
        console.error("Failed to download bg-music.mp3:", err);
      }
    } else {
      console.log("Background music already loaded locally.");
    }

    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      plugins: [react()],
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
