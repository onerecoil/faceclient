const { send, getBody } = require('../../_lib/http');
const { adminCredsValid, getUser, saveUser, nowString, toPublicUser } = require('../../_lib/store');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed' });

  try {
    const body = getBody(req);
    const adminLogin = String(body.adminLogin || '').trim();
    const adminPassword = String(body.adminPassword || '').trim();
    const targetLogin = String(body.targetLogin || '').trim();
    const role = String(body.role || '').trim();

    if (!adminCredsValid(adminLogin, adminPassword)) {
      return send(res, 401, { error: 'invalid admin credentials' });
    }

    if (!targetLogin) return send(res, 400, { error: 'targetLogin is required' });

    const user = await getUser(targetLogin);
    if (!user) return send(res, 404, { error: 'user not found' });

    if (!role) {
      user.playerRoles = ['Игрок'];
    } else {
      user.playerRoles = (user.playerRoles || []).filter((r) => String(r || '').trim() !== role);
      if (!user.playerRoles.length) user.playerRoles = ['Игрок'];
    }

    user.lastUpdated = nowString();

    const saved = await saveUser(targetLogin, user);
    return send(res, 200, { ok: true, user: toPublicUser(saved) });
  } catch (error) {
    return send(res, 500, { error: 'server error', details: String(error && error.message ? error.message : error) });
  }
};
