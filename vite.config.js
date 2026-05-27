import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'fs'
import path from 'path'

// Custom local API simulation plugin to emulate Vercel Serverless Functions locally
const localApiPlugin = () => ({
  name: 'local-api-simulation',
  configureServer(server) {
    // Read and parse .env.local manually to populate process.env in Node
    try {
      const envPath = path.resolve(process.cwd(), '.env.local');
      if (fs.existsSync(envPath)) {
        const envContent = fs.readFileSync(envPath, 'utf-8');
        envContent.split('\n').forEach(line => {
          const parts = line.split('=');
          if (parts.length >= 2) {
            const key = parts[0].trim();
            const val = parts.slice(1).join('=').trim().replace(/^['"]|['"]$/g, '');
            if (key) {
              process.env[key] = val;
            }
          }
        });
      }
    } catch (err) {
      console.error('Error loading .env.local in Vite config:', err);
    }

    server.middlewares.use(async (req, res, next) => {
      // Catch requests to /api/gemini
      if (req.url?.startsWith('/api/gemini')) {
        if (req.method === 'POST') {
          // Parse request body
          let body = '';
          req.on('data', chunk => {
            body += chunk;
          });
          req.on('end', async () => {
            try {
              const parsedBody = body ? JSON.parse(body) : {};
              
              // Load the gemini.js handler dynamically
              const geminiHandler = await import('./api/gemini.js');
              
              // Create mock res object
              const mockRes = {
                status(code) {
                  res.statusCode = code;
                  return this;
                },
                json(data) {
                  res.setHeader('Content-Type', 'application/json');
                  res.end(JSON.stringify(data));
                  return this;
                },
                setHeader(name, value) {
                  res.setHeader(name, value);
                  return this;
                },
                end(data) {
                  res.end(data);
                  return this;
                }
              };

              const mockReq = {
                method: req.method,
                body: parsedBody,
                headers: req.headers
              };

              await geminiHandler.default(mockReq, mockRes);
            } catch (err) {
              console.error('Error in local API serverless function simulation:', err);
              res.statusCode = 500;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: 'Internal Server Error in API simulation: ' + err.message }));
            }
          });
        } else if (req.method === 'OPTIONS') {
          res.statusCode = 200;
          res.setHeader('Access-Control-Allow-Origin', '*');
          res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
          res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
          res.end();
        } else {
          res.statusCode = 405;
          res.end('Method Not Allowed');
        }
      } else {
        next();
      }
    });
  }
});

export default defineConfig({
  plugins: [react(), localApiPlugin()],
})

