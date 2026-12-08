/**
 * Auth Storage & User Sync Helpers
 * --------------------------------
 * Stores and retrieves the logged-in user or admin session from localStorage.
 * Shape for normal users: { token, role: 'user', user }
 * Shape for admins:       { token, role: 'admin', admin }
 */

const AUTH_STORAGE_KEY = 'mazequest_auth';

export const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5001';

/**
 * Reads the current auth object from localStorage.
 */
export function getAuth() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.token || !parsed.role) return null;
    return parsed;
  } catch {
    return null;
  }
}

/**
 * Saves the auth object ({ token, role, user } or { token, role, admin }).
 */
export function saveAuth(authData) {
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authData));
}

/**
 * Clears all auth data from both localStorage and sessionStorage on logout.
 */
export function clearAuth() {
  localStorage.removeItem(AUTH_STORAGE_KEY);
  sessionStorage.removeItem(AUTH_STORAGE_KEY);
}

/**
 * Generates a unique deterministic avatar per username.
 */
export function getUserAvatar(username = 'Runner') {
  return `https://api.dicebear.com/9.x/bottts-neutral/svg?seed=${encodeURIComponent(
    username
  )}&backgroundColor=d1fae5`;
}

/**
 * Formats seconds into MM:SS, or "--:--" when null/zero.
 */
export function formatSeconds(seconds) {
  if (seconds === null || seconds === undefined) return '--:--';
  const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
  const ss = String(seconds % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

/**
 * Fetches the latest profile & stats for the logged-in user from MongoDB
 * and updates localStorage.
 */
export async function refreshCurrentUser() {
  const auth = getAuth();
  if (!auth?.token || auth.role !== 'user') return null;

  try {
    const res = await fetch(`${API_BASE_URL}/api/auth/me`, {
      headers: { Authorization: `Bearer ${auth.token}` },
    });
    if (!res.ok) return auth.user || null;
    const data = await res.json();
    if (data.user) {
      saveAuth({ ...auth, user: data.user });
      return data.user;
    }
    return auth.user || null;
  } catch {
    return auth.user || null;
  }
}

/**
 * Saves a completed match into the logged-in user's MongoDB document.
 */
export async function recordUserMatch({ won, elapsedSeconds, size = '21×21', opponents = 'A* Hunter Bot' }) {
  const auth = getAuth();
  if (!auth?.token || auth.role !== 'user') return null;

  try {
    const res = await fetch(`${API_BASE_URL}/api/auth/match`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${auth.token}`,
      },
      body: JSON.stringify({ won, elapsedSeconds, size, opponents }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (data.user) {
      saveAuth({ ...auth, user: data.user });
      return data.user;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Adds a registered player to the logged-in user's friends list in MongoDB.
 */
export async function addFriend(username) {
  const auth = getAuth();
  if (!auth?.token || auth.role !== 'user') {
    return { ok: false, error: 'Not authenticated' };
  }

  try {
    const res = await fetch(`${API_BASE_URL}/api/auth/friends`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${auth.token}`,
      },
      body: JSON.stringify({ username }),
    });
    const data = await res.json();
    if (!res.ok) {
      return { ok: false, error: data.error || 'Could not add friend' };
    }
    if (data.user) {
      saveAuth({ ...auth, user: data.user });
    }
    return { ok: true, user: data.user, message: data.message };
  } catch {
    return { ok: false, error: 'Unable to reach server' };
  }
}

/**
 * Removes a friend from the logged-in user's friends list in MongoDB.
 */
export async function removeFriend(username) {
  const auth = getAuth();
  if (!auth?.token || auth.role !== 'user') return null;

  try {
    const res = await fetch(
      `${API_BASE_URL}/api/auth/friends/${encodeURIComponent(username)}`,
      {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${auth.token}` },
      }
    );
    if (!res.ok) return null;
    const data = await res.json();
    if (data.user) {
      saveAuth({ ...auth, user: data.user });
      return data.user;
    }
    return null;
  } catch {
    return null;
  }
}
