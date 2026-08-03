const axios = require('axios');
const config = require('./config');

const graph = axios.create({
  baseURL: `https://graph.facebook.com/${config.graphApiVersion}`,
  timeout: 10000,
});

function withToken(params = {}) {
  return { ...params, access_token: config.pageAccessToken };
}

// Responde em privado (DM) a um comentario especifico. So funciona ate 7 dias
// apos o comentario e uma unica vez por comentario (regra da Meta).
async function sendPrivateReply(commentId, message) {
  return graph.post(`/${commentId}/private_replies`, null, {
    params: withToken({ message }),
  });
}

// Envia mensagem direta para quem ja tem uma janela de conversa aberta
// (ex: a pessoa acabou de mandar uma mensagem para a conta).
async function sendMessage(recipientId, message) {
  return graph.post(
    '/me/messages',
    { recipient: { id: recipientId }, message: { text: message } },
    { params: withToken() }
  );
}

// Responde publicamente a um comentario (usado no fallback de DM fechado).
async function replyToComment(commentId, message) {
  return graph.post(`/${commentId}/replies`, null, {
    params: withToken({ message }),
  });
}

module.exports = { sendPrivateReply, sendMessage, replyToComment };
