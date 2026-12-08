import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminLayout from '../components/AdminLayout';
import { API_BASE_URL, getAuth, clearAuth } from '../utils/auth';

/**
 * AdminMatchesPage (Route: "/admin/matches")
 * Displays live match logs aggregated from all players' MongoDB matchHistory.
 */
export default function AdminMatchesPage() {
  const navigate = useNavigate();
  const token = getAuth()?.token;

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchMatches = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/users?page=1&limit=100`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401 || res.status === 403) {
        clearAuth();
        navigate('/admin/login', { replace: true });
        return;
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load matches');
      setUsers(data.users || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [navigate, token]);

  useEffect(() => {
    fetchMatches();
  }, [fetchMatches]);

  const allMatches = users.flatMap((u) =>
    (u.matchHistory || []).map((m, idx) => ({
      id: `${u._id}-${idx}`,
      username: u.username,
      ...m,
    }))
  );

  return (
    <AdminLayout
      title={`Matches (${allMatches.length})`}
      subtitle="Recent maze runs recorded across all MongoDB player accounts"
      onRefresh={fetchMatches}
    >
      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-error">{error}</div>
      )}

      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-sm flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="font-headline-sm text-headline-sm text-[#0F172A]">Match Logs</h2>
          <span className="px-3 py-1 rounded-lg bg-emerald-50 text-primary border border-emerald-200 font-label-sm text-label-sm">
            LIVE TELEMETRY
          </span>
        </div>

        {loading ? (
          <div className="py-12 text-center text-[#64748B]">Loading match logs...</div>
        ) : allMatches.length === 0 ? (
          <div className="py-12 text-center text-[#64748B]">
            No matches recorded in MongoDB yet. Play a match to see live logs here!
          </div>
        ) : (
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-[#475569] font-label-md text-label-md whitespace-nowrap">
                  <th className="py-3 pr-4">Player</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Maze Size</th>
                  <th className="py-3 px-4">Opponents</th>
                  <th className="py-3 px-4">Result</th>
                  <th className="py-3 pl-4 text-right">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-body-sm text-body-sm">
                {allMatches.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 pr-4 font-label-lg text-label-lg text-[#0F172A] whitespace-nowrap">
                      {m.username}
                    </td>
                    <td className="py-3 px-4 text-[#475569] whitespace-nowrap">{m.date}</td>
                    <td className="py-3 px-4 text-[#0F172A]">{m.size}</td>
                    <td className="py-3 px-4 text-[#475569]">{m.opponents}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-lg font-label-sm text-label-sm ${
                          m.result === 'Escaped'
                            ? 'bg-emerald-50 text-primary'
                            : 'bg-red-50 text-error'
                        }`}
                      >
                        {m.result}
                      </span>
                    </td>
                    <td className="py-3 pl-4 text-right font-label-lg text-label-lg text-[#0F172A]">
                      {m.time}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </AdminLayout>
  );
}
