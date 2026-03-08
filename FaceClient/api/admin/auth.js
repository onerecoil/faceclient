const { send, getBody } = require('../_lib/http');
const { adminCredsValid } = require('../_lib/store');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed' });

  try {
    const body = getBody(req);
    const adminLogin = String(body.adminLogin || '').trim();
    const adminPassword = String(body.adminPassword || '').trim();

    if (!adminCredsValid(adminLogin, adminPassword)) {
      return send(res, 401, { error: 'invalid admin credentials' });
    }

    return send(res, 200, { ok: true });
  } catch (error) {
    return send(res, 500, { error: 'server error', details: String(error && error.message ? error.message : error) });
  }
};
