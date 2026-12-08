import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminLayout from '../components/AdminLayout';
import { API_BASE_URL, getAuth, clearAuth, getUserAvatar, formatSeconds } from '../utils/auth';

/**
 * AdminUsersPage (Route: "/admin/users")
 * Dedicated user management page with live MongoDB search, pagination,
 * View User modal, Ban/Unban, and Delete actions.
 */
export default function AdminUsersPage() {
  const navigate = useNavigate();
  const token = getAuth()?.token;

  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [actionLoadingId, setActionLoadingId] = useState(null);

  const fetchUsers = useCallback(
    async (page = 1, search = '') => {
      if (!token) return;
      setLoading(true);
      setError('');
      try {
        const res = await fetch(
          `${API_BASE_URL}/api/admin/users?page=${page}&limit=20&search=${encodeURIComponent(
            search
          )}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (res.status === 401 || res.status === 403) {
          clearAuth();
          navigate('/admin/login', { replace: true });
          return;
        }
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to load users');
        setUsers(data.users || []);
        setPagination(data.pagination || { page: 1, totalPages: 1, total: 0 });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    },
    [navigate, token]
  );

  useEffect(() => {
    const timer = setTimeout(() => fetchUsers(1, searchQuery), 250);
    return () => clearTimeout(timer);
  }, [fetchUsers, searchQuery]);

  const handleToggleBan = async (user) => {
    const nextStatus = user.status === 'active' ? 'banned' : 'active';
    setActionLoadingId(user._id);
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/users/${user._id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update status');
      setUsers((prev) => prev.map((u) => (u._id === user._id ? data.user : u)));
      if (selectedUser?._id === user._id) setSelectedUser(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleDeleteUser = async (userId) => {
    setActionLoadingId(userId);
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/users/${userId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete user');
      setUsers((prev) => prev.filter((u) => u._id !== userId));
      if (selectedUser?._id === userId) setSelectedUser(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoadingId(null);
    }
  };

  return (
    <AdminLayout
      title={`Users (${pagination.total})`}
      subtitle="Manage player accounts, bans, and profile details"
      onRefresh={() => fetchUsers(pagination.page, searchQuery)}
    >
      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-error font-body-md">
          {error}
        </div>
      )}

      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-sm flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-headline-sm text-headline-sm text-[#0F172A]">Player Accounts</h2>
          <div className="relative">
            <span className="material-symbols-outlined text-[18px] text-[#475569] absolute left-3 top-1/2 -translate-y-1/2">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search username or email..."
              className="pl-9 pr-3 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200 text-[#0F172A] placeholder:text-slate-400 font-body-sm text-body-sm focus:border-primary focus:ring-0 w-full sm:w-72"
            />
          </div>
        </div>

        {loading ? (
          <div className="py-12 text-center text-[#64748B]">Loading users from MongoDB...</div>
        ) : users.length === 0 ? (
          <div className="py-12 text-center text-[#64748B]">No users found.</div>
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto custom-scrollbar">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-[#475569] font-label-md text-label-md whitespace-nowrap">
                    <th className="py-3 pr-4">Username</th>
                    <th className="py-3 px-4">Email</th>
                    <th className="py-3 px-4">Level</th>
                    <th className="py-3 px-4">Games</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 pl-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-body-sm text-body-sm">
                  {users.map((u) => (
                    <tr key={u._id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 pr-4 font-label-lg text-label-lg text-[#0F172A] whitespace-nowrap">
                        {u.username}
                      </td>
                      <td className="py-3 px-4 text-[#475569] whitespace-nowrap">{u.email}</td>
                      <td className="py-3 px-4 text-[#0F172A]">{u.level}</td>
                      <td className="py-3 px-4 text-[#0F172A]">{u.gamesPlayed}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-lg border font-label-sm text-label-sm capitalize ${
                            u.status === 'active'
                              ? 'bg-emerald-50 text-primary border-emerald-200/60'
                              : 'bg-red-50 text-error border-red-200/60'
                          }`}
                        >
                          {u.status}
                        </span>
                      </td>
                      <td className="py-3 pl-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedUser(u)}
                            className="px-2.5 py-1 rounded-lg border border-slate-200 text-[#0F172A] hover:border-primary hover:text-primary font-label-sm text-label-sm"
                          >
                            View
                          </button>
                          <button
                            type="button"
                            disabled={actionLoadingId === u._id}
                            onClick={() => handleToggleBan(u)}
                            className={`px-2.5 py-1 rounded-lg font-label-sm text-label-sm disabled:opacity-50 ${
                              u.status === 'active'
                                ? 'bg-red-50 text-error hover:bg-red-100'
                                : 'bg-emerald-50 text-primary hover:bg-emerald-100'
                            }`}
                          >
                            {u.status === 'active' ? 'Ban' : 'Unban'}
                          </button>
                          <button
                            type="button"
                            disabled={actionLoadingId === u._id}
                            onClick={() => handleDeleteUser(u._id)}
                            className="p-1 rounded-lg text-[#64748B] hover:text-error hover:bg-red-50"
                            title="Delete user"
                          >
                            <span className="material-symbols-outlined text-[18px]">delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="md:hidden flex flex-col gap-3">
              {users.map((u) => (
                <div
                  key={u._id}
                  className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-label-lg text-label-lg text-[#0F172A] truncate">
                        {u.username}
                      </p>
                      <p className="font-body-sm text-body-sm text-[#475569] truncate">
                        {u.email}
                      </p>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-lg border font-label-sm text-label-sm capitalize shrink-0 ${
                        u.status === 'active'
                          ? 'bg-emerald-50 text-primary border-emerald-200/60'
                          : 'bg-red-50 text-error border-red-200/60'
                      }`}
                    >
                      {u.status}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-body-sm text-[#475569]">
                    <span>Lv. {u.level} • {u.gamesPlayed} games</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedUser(u)}
                        className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[#0F172A] font-label-sm"
                      >
                        View
                      </button>
                      <button
                        type="button"
                        disabled={actionLoadingId === u._id}
                        onClick={() => handleToggleBan(u)}
                        className={`px-2.5 py-1 rounded-lg font-label-sm ${
                          u.status === 'active' ? 'bg-red-50 text-error' : 'bg-emerald-50 text-primary'
                        }`}
                      >
                        {u.status === 'active' ? 'Ban' : 'Unban'}
                      </button>
                      <button
                        type="button"
                        disabled={actionLoadingId === u._id}
                        onClick={() => handleDeleteUser(u._id)}
                        className="p-1 rounded-lg text-[#64748B] hover:text-error"
                      >
                        <span className="material-symbols-outlined text-[18px]">delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <span className="font-body-sm text-body-sm text-[#475569]">
                  Page {pagination.page} of {pagination.totalPages}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={pagination.page <= 1}
                    onClick={() => fetchUsers(pagination.page - 1, searchQuery)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 text-label-sm disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={pagination.page >= pagination.totalPages}
                    onClick={() => fetchUsers(pagination.page + 1, searchQuery)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 text-label-sm disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </section>

      {selectedUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
          onClick={() => setSelectedUser(null)}
        >
          <div
            className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-2xl p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div className="flex items-center gap-3">
                <img
                  alt={selectedUser.username}
                  src={getUserAvatar(selectedUser.username)}
                  className="w-12 h-12 rounded-xl border border-slate-200 bg-slate-100"
                />
                <div>
                  <h3 className="font-headline-sm text-headline-sm text-[#0F172A]">
                    {selectedUser.username}
                  </h3>
                  <p className="font-body-sm text-body-sm text-[#475569]">{selectedUser.email}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="p-1.5 rounded-lg text-[#475569] hover:bg-slate-100"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200">
                <span className="block font-label-sm text-label-sm text-[#475569]">LEVEL / XP</span>
                <span className="font-headline-sm text-headline-sm text-primary">
                  Lv. {selectedUser.level} ({selectedUser.xp} XP)
                </span>
              </div>
              <div className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200">
                <span className="block font-label-sm text-label-sm text-[#475569]">BEST TIME</span>
                <span className="font-headline-sm text-headline-sm text-[#0F172A]">
                  {formatSeconds(selectedUser.bestTime)}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200">
                <span className="block font-label-sm text-label-sm text-[#475569]">WINS / GAMES</span>
                <span className="font-headline-sm text-headline-sm text-[#0F172A]">
                  {selectedUser.wins} / {selectedUser.gamesPlayed}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200">
                <span className="block font-label-sm text-label-sm text-[#475569]">STATUS</span>
                <span
                  className={`font-headline-sm text-headline-sm capitalize ${
                    selectedUser.status === 'active' ? 'text-primary' : 'text-error'
                  }`}
                >
                  {selectedUser.status}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => handleToggleBan(selectedUser)}
                className={`px-4 py-2 rounded-xl font-label-lg text-label-lg ${
                  selectedUser.status === 'active'
                    ? 'bg-red-50 text-error hover:bg-red-100'
                    : 'bg-emerald-50 text-primary hover:bg-emerald-100'
                }`}
              >
                {selectedUser.status === 'active' ? 'Ban User' : 'Unban User'}
              </button>
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-[#0F172A] font-label-lg text-label-lg hover:bg-slate-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
