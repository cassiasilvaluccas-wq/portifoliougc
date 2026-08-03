const crypto = require('crypto');
const express = require('express');
const config = require('./config');
const { handleWebhookPayload } = require('./webhookHandlers');

const app = express();

app.use(
  express.json({
    verify: (req, res, buf) => {
      req.rawBody = buf;
    },
  })
);

function isValidSignature(req) {
  if (!config.appSecret) return true; // permite rodar sem validacao em dev, se nao configurado
  const signature = req.get('x-hub-signature-256');
  if (!signature) return false;

  const expected =
    'sha256=' + crypto.createHmac('sha256', config.appSecret).update(req.rawBody).digest('hex');

  return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
}

app.get('/webhook', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode === 'subscribe' && token === config.verifyToken) {
    return res.status(200).send(challenge);
  }
  return res.sendStatus(403);
});

app.post('/webhook', async (req, res) => {
  if (!isValidSignature(req)) {
    return res.sendStatus(401);
  }

  // Responde rapido para a Meta e processa em seguida.
  res.sendStatus(200);

  try {
    await handleWebhookPayload(req.body);
  } catch (err) {
    console.error('[webhook] erro ao processar payload:', err);
  }
});

app.get('/', (req, res) => {
  res.send('Instagram comment automation is running.');
});

app.listen(config.port, () => {
  console.log(`Servidor rodando na porta ${config.port}`);
});
