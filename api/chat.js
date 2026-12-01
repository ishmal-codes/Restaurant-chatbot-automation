// Vercel serverless function -> live at  https://YOUR-SITE.vercel.app/api/chat
const { handleChat } = require('../lib/chat-core');

module.exports = async (req, res) => {
  const fwd = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  const out = await handleChat({
    method: req.method,
    body: req.body,
    headers: req.headers,
    ip: fwd || (req.socket && req.socket.remoteAddress) || 'unknown',
  });
  Object.entries(out.headers || {}).forEach(([k, v]) => res.setHeader(k, v));
  res.status(out.status);
  if (out.json) res.json(out.json); else res.end();
};
