import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, type Plugin } from 'vite';

/**
 * Mounts the exact Vercel `/api/*` TypeScript route handlers onto Vite's dev middleware
 * so local development runs identically to Vercel Fluid Compute production.
 */
function bhaiRecoApiMiddleware(): Plugin {
  return {
    name: 'bhaireco-api-dev-middleware',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const rawUrl = req.url ?? '';
        const pathname = rawUrl.split('?')[0];
        if (!pathname.startsWith('/api/')) return next();

        const routeMap: Record<string, string> = {
          '/api/health': '/api/health.ts',
          '/api/movies': '/api/movies.ts',
          '/api/poster': '/api/poster.ts',
          '/api/upcoming': '/api/upcoming.ts',
        };

        const targetModule = routeMap[pathname];
        if (!targetModule) return next();

        try {
          const mod = await server.ssrLoadModule(targetModule);
          const method = (req.method ?? 'GET').toUpperCase();
          const handler = mod[method] as ((r: Request) => Promise<Response>) | undefined;
          if (!handler) {
            res.statusCode = 405;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ ok: false, error: { code: 'METHOD_NOT_ALLOWED', message: `${method} not allowed` } }));
            return;
          }

          let body: Buffer | undefined;
          if (method !== 'GET' && method !== 'HEAD') {
            const chunks: Buffer[] = [];
            for await (const chunk of req) {
              chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
            }
            if (chunks.length > 0) body = Buffer.concat(chunks);
          }

          const webReq = new Request(`http://localhost:5173${rawUrl}`, {
            method,
            headers: req.headers as Record<string, string>,
            body: body ? new Uint8Array(body) : undefined,
          });

          const webRes = await handler(webReq);
          res.statusCode = webRes.status;
          webRes.headers.forEach((value, key) => {
            res.setHeader(key, value);
          });
          const buf = Buffer.from(await webRes.arrayBuffer());
          res.end(buf);
        } catch (err) {
          console.error('[vite-api-middleware]', err);
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ ok: false, error: { code: 'DEV_API_ERROR', message: 'Internal API middleware failure' } }));
        }
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), bhaiRecoApiMiddleware()],
});
