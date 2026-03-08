const { send, getBody } = require('../_lib/http');
const { getUser, createUser, toPublicUser } = require('../_lib/store');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed' });

  try {
    const body = getBody(req);
    const login = String(body.login || '').trim();
    const password = String(body.password || '').trim();

    if (!login || !password) return send(res, 400, { error: 'login and password are required' });

    let user = await getUser(login);
    if (!user) {
      user = await createUser(login, password);
      return send(res, 200, { ok: true, created: true, user: toPublicUser(user) });
    }

    if (user.password !== password) return send(res, 401, { error: 'invalid password' });

    return send(res, 200, { ok: true, created: false, user: toPublicUser(user) });
  } catch (error) {
    return send(res, 500, { error: 'server error', details: String(error && error.message ? error.message : error) });
  }
};
