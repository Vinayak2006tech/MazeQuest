import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { API_BASE_URL, getAuth, saveAuth } from '../utils/auth';

/**
 * Shared split-screen left hero panel for LoginPage, RegisterPage, and AdminLoginPage.
 */
export function AuthBrandPanel({ badgeText = 'AI TELEMETRY ONLINE' }) {
  return (
    <section className="relative w-full lg:w-1/2 min-h-[280px] lg:min-h-screen bg-[#F1F5F9] flex flex-col justify-between p-8 lg:p-12 overflow-hidden border-b lg:border-b-0 lg:border-r border-[#E2E8F0]">
      <div className="absolute inset-0 sci-fi-grid pointer-events-none" />

      {/* Animated Glowing Maze Path Accents */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="animate-maze-pulse absolute top-1/4 left-10 w-48 h-1 bg-primary-container rounded-full shadow-[0_0_12px_rgba(16,185,129,0.45)]" />
        <div className="animate-maze-pulse absolute top-1/4 left-56 w-1 h-32 bg-primary-container rounded-full shadow-[0_0_12px_rgba(16,185,129,0.45)]" />
        <div className="animate-maze-pulse absolute top-[calc(25%+8rem)] left-56 w-36 h-1 bg-primary-container rounded-full shadow-[0_0_12px_rgba(16,185,129,0.45)]" />
        <div className="animate-maze-pulse-delayed absolute bottom-1/3 right-12 w-40 h-1 bg-secondary rounded-full shadow-[0_0_12px_rgba(113,42,226,0.35)]" />
        <div className="animate-maze-pulse-delayed absolute bottom-1/3 right-52 w-1 h-28 bg-secondary rounded-full shadow-[0_0_12px_rgba(113,42,226,0.35)]" />
      </div>

      {/* Top Brand Header */}
      <Link to="/" className="relative z-10 flex items-center gap-3 self-start">
        <div className="w-10 h-10 rounded-xl bg-white border border-primary-container/40 flex items-center justify-center shadow-[0_2px_10px_rgba(16,185,129,0.18)]">
          <span className="material-symbols-outlined text-primary">grid_view</span>
        </div>
        <span className="font-headline-md text-headline-md text-[#0F172A] tracking-wider">
          MazeQuest
        </span>
      </Link>

      {/* Center Tagline */}
      <div className="relative z-10 my-auto py-8 lg:py-0 max-w-md">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-secondary/10 border border-secondary/25 mb-6">
          <span className="w-2 h-2 rounded-full bg-primary-container shadow-[0_0_8px_rgba(16,185,129,0.65)]" />
          <span className="font-label-md text-label-md text-secondary">{badgeText}</span>
        </div>
        <h1 className="font-display-lg-mobile lg:font-display-lg text-display-lg-mobile lg:text-display-lg text-[#0F172A] mb-4">
          Find the exit.
          <br />
          <span className="text-primary">Beat the bot.</span>
        </h1>
        <p className="font-body-lg text-body-lg text-[#475569]">
          Enter real-time tactical labyrinths, outmaneuver adaptive AI hunters, and claim the fastest escape time.
        </p>
      </div>

      {/* Bottom Telemetry Footer */}
      <div className="relative z-10 flex items-center gap-6 text-[#475569] font-label-md text-label-md">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-primary text-base">bolt</span>
          <span>Real-Time Multiplayer</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-secondary text-base">smart_toy</span>
          <span>Adaptive AI</span>
        </div>
      </div>
    </section>
  );
}

/**
 * LoginPage (Route: "/login")
 * Normal player login: calls POST /api/auth/login, saves { token, role: 'user', user },
 * and redirects ONLY to /dashboard.
 */
export default function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // If already logged in, redirect to the user's or admin's home route
  useEffect(() => {
    const auth = getAuth();
    if (auth?.token) {
      navigate(auth.role === 'admin' ? '/admin' : '/dashboard', { replace: true });
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.error || 'Invalid email or password');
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
              className="py-2.5 px-4 rounded-lg font-label-lg text-label-lg text-center bg-white text-primary border border-[#E2E8F0] shadow-sm transition-all duration-200"
            >
              Login
            </Link>
            <Link
              to="/register"
              className="py-2.5 px-4 rounded-lg font-label-lg text-label-lg text-center text-[#475569] hover:text-[#0F172A] border border-transparent transition-all duration-200"
            >
              Register
            </Link>
          </div>

          <form className="space-y-5" onSubmit={handleSubmit}>
            <div>
              <label className="block font-label-md text-label-md text-[#475569] mb-2" htmlFor="login-email">
                Email
              </label>
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="player@mazequest.io"
                className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl px-4 py-3 font-body-md text-body-md text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:bg-white focus:border-primary focus:ring-1 focus:ring-primary transition-all duration-200"
              />
            </div>

            <div>
              <label className="block font-label-md text-label-md text-[#475569] mb-2" htmlFor="login-password">
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className={`w-full bg-[#F8FAFC] border rounded-xl px-4 py-3 pr-11 font-body-md text-body-md text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:bg-white transition-all duration-200 ${
                    error
                      ? 'border-error focus:border-error focus:ring-1 focus:ring-error'
                      : 'border-[#CBD5E1] focus:border-primary focus:ring-1 focus:ring-primary'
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

            <div className="flex items-center justify-between">
              <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  defaultChecked
                  type="checkbox"
                  className="w-4 h-4 rounded border-[#CBD5E1] bg-white text-primary focus:ring-primary focus:ring-offset-0"
                />
                <span className="font-body-md text-body-md text-[#475569]">Remember me</span>
              </label>
              <Link to="/admin/login" className="font-label-md text-label-md text-secondary hover:underline">
                Admin login
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-primary hover:bg-primary-hover disabled:opacity-60 text-white font-label-lg text-label-lg shadow-[0_4px_14px_rgba(0,108,73,0.25)] hover:shadow-[0_6px_20px_rgba(0,108,73,0.35)] transition-all duration-200"
            >
              {loading ? 'Signing in...' : 'Login'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
