/**
 * Server-side adaptation of the provided mock auth utilities (assets/auth.ts).
 *
 * Mirrors the original token format: base64(header).base64({ user, exp }).mock-signature.
 * There is NO signature or expiry verification — this is intentionally mock auth and
 * must not be used as production authentication.
 *
 * Differences from the original asset: the artificial random network delays are dropped
 * (they would only add latency to every guarded request), Buffer replaces atob/btoa so
 * non-ASCII user data round-trips correctly, and a decoded payload without a user is rejected.
 */
export interface User {
  id: string;
  email: string;
  name: string;
  membershipType: 'basic' | 'premium' | 'elite';
  memberSince: string;
}

export interface LoginResult {
  token: string;
  user: User;
}

const TOKEN_TTL_MS = 3_600_000;

const encode = (value: unknown): string =>
  Buffer.from(JSON.stringify(value), 'utf8').toString('base64');

export function login(email: string, password: string): Promise<LoginResult> {
  // Mock: always succeeds unless password is 'error'
  if (password === 'error') {
    return Promise.reject(new Error('Invalid credentials'));
  }

  const user: User = {
    id: 'nhanh9d',
    email,
    name: 'NhaAn',
    membershipType: 'premium',
    memberSince: '2024-01-15',
  };

  return Promise.resolve({ token: generateMockToken(user), user });
}

export function verifyToken(token: string): Promise<User> {
  try {
    const segment = token.split('.')[1];
    if (!segment) {
      throw new Error('Malformed token');
    }
    const payload = JSON.parse(
      Buffer.from(segment, 'base64').toString('utf8'),
    ) as { user?: User };
    if (!payload?.user?.id) {
      throw new Error('Token has no user');
    }
    return Promise.resolve(payload.user);
  } catch {
    return Promise.reject(new Error('Invalid token'));
  }
}

function generateMockToken(user: User): string {
  const header = encode({ alg: 'HS256', typ: 'JWT' });
  const payload = encode({ user, exp: Date.now() + TOKEN_TTL_MS });
  return `${header}.${payload}.mock-signature`;
}
