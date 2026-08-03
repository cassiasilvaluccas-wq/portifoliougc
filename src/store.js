const fs = require('fs');
const path = require('path');

const FILE_PATH = path.join(__dirname, '..', 'data', 'pending.json');

function load() {
  try {
    return JSON.parse(fs.readFileSync(FILE_PATH, 'utf8'));
  } catch (err) {
    return {};
  }
}

function save(data) {
  fs.mkdirSync(path.dirname(FILE_PATH), { recursive: true });
  fs.writeFileSync(FILE_PATH, JSON.stringify(data, null, 2));
}

function addPending(userId, info) {
  const data = load();
  data[userId] = { ...info, pendingSince: Date.now() };
  save(data);
}

function isPending(userId) {
  const data = load();
  return Boolean(data[userId]);
}

function removePending(userId) {
  const data = load();
  delete data[userId];
  save(data);
}

module.exports = { addPending, isPending, removePending };
