import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthBrandPanel } from './LoginPage';
import { API_BASE_URL, getAuth, saveAuth } from '../utils/auth';

/**
 * AdminLoginPage (Route: "/admin/login")
 * Dedicated login screen for MazeQuest administrators.
 * Calls POST /api/admin/login, saves { token, role: 'admin', admin },
 * and redirects ONLY to /admin.
 */
export default function AdminLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // If already logged in, redirect to the appropriate portal
  useEffect(() => {
    const auth = getAuth();
    if (auth?.token) {
      navigate(auth.role === 'admin' ? '/admin' : '/dashboard', { replace: true });
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Please enter admin email and password.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.error || 'Invalid admin credentials');
        return;
      }

      // Save admin auth session and redirect strictly to /admin
      saveAuth({
        token: data.token,
        role: data.role || 'admin',
        admin: data.admin,
      });
      navigate('/admin', { replace: true });
    } catch {
      setError('Unable to reach server. Make sure the backend is running on port 5001.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row overflow-x-hidden sci-fi-grid">
      <AuthBrandPanel badgeText="SYSTEM CONTROL • ADMIN ACCESS" />

      <main className="w-full lg:w-1/2 min-h-[calc(100vh-280px)] lg:min-h-screen flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-md bg-white border border-[#E2E8F0] rounded-xl p-6 lg:p-8 shadow-[0_10px_25px_-5px_rgba(15,23,42,0.06),0_4px_10px_-2px_rgba(15,23,42,0.04)]">
          <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-200">
            <div className="w-10 h-10 rounded-xl bg-purple-50 border border-purple-200 flex items-center justify-center text-secondary">
              <span className="material-symbols-outlined">admin_panel_settings</span>
            </div>
            <div>
              <h2 className="font-headline-sm text-headline-sm text-[#0F172A]">Admin Login</h2>
              <p className="font-body-sm text-body-sm text-[#475569]">
                Authorized MazeQuest administrators only
              </p>
            </div>
          </div>

          <form className="space-y-5" onSubmit={handleSubmit}>
            <div>
              <label className="block font-label-md text-label-md text-[#475569] mb-2" htmlFor="admin-email">
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@mazequest.io"
                className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl px-4 py-3 font-body-md text-body-md text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:bg-white focus:border-secondary focus:ring-1 focus:ring-secondary transition-all duration-200"
              />
            </div>

            <div>
              <label className="block font-label-md text-label-md text-[#475569] mb-2" htmlFor="admin-password">
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className={`w-full bg-[#F8FAFC] border rounded-xl px-4 py-3 pr-11 font-body-md text-body-md text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:bg-white transition-all duration-200 ${
                    error
                      ? 'border-error focus:border-error focus:ring-1 focus:ring-error'
                      : 'border-[#CBD5E1] focus:border-secondary focus:ring-1 focus:ring-secondary'
                  }`}
                />
                <button
                  type="button"
                  aria-label="Toggle password visibility"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#475569] hover:text-[#0F172A] transition-colors"
                >
                  <span className="material-symbols-outlined text-xl">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>

              {error && (
                <div className="flex items-center gap-1.5 mt-2 text-error font-body-sm text-body-sm">
                  <span className="material-symbols-outlined text-base">error</span>
                  <span>{error}</span>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-secondary hover:bg-on-secondary-fixed-variant disabled:opacity-60 text-white font-label-lg text-label-lg neon-glow-purple transition-all duration-200"
            >
              {loading ? 'Verifying...' : 'Sign in to Admin Portal'}
            </button>

            <div className="pt-2 text-center">
              <Link to="/login" className="font-label-md text-label-md text-[#475569] hover:text-primary">
                ← Back to Player Login
              </Link>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
