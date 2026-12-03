import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { ShareStore } from './server/shareStore';
import type { CreateShareInput } from './src/core/types';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '256kb' }));

  const store = new ShareStore({
    persistPath: path.resolve(__dirname, '.data', 'shares.json'),
    seedExamples: true,
  });

  // Create a new share code (always immutable, never overwrites an existing code)
  app.post('/api/shares', (req, res) => {
    const body = (req.body ?? {}) as Partial<CreateShareInput>;
    const result = store.create({
      title: body.title ?? '',
      content: typeof body.content === 'string' ? body.content : '',
      mode: body.mode === 'allow-copy' ? 'allow-copy' : 'read-only',
      ttlMinutes: (body.ttlMinutes as CreateShareInput['ttlMinutes']) ?? 1440,
      sourceCode: body.sourceCode,
    });

    if (!result.ok) {
      res.status(400).json(result);
      return;
    }

    res.status(201).json(result);
  });

  // Retrieve a share by its 6-character short code
  app.get('/api/shares/:code', (req, res) => {
    const result = store.getByCode(req.params.code);

    if (!result.ok) {
      const status =
        result.errorCode === 'INVALID_CODE'
          ? 400
          : result.errorCode === 'EXPIRED'
            ? 410
            : 404;
      res.status(status).json(result);
      return;
    }

    res.status(200).json(result);
  });

  if (!IS_PROD) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`QuickShare server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start QuickShare server:', err);
  process.exit(1);
});
