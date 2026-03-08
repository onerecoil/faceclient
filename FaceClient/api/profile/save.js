const { send, getBody } = require('../_lib/http');
const { getUser, saveUser, toPublicUser } = require('../_lib/store');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed' });

  try {
    const body = getBody(req);
    const login = String(body.login || '').trim();
    const nickname = String(body.nickname || '').trim();
    const avatar = String(body.avatar || '').trim();

    if (!login) return send(res, 400, { error: 'login is required' });
    if (!nickname) return send(res, 400, { error: 'nickname is required' });

    const user = await getUser(login);
    if (!user) return send(res, 404, { error: 'user not found' });

    user.nickname = nickname;
    if (avatar) user.avatar = avatar;

    const saved = await saveUser(login, user);
    return send(res, 200, { ok: true, user: toPublicUser(saved) });
  } catch (error) {
    return send(res, 500, { error: 'server error', details: String(error && error.message ? error.message : error) });
  }
};
