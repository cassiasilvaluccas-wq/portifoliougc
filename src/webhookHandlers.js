const config = require('./config');
const { containsKeyword } = require('./keywords');
const instagram = require('./instagram');
const store = require('./store');

async function handleCommentChange(value) {
  if (!value || value.media?.id !== config.targetMediaId) return;
  if (!value.text || !value.from) return;
  if (!containsKeyword(value.text, config.keywords)) return;

  const commentId = value.id;
  const commenterId = value.from.id;
  const commenterUsername = value.from.username;

  try {
    await instagram.sendPrivateReply(commentId, config.replyMessage);
    console.log(`[comments] private reply enviada para @${commenterUsername}`);
  } catch (err) {
    console.warn(
      `[comments] private reply falhou para @${commenterUsername} (provavel DM fechado), aplicando fallback:`,
      err.response?.data || err.message
    );
    try {
      await instagram.replyToComment(commentId, config.fallbackCommentReply);
      store.addPending(commenterId, { username: commenterUsername });
    } catch (fallbackErr) {
      console.error('[comments] fallback tambem falhou:', fallbackErr.response?.data || fallbackErr.message);
    }
  }
}

async function handleMessagingEvent(event) {
  const senderId = event.sender?.id;
  if (!senderId || event.message?.is_echo) return;
  if (!store.isPending(senderId)) return;

  try {
    await instagram.sendMessage(senderId, config.replyMessage);
    store.removePending(senderId);
    console.log(`[messages] mensagem pendente enviada para ${senderId}`);
  } catch (err) {
    console.error('[messages] falha ao enviar mensagem pendente:', err.response?.data || err.message);
  }
}

async function handleEntry(entry) {
  const tasks = [];

  for (const change of entry.changes || []) {
    if (change.field === 'comments') {
      tasks.push(handleCommentChange(change.value));
    }
  }

  for (const event of entry.messaging || []) {
    tasks.push(handleMessagingEvent(event));
  }

  await Promise.allSettled(tasks);
}

async function handleWebhookPayload(body) {
  if (body.object !== 'instagram') return;
  await Promise.allSettled((body.entry || []).map(handleEntry));
}

module.exports = { handleWebhookPayload };
