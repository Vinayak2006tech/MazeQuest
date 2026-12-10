import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import AddFriendModal from '../components/AddFriendModal';
import { getAuth, getUserAvatar, refreshCurrentUser } from '../utils/auth';

/**
 * LobbyPage (Route: "/lobby")
 * Play / Squad Lobby screen:
 * - Room invite link & "Send Link to Friend" + Add Friend modal
 * - No bots by default; host can click "+ Add Bot" or remove bots
 * - Room settings (Maze Size, Time Limit, Bot Difficulty) & Live Chat
 */
export default function LobbyPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const roomCode = searchParams.get('room') || 'NEON-4821';
  const roomLink = `${window.location.origin}/lobby?room=${roomCode}`;

  const [user, setUser] = useState(() => getAuth()?.user || null);
  const [copied, setCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [mazeSize, setMazeSize] = useState('15x15');
  const [timeLimit, setTimeLimit] = useState('3 min');
  const [botDifficulty, setBotDifficulty] = useState(
    location.state?.difficulty || 'Medium'
  );
  const [bots, setBots] = useState([]); // No bots by default; user adds them via "+ Add Bot"
  const [isReady, setIsReady] = useState(true);
  const [friendsOpen, setFriendsOpen] = useState(false);
  const [selectedFriend, setSelectedFriend] = useState('');
  const [inviteNotice, setInviteNotice] = useState('');

  const playerName = user?.username || 'Player';
  const playerLevel = user?.level ?? 1;
  const friends = user?.friends || [];

  const [messages, setMessages] = useState([
    {
      id: 'c1',
      sender: 'System',
      time: 'Now',
      text: `Room ${roomCode} created. Share the room link to invite friends or add a bot!`,
      type: 'system',
    },
  ]);
  const [chatInput, setChatInput] = useState('');

  useEffect(() => {
    refreshCurrentUser().then((fresh) => {
      if (fresh) setUser(fresh);
    });
  }, []);

  const handleCopyCode = () => {
    navigator.clipboard?.writeText(roomCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleCopyRoomLink = () => {
    navigator.clipboard?.writeText(roomLink);
    setLinkCopied(true);
    setTimeout(() => setLinkCopied(false), 1800);
  };

  const handleSendLinkToFriend = (friendUsername) => {
    const target = (friendUsername || selectedFriend).trim();
    if (!target) return;
    navigator.clipboard?.writeText(roomLink);
    setInviteNotice(`Room link copied & sent to ${target}!`);
    setMessages((prev) => [
      ...prev,
      {
        id: `inv-${Date.now()}`,
        sender: 'System',
        time: new Date().toTimeString().slice(0, 5),
        text: `Room invite link (${roomLink}) sent to ${target}.`,
        type: 'system',
      },
    ]);
    setTimeout(() => setInviteNotice(''), 3000);
  };

  // Add an AI Bot to the lobby squad
  const handleAddBot = () => {
    if (bots.length >= 3) return;
    const newBot = {
      id: `bot-${Date.now()}`,
      name: `AI Bot #${bots.length + 1} (${botDifficulty})`,
      difficulty: botDifficulty,
    };
    setBots((prev) => [...prev, newBot]);
  };

  // Remove a specific AI Bot from the lobby squad
  const handleRemoveBot = (botId) => {
    setBots((prev) => prev.filter((b) => b.id !== botId));
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed) return;
    const now = new Date().toTimeString().slice(0, 5);
    setMessages((prev) => [
      ...prev,
      {
        id: `msg-${Date.now()}`,
        sender: playerName,
        time: now,
        text: trimmed,
        type: 'player',
      },
    ]);
    setChatInput('');
  };

  const totalSlots = 1 + bots.length;

  return (
    <div className="min-h-screen flex flex-col sci-fi-grid">
      <Navbar variant="app" />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col gap-6">
        {/* Room Header */}
        <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-slate-200 rounded-xl px-6 py-4 shadow-sm">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-3">
              <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-primary font-label-md text-label-md border border-emerald-200">
                LOBBY
              </span>
              <h1 className="font-headline-md text-headline-md text-[#0F172A]">
                Room: {roomCode}
              </h1>
            </div>
            <button
              type="button"
              onClick={handleCopyCode}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#F1F5F9] border border-slate-200 text-[#475569] hover:text-[#0F172A] hover:border-primary/50 transition-all duration-200 font-label-md text-label-md"
            >
              <span className="material-symbols-outlined text-[16px]">content_copy</span>
              <span>{copied ? 'Code Copied!' : 'Copy Code'}</span>
            </button>
            <button
              type="button"
              onClick={handleCopyRoomLink}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-primary hover:bg-emerald-100 transition-all duration-200 font-label-md text-label-md"
            >
              <span className="material-symbols-outlined text-[16px]">link</span>
              <span>{linkCopied ? 'Room Link Copied!' : 'Copy Room Link'}</span>
            </button>
          </div>

          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 text-[#475569] hover:text-error transition-colors duration-200 font-label-lg text-label-lg self-start sm:self-auto"
          >
            <span className="material-symbols-outlined text-[18px]">logout</span>
            <span>Leave room</span>
          </Link>
        </section>

        {/* 12-Column Lobby Grid */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1">
          {/* Left Panel: Squad + Send Room Link to Friend + Add Bot (4 Columns) */}
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 flex flex-col gap-4 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-headline-sm text-headline-sm text-[#0F172A]">
                Players ({totalSlots}/4)
              </h2>
              <button
                type="button"
                onClick={() => setFriendsOpen(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-primary hover:bg-emerald-100 font-label-sm text-label-sm transition-colors"
              >
                <span className="material-symbols-outlined text-[15px]">person_add</span>
                <span>Add Friend</span>
              </button>
            </div>

            {/* Current Player Slot */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between p-3 rounded-xl bg-[#F8FAFC] border border-slate-200 border-l-2 border-l-primary">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full overflow-hidden border border-primary/40 bg-[#F1F5F9] shrink-0">
                    <img
                      alt={playerName}
                      className="w-full h-full object-cover"
                      src={getUserAvatar(playerName)}
                    />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-label-lg text-label-lg text-[#0F172A]">
                        {playerName}
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-primary border border-emerald-200 font-label-sm text-label-sm">
                        YOU
                      </span>
                    </div>
                    <span className="font-body-sm text-body-sm text-[#475569]">
                      Host • Lv. {playerLevel}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-primary">
                  <span
                    className="material-symbols-outlined text-[20px]"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    check_circle
                  </span>
                  <span className="font-label-md text-label-md">
                    {isReady ? 'Ready' : 'Waiting'}
                  </span>
                </div>
              </div>

              {/* Added AI Bots (empty until user clicks "+ Add Bot") */}
              {bots.map((bot) => (
                <div
                  key={bot.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-purple-50/70 border border-purple-200"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full flex items-center justify-center bg-purple-100 border border-purple-300 text-secondary shrink-0">
                      <span className="material-symbols-outlined text-[22px]">smart_toy</span>
                    </div>
                    <div>
                      <span className="font-label-lg text-label-lg text-secondary block">
                        {bot.name}
                      </span>
                      <span className="font-body-sm text-body-sm text-[#475569]">
                        Autonomous Hunter
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveBot(bot.id)}
                    className="px-2 py-1 rounded-lg bg-white border border-purple-200 text-error hover:bg-red-50 font-label-sm text-label-sm transition-colors"
                    title="Remove Bot"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>

            {/* Add Bot Button */}
            <button
              type="button"
              onClick={handleAddBot}
              disabled={bots.length >= 3}
              className="w-full py-2.5 px-4 rounded-xl border border-dashed border-secondary/50 bg-purple-50/50 hover:bg-purple-50 disabled:opacity-50 text-secondary font-label-lg text-label-lg flex items-center justify-center gap-2 transition-colors"
            >
              <span className="material-symbols-outlined text-[20px]">smart_toy</span>
              <span>{bots.length >= 3 ? 'Max Bots Added (3)' : `+ Add Bot (${botDifficulty})`}</span>
            </button>

            {/* Invite Friend by Sending Room Link */}
            <div className="mt-auto pt-3 border-t border-slate-200 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-label-md text-label-md text-[#475569]">
                  Send Room Link to Friend
                </span>
              </div>

              <div className="flex items-center gap-2">
                {friends.length > 0 ? (
                  <select
                    value={selectedFriend}
                    onChange={(e) => setSelectedFriend(e.target.value)}
                    className="flex-1 bg-[#F8FAFC] border border-slate-300 rounded-xl px-3 py-2 text-[#0F172A] font-body-sm text-body-sm focus:border-primary focus:ring-1 focus:ring-primary"
                  >
                    <option value="">Select a friend...</option>
                    {friends.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    value={selectedFriend}
                    onChange={(e) => setSelectedFriend(e.target.value)}
                    placeholder="Friend username..."
                    className="flex-1 bg-[#F8FAFC] border border-slate-300 rounded-xl px-3 py-2 text-[#0F172A] placeholder:text-slate-400 font-body-sm text-body-sm focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                )}
                <button
                  type="button"
                  onClick={() => handleSendLinkToFriend()}
                  className="px-3.5 py-2 rounded-xl bg-primary hover:bg-primary-hover text-white font-label-md text-label-md shrink-0 transition-colors"
                >
                  Send Link
                </button>
              </div>

              {inviteNotice && (
                <p className="font-body-sm text-body-sm text-primary flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px]">check_circle</span>
                  {inviteNotice}
                </p>
              )}
            </div>
          </div>

          {/* Center Panel: Room Settings Card (4 Columns) */}
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 flex flex-col gap-5 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-headline-sm text-headline-sm text-[#0F172A]">Room Settings</h2>
              <span className="material-symbols-outlined text-[#475569] text-[20px]">tune</span>
            </div>

            {/* Maze Size Selector */}
            <div className="flex flex-col gap-2">
              <label className="font-label-md text-label-md text-[#475569]">Maze Size</label>
              <div className="grid grid-cols-3 gap-2">
                {['15x15', '25x25', '35x35'].map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setMazeSize(size)}
                    className={`py-2 rounded-xl border font-label-md text-label-md transition-all ${
                      mazeSize === size
                        ? 'border-primary bg-emerald-50 text-primary'
                        : 'border-slate-200 bg-[#F8FAFC] text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Time Limit Selector */}
            <div className="flex flex-col gap-2">
              <label className="font-label-md text-label-md text-[#475569]">Time Limit</label>
              <div className="grid grid-cols-3 gap-2">
                {['2 min', '3 min', '5 min'].map((limit) => (
                  <button
                    key={limit}
                    type="button"
                    onClick={() => setTimeLimit(limit)}
                    className={`py-2 rounded-xl border font-label-md text-label-md transition-all ${
                      timeLimit === limit
                        ? 'border-primary bg-emerald-50 text-primary'
                        : 'border-slate-200 bg-[#F8FAFC] text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {limit}
                  </button>
                ))}
              </div>
            </div>

            {/* Bot Difficulty Selector (for "+ Add Bot") */}
            <div className="flex flex-col gap-3 p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-secondary text-[20px]">
                    smart_toy
                  </span>
                  <span className="font-label-lg text-label-lg text-[#0F172A]">
                    Bot Difficulty
                  </span>
                </div>
                <span className="font-label-sm text-label-sm text-secondary">
                  {bots.length} Active
                </span>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {['Easy', 'Medium', 'Hard', 'Nightmare'].map((diff) => (
                  <button
                    key={diff}
                    type="button"
                    onClick={() => setBotDifficulty(diff)}
                    className={`py-1.5 rounded-lg border font-label-sm text-label-sm transition-all ${
                      botDifficulty === diff
                        ? diff === 'Nightmare'
                          ? 'border-error bg-red-50 text-error'
                          : 'border-secondary bg-purple-100 text-secondary'
                        : 'border-slate-200 bg-white text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {diff}
                  </button>
                ))}
              </div>
            </div>

            {/* Maze Preview Thumbnail */}
            <div className="flex flex-col gap-2 mt-auto">
              <div className="flex items-center justify-between">
                <span className="font-label-md text-label-md text-[#475569]">Maze Preview</span>
                <span className="font-label-sm text-label-sm text-primary">Seed #8841</span>
              </div>
              <div className="relative w-full h-36 rounded-xl overflow-hidden border border-slate-200 bg-[#F1F5F9] sci-fi-grid flex items-center justify-center">
                <div className="grid grid-cols-7 gap-1 opacity-75">
                  {Array.from({ length: 28 }).map((_, i) => (
                    <span
                      key={i}
                      className={`w-3.5 h-3.5 rounded-sm ${
                        i % 3 === 0 ? 'bg-slate-300' : i === 27 ? 'bg-primary' : 'bg-white'
                      }`}
                    />
                  ))}
                </div>
                <span className="absolute bottom-2.5 left-3 font-label-sm text-label-sm text-[#0F172A] bg-white/90 px-2 py-0.5 rounded border border-slate-200 shadow-sm">
                  {mazeSize} • {timeLimit}
                </span>
              </div>
            </div>
          </div>

          {/* Right Panel: Live Chat (4 Columns) */}
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 flex flex-col gap-4 h-[420px] lg:h-auto shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-headline-sm text-headline-sm text-[#0F172A]">Live Chat</h2>
              <span className="flex items-center gap-1.5 font-label-sm text-label-sm text-primary">
                <span className="w-2 h-2 rounded-full bg-primary-container animate-pulse" />
                LIVE
              </span>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col gap-3 pr-1">
              {messages.map((msg) => (
                <div key={msg.id} className="flex flex-col gap-1">
                  <div className="flex items-baseline justify-between">
                    <span
                      className={`font-label-md text-label-md ${
                        msg.type === 'player'
                          ? 'text-primary'
                          : msg.type === 'system'
                          ? 'text-secondary'
                          : 'text-[#0F172A]'
                      }`}
                    >
                      {msg.sender}
                    </span>
                    <span className="font-body-sm text-body-sm text-[#64748B]">{msg.time}</span>
                  </div>
                  <p
                    className={`px-3 py-2 rounded-xl border ${
                      msg.type === 'system'
                        ? 'font-body-sm text-body-sm text-purple-900 bg-purple-50 border-purple-200 italic'
                        : 'font-body-md text-body-md text-[#0F172A] bg-[#F8FAFC] border-slate-200 rounded-tl-none'
                    }`}
                  >
                    {msg.text}
                  </p>
                </div>
              ))}
            </div>

            <form
              onSubmit={handleSendMessage}
              className="flex items-center gap-2 pt-2 border-t border-slate-200"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Type a message..."
                className="flex-1 bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-[#0F172A] placeholder:text-[#64748B] font-body-md text-body-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
              />
              <button
                type="submit"
                aria-label="Send message"
                className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-primary hover:bg-primary hover:text-white transition-all duration-200"
              >
                <span className="material-symbols-outlined text-[20px]">send</span>
              </button>
            </form>
          </div>
        </section>

        {/* Bottom Action Bar */}
        <section className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-4 pt-2">
          <button
            type="button"
            onClick={() => setIsReady((prev) => !prev)}
            className={`px-8 py-3.5 rounded-xl font-headline-sm text-headline-sm shadow-md transition-all duration-200 flex items-center justify-center gap-2 ${
              isReady
                ? 'bg-emerald-50 border border-primary text-primary hover:bg-emerald-100'
                : 'bg-primary hover:bg-primary-hover text-white'
            }`}
          >
            <span className="material-symbols-outlined text-[22px]">
              {isReady ? 'check_circle' : 'bolt'}
            </span>
            <span>{isReady ? 'Ready (Click to Cancel)' : 'Ready'}</span>
          </button>

          <button
            type="button"
            onClick={() =>
              navigate('/game', {
                state: { difficulty: botDifficulty, mazeSize, timeLimit },
              })
            }
            className="px-6 py-3.5 rounded-xl bg-primary hover:bg-primary-hover text-white font-label-lg text-label-lg neon-glow-green flex items-center justify-center gap-2 transition-all duration-200"
          >
            <span className="material-symbols-outlined text-[20px]">play_arrow</span>
            <span>Start Match</span>
          </button>
        </section>
      </main>

      <Footer />

      <AddFriendModal
        isOpen={friendsOpen}
        onClose={() => setFriendsOpen(false)}
        user={user}
        onUserUpdate={setUser}
      />
    </div>
  );
}
