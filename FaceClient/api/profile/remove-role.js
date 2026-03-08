const { send, getBody } = require('../_lib/http');
const { getUser, saveUser, nowString, toPublicUser } = require('../_lib/store');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed' });

  try {
    const body = getBody(req);
    const login = String(body.login || '').trim();
    const role = String(body.role || '').trim();

    if (!login || !role) return send(res, 400, { error: 'login and role are required' });

    const user = await getUser(login);
    if (!user) return send(res, 404, { error: 'user not found' });

    user.playerRoles = (user.playerRoles || []).filter((r) => String(r || '').trim() !== role);
    if (!user.playerRoles.length) user.playerRoles = ['Игрок'];
    user.lastUpdated = nowString();

    const saved = await saveUser(login, user);
    return send(res, 200, { ok: true, user: toPublicUser(saved) });
  } catch (error) {
    return send(res, 500, { error: 'server error', details: String(error && error.message ? error.message : error) });
  }
};
