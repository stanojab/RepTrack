// Client for the existing RepTrack REST API.
// The MCP server logs in with its own agent account; the credentials come only from environment variables.

const API_URL = (process.env.REPTRACK_API_URL || 'http://localhost:3000').replace(/\/+$/, '');

let token = null;

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

async function login() {
  const email = process.env.REPTRACK_EMAIL;
  const password = process.env.REPTRACK_PASSWORD;
  if (!email || !password) {
    throw new ApiError(0, 'Set the REPTRACK_EMAIL and REPTRACK_PASSWORD environment variables of the agent account.');
  }

  const res = await fetch(`${API_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, `Login of the agent account failed: ${body.message || res.statusText}`);
  token = body.token;
}

// Calls the API with the agent's token; logs in first and again when the token has expired
export async function apiRequest(method, path, body) {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    if (!token) await login();

    let res;
    try {
      res = await fetch(`${API_URL}/api${path}`, {
        method,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
    } catch {
      throw new ApiError(0, `The RepTrack API at ${API_URL} is not reachable. Is the backend running?`);
    }

    if (res.status === 401 && attempt === 0) {
      token = null;
      continue;
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new ApiError(res.status, data.message || res.statusText);
    return data;
  }
  throw new ApiError(401, 'The agent account could not be authenticated.');
}
