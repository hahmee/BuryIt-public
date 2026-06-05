import { createServer } from 'node:http';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { createYoga } from 'graphql-yoga';
import { makeExecutableSchema } from '@graphql-tools/schema';
import { WebSocketServer } from 'ws';
import { useServer } from 'graphql-ws/use/ws';
import { typeDefs } from './schema';
import { createResolvers } from './resolvers';
import { loadSeed } from './data';
import { startEmitter } from './emitter';

const PORT = Number(process.env.MOCK_BE_PORT ?? 4000);
const GRAPHQL_PATH = '/graphql';

async function main() {
  const store = loadSeed();
  const schema = makeExecutableSchema({
    typeDefs,
    resolvers: createResolvers(store)
  });

  const yoga = createYoga({
    schema,
    graphqlEndpoint: GRAPHQL_PATH,
    landingPage: false,
    graphiql: true,
    cors: false
  });

  const app = express();
  app.use(cors({ origin: true, credentials: true }));
  app.use(cookieParser());

  app.post('/api/auth/refresh', (_req, res) => {
    res.setHeader(
      'Set-Cookie',
      'access_token=mocked; HttpOnly; Path=/; Max-Age=600'
    );
    res.json({ ok: true });
  });
  app.post('/api/auth/logout', (_req, res) => {
    res.setHeader('Set-Cookie', 'access_token=; HttpOnly; Path=/; Max-Age=0');
    res.json({ ok: true });
  });

  app.get('/healthz', (_req, res) => {
    res.json({
      ok: true,
      tombstones: store.tombstones.length,
      commentTombstones: store.commentsByTombstone.size
    });
  });

  app.use(yoga.graphqlEndpoint, yoga);

  const httpServer = createServer(app);
  const wss = new WebSocketServer({ server: httpServer, path: GRAPHQL_PATH });
  useServer({ schema }, wss);

  const ratePerMin = Number(process.env.EMITTER_RATE_PER_MIN ?? 60);
  const burstRps = Number(process.env.BURST_RPS ?? 0);
  const burstMs = Number(process.env.BURST_MS ?? 0);
  const stopEmitter = startEmitter(store, { ratePerMin, burstRps, burstMs });

  httpServer.listen(PORT, () => {
    process.stdout.write(
      `Mock BE running\n  HTTP    http://localhost:${PORT}${GRAPHQL_PATH}\n  WS      ws://localhost:${PORT}${GRAPHQL_PATH}\n  health  http://localhost:${PORT}/healthz\n  seed    ${store.tombstones.length} tombstones · ${store.commentsByTombstone.size} comment buckets\n  emit    ${ratePerMin}/min${burstRps ? ` (burst ${burstRps} rps × ${burstMs}ms)` : ''}\n`
    );
  });

  const shutdown = () => {
    stopEmitter();
    wss.close();
    httpServer.close(() => process.exit(0));
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((err) => {
  process.stderr.write(`Mock BE failed to start: ${(err as Error).message}\n`);
  process.exit(1);
});
