const { send } = require('../_lib/http');
const { getUser, toPublicUser } = require('../_lib/store');

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') return send(res, 405, { error: 'Method not allowed' });

  try {
    const login = String((req.query && req.query.login) || '').trim();
    if (!login) return send(res, 400, { error: 'login is required' });

    const user = await getUser(login);
    if (!user) return send(res, 404, { error: 'user not found' });

    return send(res, 200, { ok: true, user: toPublicUser(user) });
  } catch (error) {
    return send(res, 500, { error: 'server error', details: String(error && error.message ? error.message : error) });
  }
};
