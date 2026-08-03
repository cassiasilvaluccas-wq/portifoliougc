require('dotenv').config();

function required(name) {
  const value = process.env[name];
  if (!value) {
    console.warn(`[config] Variavel de ambiente ${name} nao definida.`);
  }
  return value;
}

module.exports = {
  port: process.env.PORT || 3000,
  verifyToken: required('VERIFY_TOKEN'),
  appSecret: required('APP_SECRET'),
  pageAccessToken: required('PAGE_ACCESS_TOKEN'),
  graphApiVersion: process.env.GRAPH_API_VERSION || 'v21.0',
  targetMediaId: required('TARGET_MEDIA_ID'),
  keywords: (process.env.KEYWORDS || 'enviar,envia,me envia')
    .split(',')
    .map((k) => k.trim())
    .filter(Boolean),
  replyMessage: process.env.REPLY_MESSAGE || '',
  fallbackCommentReply: process.env.FALLBACK_COMMENT_REPLY || '',
};
