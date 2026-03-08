const { send, getBody } = require('../../_lib/http');
const { adminCredsValid, getUser, createUser, saveUser, sanitizeRoles, nowString, toPublicUser } = require('../../_lib/store');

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

    if (!targetLogin || !role) return send(res, 400, { error: 'targetLogin and role are required' });

    let user = await getUser(targetLogin);
    if (!user) user = await createUser(targetLogin, 'temp');

    user.playerRoles = sanitizeRoles([...(user.playerRoles || ['Игрок']), role]);
    user.lastUpdated = nowString();

    const saved = await saveUser(targetLogin, user);
    return send(res, 200, { ok: true, user: toPublicUser(saved) });
  } catch (error) {
    return send(res, 500, { error: 'server error', details: String(error && error.message ? error.message : error) });
  }
};
