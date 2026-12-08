import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { addFriend, removeFriend, getUserAvatar } from '../utils/auth';

/**
 * AddFriendModal
 * --------------
 * Allows a logged-in player to add other registered MazeQuest players by username
 * and view/manage their personal friends list stored in MongoDB.
 */
export default function AddFriendModal({ isOpen, onClose, user, onUserUpdate }) {
  const [friendInput, setFriendInput] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);

  if (!isOpen) return null;

  const friends = user?.friends || [];
  const friendInviteLink = `${window.location.origin}/dashboard?addFriend=${encodeURIComponent(
    user?.username || 'Player'
  )}`;

  const handleCopyFriendLink = () => {
    navigator.clipboard?.writeText(friendInviteLink);
    setLinkCopied(true);
    setTimeout(() => setLinkCopied(false), 1800);
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    const trimmed = friendInput.trim();
    if (!trimmed) {
      setError('Enter a player username');
      return;
    }

    setError('');
    setSuccess('');
    setLoading(true);

    const res = await addFriend(trimmed);
    setLoading(false);

    if (!res.ok) {
      setError(res.error);
      return;
    }

    setSuccess(res.message || `${trimmed} added!`);
    setFriendInput('');
    if (res.user && onUserUpdate) onUserUpdate(res.user);
  };

  const handleRemove = async (name) => {
    const updated = await removeFriend(name);
    if (updated && onUserUpdate) onUserUpdate(updated);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div className="flex items-center gap-2.5">
            <span className="material-symbols-outlined text-primary">person_add</span>
            <h2 className="font-headline-sm text-headline-sm text-[#0F172A]">
              Friends ({friends.length})
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close friends modal"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#475569] hover:text-[#0F172A] hover:bg-slate-100"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Add Friend Form */}
        <div className="p-6 space-y-5">
          <form onSubmit={handleAdd} className="space-y-3">
            <label
              htmlFor="add-friend-input"
              className="block font-label-md text-label-md text-[#475569]"
            >
              Add friend by username
            </label>
            <div className="flex items-center gap-2">
              <input
                id="add-friend-input"
                type="text"
                value={friendInput}
                onChange={(e) => setFriendInput(e.target.value)}
                placeholder="e.g. Arjun_07"
                className="flex-1 bg-[#F8FAFC] border border-slate-300 rounded-xl px-3.5 py-2.5 text-[#0F172A] placeholder:text-slate-400 font-body-md text-body-md focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2.5 rounded-xl bg-primary hover:bg-primary-hover disabled:opacity-60 text-white font-label-lg text-label-lg transition-colors"
              >
                {loading ? 'Adding...' : 'Add'}
              </button>
            </div>

            {error && (
              <p className="text-error font-body-sm text-body-sm flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px]">error</span>
                {error}
              </p>
            )}
            {success && (
              <p className="text-primary font-body-sm text-body-sm flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px]">check_circle</span>
                {success}
              </p>
            )}
          </form>

          {/* Shareable Friend Invite Link */}
          <div className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-2">
            <span className="block font-label-sm text-label-sm text-[#475569]">
              SHARE YOUR ADD-FRIEND LINK
            </span>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={friendInviteLink}
                className="flex-1 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-[#475569] font-body-sm text-body-sm focus:outline-none"
              />
              <button
                type="button"
                onClick={handleCopyFriendLink}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-primary hover:bg-emerald-100 font-label-sm text-label-sm shrink-0 transition-colors"
              >
                <span className="material-symbols-outlined text-[15px]">link</span>
                <span>{linkCopied ? 'Copied!' : 'Copy Link'}</span>
              </button>
            </div>
          </div>

          {/* Friends List */}
          <div className="space-y-2 max-h-60 overflow-y-auto custom-scrollbar">
            {friends.length === 0 ? (
              <div className="p-6 rounded-xl bg-[#F8FAFC] border border-dashed border-slate-300 text-center">
                <p className="font-label-md text-label-md text-[#475569]">No friends added yet</p>
                <p className="font-body-sm text-body-sm text-[#64748B] mt-1">
                  Enter a registered player&apos;s username above to add them!
                </p>
              </div>
            ) : (
              friends.map((name) => (
                <div
                  key={name}
                  className="flex items-center justify-between p-3 rounded-xl bg-[#F8FAFC] border border-slate-200"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      alt={name}
                      src={getUserAvatar(name)}
                      className="w-9 h-9 rounded-full object-cover border border-slate-200 bg-white shrink-0"
                    />
                    <span className="font-label-lg text-label-lg text-[#0F172A] truncate">
                      {name}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Link
                      to="/lobby"
                      onClick={onClose}
                      className="px-2.5 py-1 rounded-lg bg-emerald-50 text-primary border border-emerald-200 font-label-sm text-label-sm hover:bg-emerald-100"
                    >
                      Invite
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleRemove(name)}
                      className="p-1 rounded-lg text-[#64748B] hover:text-error hover:bg-red-50 transition-colors"
                      title="Remove friend"
                    >
                      <span className="material-symbols-outlined text-[18px]">person_remove</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
