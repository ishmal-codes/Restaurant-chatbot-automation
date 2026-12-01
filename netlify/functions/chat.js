// Netlify function -> reached at  https://YOUR-SITE.netlify.app/api/chat  (see netlify.toml)
const { handleChat } = require('../../lib/chat-core');

exports.handler = async (event) => {
  let body = {};
  try { body = event.body ? JSON.parse(event.body) : {}; } catch (e) { /* ignore */ }
  const h = event.headers || {};
  const out = await handleChat({
    method: event.httpMethod,
    body,
    headers: h,
    ip: h['x-nf-client-connection-ip'] || String(h['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown',
  });
  return {
    statusCode: out.status,
    headers: { 'Content-Type': 'application/json', ...(out.headers || {}) },
    body: out.json ? JSON.stringify(out.json) : '',
  };
};
