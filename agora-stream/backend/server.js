require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const { RtcTokenBuilder, RtcRole } = require('agora-access-token');

const app  = express();
const PORT = process.env.PORT || 3000;

// ── Middleware ─────────────────────────────────────────────────────────────────
app.use(cors({ origin: process.env.FRONTEND_URL || '*' }));
app.use(express.json());

// ── Credenciais Agora ──────────────────────────────────────────────────────────
const APP_ID          = process.env.AGORA_APP_ID;
const APP_CERTIFICATE = process.env.AGORA_APP_CERTIFICATE;

// Estado em memória das lives ativas (substituir por DB em produção)
const liveStreams = new Map();

// ── Health check ───────────────────────────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', configured: !!(APP_ID && APP_CERTIFICATE) });
});

// ── Gerar token ────────────────────────────────────────────────────────────────
// GET /token?channel=nome&role=host|audience&uid=123
app.get('/token', (req, res) => {
  const { channel, role = 'audience', uid = 0 } = req.query;

  if (!channel) {
    return res.status(400).json({ error: 'Parâmetro "channel" é obrigatório' });
  }
  if (!APP_ID || !APP_CERTIFICATE) {
    return res.status(500).json({ error: 'Credenciais Agora não configuradas no .env' });
  }

  const numUid      = parseInt(uid, 10) || 0;
  // Host = PUBLISHER, Audience = SUBSCRIBER
  const rtcRole     = role === 'host' ? RtcRole.PUBLISHER : RtcRole.SUBSCRIBER;
  const expireTime  = Math.floor(Date.now() / 1000) + 3600; // 1h

  const token = RtcTokenBuilder.buildTokenWithUid(
    APP_ID, APP_CERTIFICATE, channel, numUid, rtcRole, expireTime
  );

  console.log(`[token] canal=${channel} role=${role} uid=${numUid}`);
  res.json({ token, appId: APP_ID, channel, uid: numUid, role });
});

// ── Iniciar live ───────────────────────────────────────────────────────────────
// POST /streams/start  body: { channel, hostName }
app.post('/streams/start', (req, res) => {
  const { channel, hostName = 'Anônimo' } = req.body;

  if (!channel) return res.status(400).json({ error: '"channel" é obrigatório' });

  liveStreams.set(channel, {
    channel,
    hostName,
    startedAt: new Date().toISOString(),
    viewers: 0
  });

  console.log(`[live] Iniciada: ${channel} por ${hostName}`);
  res.json({ ok: true, stream: liveStreams.get(channel) });
});

// ── Encerrar live ──────────────────────────────────────────────────────────────
// POST /streams/stop  body: { channel }
app.post('/streams/stop', (req, res) => {
  const { channel } = req.body;
  liveStreams.delete(channel);
  console.log(`[live] Encerrada: ${channel}`);
  res.json({ ok: true });
});

// ── Listar lives ativas ────────────────────────────────────────────────────────
// GET /streams
app.get('/streams', (_req, res) => {
  res.json({ streams: Array.from(liveStreams.values()) });
});

// ── Atualizar contagem de espectadores ────────────────────────────────────────
// POST /streams/viewers  body: { channel, delta: 1|-1 }
app.post('/streams/viewers', (req, res) => {
  const { channel, delta = 1 } = req.body;
  const stream = liveStreams.get(channel);
  if (stream) {
    stream.viewers = Math.max(0, (stream.viewers || 0) + delta);
    liveStreams.set(channel, stream);
  }
  res.json({ ok: true, viewers: stream?.viewers ?? 0 });
});

// ── App info ───────────────────────────────────────────────────────────────────
app.get('/app-id', (_req, res) => {
  if (!APP_ID) return res.status(500).json({ error: 'APP_ID não configurado' });
  res.json({ appId: APP_ID });
});

app.listen(PORT, () => {
  console.log(`\n🎥 Agora Stream Backend rodando em http://localhost:${PORT}`);
  console.log(`   APP_ID configurado: ${APP_ID ? '✅' : '❌ (configure o .env)'}\n`);
});
