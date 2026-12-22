/** Host half of the DeepSeek web chat bundle; the Client module owns the UI and the embedded page. */
import { createHash } from 'node:crypto';
import { isAbsolute, resolve } from 'node:path';

// Keep ROUTE_PATH in sync with client.js.
const ROUTE_PATH = '/api/deepseek-sidebar-chat/session';
const CHAT_SCOPE = 'dsh-deepseek-chat';
const MAX_BODY_BYTES = 64 * 1024;

// Keep this validator in sync with normalizeWebsiteSession in client.js.
function normalizeWebsiteSession(value) {
  if (!value || typeof value !== 'object') return null;
  const { token, userId, deviceId } = value;
  if (typeof token !== 'string' || token.length === 0 || token.length > 16384 || token.trim() !== token) return null;
  if (typeof userId !== 'string' || userId.length === 0 || userId.length > 512 || userId.trim() !== userId) return null;
  if (typeof deviceId !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(deviceId)) return null;
  return { token, userId, deviceId };
}

function sessionFromRecord(record) {
  if (!record || record.kind !== 'grant' || !record.payload || typeof record.payload !== 'object') return null;
  return normalizeWebsiteSession(record.payload.session);
}

function profileKeys(ctx) {
  const profile = ctx.get('profileContext');
  const dir = profile && typeof profile === 'object' && 'dir' in profile ? profile.dir : undefined;
  if (typeof dir !== 'string' || dir.length > 16384 || !isAbsolute(dir) || dir.includes('\0')) return null;
  const hash = createHash('sha256').update(resolve(dir), 'utf8').digest('hex');
  return {
    chatKey: `${CHAT_SCOPE}/website-${hash}`,
  };
}

function httpError(statusCode, code) {
  const error = new Error(code);
  error.statusCode = statusCode;
  error.code = code;
  return error;
}

async function loadStoredSession(ctx) {
  const keys = profileKeys(ctx);
  const readSession = async key => {
    try {
      return sessionFromRecord(await ctx.credentials.readRecord(key));
    } catch {
      return null;
    }
  };
  if (keys) {
    const shared = await readSession(keys.chatKey);
    if (shared) return shared;
  }
  const unscopedShared = await readSession(`${CHAT_SCOPE}/website`);
  if (unscopedShared) return unscopedShared;
  // Login state is intentionally shared with dsh-deepseek-chat across profiles.
  try {
    const entries = await ctx.credentials.listRecords();
    for (const entry of entries) {
      const key = String(entry.key);
      if (!key.startsWith(`${CHAT_SCOPE}/website-`)) continue;
      const session = sessionFromRecord(await ctx.credentials.readRecord(entry.key));
      if (session) return session;
    }
  } catch {}
  return null;
}

async function saveStoredSession(ctx, session) {
  const normalized = normalizeWebsiteSession(session);
  if (!normalized) return false;
  const keys = profileKeys(ctx);
  // Share the login record with dsh-deepseek-chat, creating it when absent.
  const sharedKey = keys ? keys.chatKey : `${CHAT_SCOPE}/website`;
  try {
    const written = await ctx.credentials.modifyRecord(sharedKey, async () => ({
      kind: 'grant',
      payload: { version: 1, session: normalized },
    }));
    return Boolean(written);
  } catch {
    return false;
  }
}

function readBody(req) {
  return new Promise((resolveBody, reject) => {
    let size = 0;
    let settled = false;
    const chunks = [];
    const fail = error => {
      if (settled) return;
      settled = true;
      reject(error);
    };
    req.on('data', chunk => {
      if (settled) return;
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        fail(httpError(413, 'body-too-large'));
        // Drain the rest so the 413 response can still be written on this socket.
        req.resume();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (settled) return;
      settled = true;
      resolveBody(Buffer.concat(chunks).toString('utf8'));
    });
    req.on('error', error => fail(error));
    req.on('aborted', () => fail(httpError(400, 'request-aborted')));
  });
}

function sendJson(res, status, payload, extraHeaders) {
  if (res.headersSent) return;
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    ...extraHeaders,
  });
  res.end(body);
}

async function handleSessionRequest(ctx, req, res) {
  try {
    if (req.method === 'GET') {
      sendJson(res, 200, { session: await loadStoredSession(ctx) });
      return;
    }
    if (req.method === 'POST') {
      const raw = await readBody(req);
      let parsed;
      try {
        parsed = JSON.parse(raw);
      } catch {
        throw httpError(400, 'invalid-json');
      }
      const session = normalizeWebsiteSession(parsed && parsed.session ? parsed.session : parsed);
      if (!session) {
        sendJson(res, 400, { error: 'invalid-session' });
        return;
      }
      const saved = await saveStoredSession(ctx, session);
      if (!saved) {
        sendJson(res, 500, { saved: false, error: 'save-failed' });
        return;
      }
      sendJson(res, 200, { saved: true });
      return;
    }
    sendJson(res, 405, { error: 'method-not-allowed' }, { allow: 'GET, POST' });
  } catch (error) {
    const status = error && Number.isInteger(error.statusCode) ? error.statusCode : 500;
    const code = status < 500 && error && error.code ? error.code : 'internal-error';
    sendJson(res, status, { error: code });
  }
}

export const inject = ['webServer', 'credentials'];

export function apply(ctx) {
  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: ROUTE_PATH,
    auth: 'required',
    handler: (req, res) => handleSessionRequest(ctx, req, res),
  }), 'deepseek-sidebar-chat: website session route');
}
