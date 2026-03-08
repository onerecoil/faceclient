const { kv } = require('@vercel/kv');

function nowString() {
  const d = new Date();
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, '0');
  const mi = String(d.getMinutes()).padStart(2, '0');
  return `${dd}.${mm}.${yyyy} в ${hh}:${mi}`;
}

function defaultAvatar(nick) {
  return `https://ui-avatars.com/api/?background=0D8ABC&color=fff&name=${encodeURIComponent(nick || 'FC')}`;
}

function userKey(login) {
  return `faceclient:user:${String(login || '').trim().toLowerCase()}`;
}

function sanitizeRoles(roles) {
  const list = Array.isArray(roles) ? roles : ['Игрок'];
  const unique = [...new Set(list.map((r) => String(r || '').trim()).filter(Boolean))];
  return unique.length ? unique : ['Игрок'];
}

function normalizeUser(login, raw) {
  const base = raw || {};
  let roles = ['Игрок'];

  if (typeof base.playerRoles === 'string') {
    try {
      roles = sanitizeRoles(JSON.parse(base.playerRoles));
    } catch {
      roles = sanitizeRoles(base.playerRoles.split(',').map((r) => r.trim()));
    }
  } else {
    roles = sanitizeRoles(base.playerRoles);
  }

  const safeLogin = String(login || '').trim();
  return {
    login: safeLogin,
    password: String(base.password || ''),
    nickname: String(base.nickname || safeLogin),
    avatar: String(base.avatar || defaultAvatar(safeLogin)),
    playerRoles: roles,
    lastUpdated: String(base.lastUpdated || '-')
  };
}

async function getUser(login) {
  const safeLogin = String(login || '').trim();
  if (!safeLogin) return null;
  const raw = await kv.hgetall(userKey(safeLogin));
  if (!raw) return null;
  return normalizeUser(safeLogin, raw);
}

async function saveUser(login, user) {
  const normalized = normalizeUser(login, user);
  await kv.hset(userKey(login), {
    password: normalized.password,
    nickname: normalized.nickname,
    avatar: normalized.avatar,
    playerRoles: JSON.stringify(normalized.playerRoles),
    lastUpdated: normalized.lastUpdated
  });
  return normalized;
}

async function createUser(login, password) {
  const safeLogin = String(login || '').trim();
  const user = {
    password: String(password || ''),
    nickname: safeLogin,
    avatar: defaultAvatar(safeLogin),
    playerRoles: ['Игрок'],
    lastUpdated: '-'
  };
  return saveUser(safeLogin, user);
}

function toPublicUser(user) {
  return {
    login: user.login,
    nickname: user.nickname,
    avatar: user.avatar,
    playerRoles: user.playerRoles,
    lastUpdated: user.lastUpdated
  };
}

function adminCredsValid(login, password) {
  const adminLogin = process.env.ADMIN_LOGIN || 'jfacekid';
  const adminPassword = process.env.ADMIN_PASSWORD || 'onlyyou';
  return String(login || '').trim() === adminLogin && String(password || '').trim() === adminPassword;
}

module.exports = {
  nowString,
  getUser,
  saveUser,
  createUser,
  sanitizeRoles,
  toPublicUser,
  adminCredsValid,
  defaultAvatar
};
