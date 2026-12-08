import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthBrandPanel } from './LoginPage';
import { API_BASE_URL, getAuth, saveAuth } from '../utils/auth';

/**
 * RegisterPage (Route: "/register")
 * Registers a normal player via POST /api/auth/register, saves { token, role: 'user', user },
 * and redirects to /dashboard.
 */
export default function RegisterPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Redirect already authenticated sessions
  useEffect(() => {
    const auth = getAuth();
    if (auth?.token) {
      navigate(auth.role === 'admin' ? '/admin' : '/dashboard', { replace: true });
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !email.trim() || !password) {
      setError('Please fill in all required fields.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: username.trim(),
          email: email.trim(),
          password,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.error || 'Registration failed');
        return;
      }

      // Save normal user auth session and redirect strictly to /dashboard
      saveAuth({
        token: data.token,
        role: data.role || 'user',
        user: data.user,
      });
      navigate('/dashboard', { replace: true });
    } catch {
      setError('Unable to reach server. Make sure the backend is running on port 5001.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row overflow-x-hidden sci-fi-grid">
      <AuthBrandPanel />

      <main className="w-full lg:w-1/2 min-h-[calc(100vh-280px)] lg:min-h-screen flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-md bg-white border border-[#E2E8F0] rounded-xl p-6 lg:p-8 shadow-[0_10px_25px_-5px_rgba(15,23,42,0.06),0_4px_10px_-2px_rgba(15,23,42,0.04)]">
          {/* Tabs: Login & Register */}
          <div className="grid grid-cols-2 gap-2 p-1 bg-[#F1F5F9] rounded-xl border border-[#E2E8F0] mb-6">
            <Link
              to="/login"
              className="py-2.5 px-4 rounded-lg font-label-lg text-label-lg text-center text-[#475569] hover:text-[#0F172A] border border-transparent transition-all duration-200"
            >
              Login
            </Link>
            <Link
              to="/register"
              className="py-2.5 px-4 rounded-lg font-label-lg text-label-lg text-center bg-white text-primary border border-[#E2E8F0] shadow-sm transition-all duration-200"
            >
              Register
            </Link>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className="block font-label-md text-label-md text-[#475569] mb-2" htmlFor="reg-username">
                Username
              </label>
              <input
                id="reg-username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="CyberRunner99"
                className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl px-4 py-3 font-body-md text-body-md text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:bg-white focus:border-primary focus:ring-1 focus:ring-primary transition-all duration-200"
              />
            </div>

            <div>
              <label className="block font-label-md text-label-md text-[#475569] mb-2" htmlFor="reg-email">
                Email
              </label>
              <input
                id="reg-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="player@mazequest.io"
                className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl px-4 py-3 font-body-md text-body-md text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:bg-white focus:border-primary focus:ring-1 focus:ring-primary transition-all duration-200"
              />
            </div>

            <div>
              <label className="block font-label-md text-label-md text-[#475569] mb-2" htmlFor="reg-password">
                Password
              </label>
              <input
                id="reg-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 8 chars, 1 letter & 1 number"
                className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl px-4 py-3 font-body-md text-body-md text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:bg-white focus:border-primary focus:ring-1 focus:ring-primary transition-all duration-200"
              />
            </div>

            <div>
              <label className="block font-label-md text-label-md text-[#475569] mb-2" htmlFor="reg-confirm">
                Confirm password
              </label>
              <input
                id="reg-confirm"
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="Repeat your password"
                className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl px-4 py-3 font-body-md text-body-md text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:bg-white focus:border-primary focus:ring-1 focus:ring-primary transition-all duration-200"
              />
            </div>

            {error && (
              <div className="flex items-center gap-1.5 text-error font-body-sm text-body-sm">
                <span className="material-symbols-outlined text-base">error</span>
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 mt-2 rounded-xl bg-primary hover:bg-primary-hover disabled:opacity-60 text-white font-label-lg text-label-lg shadow-[0_4px_14px_rgba(0,108,73,0.25)] hover:shadow-[0_6px_20px_rgba(0,108,73,0.35)] transition-all duration-200"
            >
              {loading ? 'Creating account...' : 'Create account'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
