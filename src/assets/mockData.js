/**
 * MazeQuest Mock Data
 * -------------------
 * Centralized mock datasets for all pages (no backend / Socket.IO yet).
 * Each export can later be replaced by REST API calls or WebSocket events.
 */

// Current logged-in player profile (used in Navbar, Dashboard, Profile)
export const CURRENT_PLAYER = {
  username: 'Arjun_07',
  displayName: 'Arjun',
  level: 7,
  xp: 14200,
  nextLevelXp: 16000,
  coins: 2450,
  globalRank: '#126',
  joined: 'Oct 2024',
  division: 'Tactical Division',
  season: 'SEASON 04',
  avatar:
    'https://api.dicebear.com/9.x/bottts-neutral/svg?seed=Arjun07&backgroundColor=d1fae5',
};

// Dashboard summary stat cards
export const DASHBOARD_STATS = [
  {
    id: 'games',
    label: 'Games played',
    value: '42',
    icon: 'sports_esports',
    tone: 'neutral',
  },
  {
    id: 'wins',
    label: 'Wins',
    value: '18',
    icon: 'emoji_events',
    tone: 'primary',
  },
  {
    id: 'best-time',
    label: 'Best time',
    value: '00:48',
    icon: 'timer',
    tone: 'secondary',
  },
  {
    id: 'rank',
    label: 'Global rank',
    value: '#126',
    icon: 'leaderboard',
    tone: 'primary',
  },
];

// Dashboard recent matches sidebar
export const RECENT_MATCHES = [
  { id: 1, size: '25x25', result: 'Win', opponents: 'vs. Nova_X, Kael', time: '00:48' },
  { id: 2, size: '30x30', result: 'Loss', opponents: 'vs. AI Bot (Hard)', time: '01:32' },
  { id: 3, size: '20x20', result: 'Win', opponents: 'vs. Zara_99', time: '00:54' },
  { id: 4, size: '25x25', result: 'Win', opponents: 'vs. 3 Players', time: '01:05' },
  { id: 5, size: '15x15', result: 'Loss', opponents: 'vs. Orion_V', time: '00:41' },
];

// Dashboard friends online row
export const FRIENDS_ONLINE = [
  {
    id: 'zara',
    name: 'Zara_99',
    status: 'In Lobby',
    isActive: true,
    avatar: 'https://api.dicebear.com/9.x/bottts-neutral/svg?seed=Zara99&backgroundColor=ede9fe',
  },
  {
    id: 'nova',
    name: 'Nova_X',
    status: 'Playing 25x25',
    isActive: false,
    avatar: 'https://api.dicebear.com/9.x/bottts-neutral/svg?seed=NovaX&backgroundColor=d1fae5',
  },
  {
    id: 'kael',
    name: 'Kael',
    status: 'Online',
    isActive: true,
    avatar: 'https://api.dicebear.com/9.x/bottts-neutral/svg?seed=Kael&backgroundColor=e0f2fe',
  },
  {
    id: 'orion',
    name: 'Orion_V',
    status: 'In Queue',
    isActive: false,
    avatar: 'https://api.dicebear.com/9.x/bottts-neutral/svg?seed=OrionV&backgroundColor=fef3c7',
  },
];

// Lobby squad roster
export const LOBBY_PLAYERS = [
  {
    id: 'p1',
    name: 'Vortex_99',
    isYou: true,
    role: 'Host • Lv. 24',
    ready: true,
    isBot: false,
    avatar: 'https://api.dicebear.com/9.x/bottts-neutral/svg?seed=Vortex99&backgroundColor=d1fae5',
  },
  {
    id: 'p2',
    name: 'NovaPulse',
    isYou: false,
    role: 'Lv. 19',
    ready: true,
    isBot: false,
    avatar: 'https://api.dicebear.com/9.x/bottts-neutral/svg?seed=NovaPulse&backgroundColor=e0f2fe',
  },
  {
    id: 'p3',
    name: 'Kael_Zero',
    isYou: false,
    role: 'Lv. 14',
    ready: false,
    isBot: false,
    avatar: 'https://api.dicebear.com/9.x/bottts-neutral/svg?seed=KaelZero&backgroundColor=f1f5f9',
  },
  {
    id: 'bot1',
    name: 'AI Bot - Medium',
    isYou: false,
    role: 'Autonomous Hunter',
    ready: true,
    isBot: true,
    avatar: '',
  },
];

// Initial lobby chat messages
export const INITIAL_LOBBY_CHAT = [
  {
    id: 'c1',
    sender: 'Vortex_99',
    time: '14:02',
    text: "25x25 with Medium AI bot, let's see who escapes first.",
    type: 'player',
  },
  {
    id: 'c2',
    sender: 'NovaPulse',
    time: '14:03',
    text: 'Ready! Watch the north corridor, the bot usually flanks there.',
    type: 'other',
  },
  {
    id: 'c3',
    sender: 'AI Bot - Medium',
    time: '14:03',
    text: 'Pathfinding module calibrated. Awaiting match start.',
    type: 'bot',
  },
];

// Match Result standings table
export const MATCH_RESULT_STANDINGS = [
  {
    rank: 1,
    name: 'NovaRunner',
    isYou: true,
    isBot: false,
    finishTime: '00:52',
    score: '2,450',
    avatar: 'https://api.dicebear.com/9.x/bottts-neutral/svg?seed=NovaRunner&backgroundColor=d1fae5',
  },
  {
    rank: 2,
    name: 'Nexus-AI',
    isYou: false,
    isBot: true,
    finishTime: '00:58',
    score: '2,180',
    avatar: 'https://api.dicebear.com/9.x/bottts-neutral/svg?seed=NexusAI&backgroundColor=ede9fe',
  },
  {
    rank: 3,
    name: 'Kaelen_V',
    isYou: false,
    isBot: false,
    finishTime: '01:04',
    score: '1,890',
    avatar: 'https://api.dicebear.com/9.x/bottts-neutral/svg?seed=KaelenV&backgroundColor=e0f2fe',
  },
  {
    rank: 4,
    name: 'Cipher_09',
    isYou: false,
    isBot: false,
    finishTime: '01:15',
    score: '1,540',
    avatar: 'https://api.dicebear.com/9.x/bottts-neutral/svg?seed=Cipher09&backgroundColor=fef3c7',
  },
];

// Global Leaderboard entries
export const LEADERBOARD_ENTRIES = [
  {
    rank: 1,
    player: 'NovaStrike',
    wins: 312,
    games: 380,
    bestTime: '00:34.18',
    winRate: '82.1%',
    points: '16,490',
    mazeSize: '25x25',
    avatar: 'https://api.dicebear.com/9.x/bottts-neutral/svg?seed=NovaStrike&backgroundColor=fef3c7',
  },
  {
    rank: 2,
    player: 'Kaelen_V',
    wins: 284,
    games: 365,
    bestTime: '00:38.42',
    winRate: '77.8%',
    points: '14,820',
    mazeSize: '25x25',
    avatar: 'https://api.dicebear.com/9.x/bottts-neutral/svg?seed=KaelenV&backgroundColor=e2e8f0',
  },
  {
    rank: 3,
    player: 'CipherZero',
    wins: 269,
    games: 358,
    bestTime: '00:40.05',
    winRate: '75.1%',
    points: '13,910',
    mazeSize: '25x25',
    avatar: 'https://api.dicebear.com/9.x/bottts-neutral/svg?seed=CipherZero&backgroundColor=ffedd5',
  },
  {
    rank: 4,
    player: 'Vortex99',
    wins: 241,
    games: 330,
    bestTime: '00:41.89',
    winRate: '73.0%',
    points: '12,640',
    mazeSize: '25x25',
  },
  {
    rank: 5,
    player: 'EchoRunner',
    wins: 228,
    games: 319,
    bestTime: '00:42.34',
    winRate: '71.5%',
    points: '11,980',
    mazeSize: '25x25',
  },
  {
    rank: 6,
    player: 'NeonPulse',
    wins: 215,
    games: 310,
    bestTime: '00:43.11',
    winRate: '69.4%',
    points: '11,320',
    mazeSize: '15x15',
  },
  {
    rank: 7,
    player: 'Spectre_AI',
    wins: 198,
    games: 290,
    bestTime: '00:44.02',
    winRate: '68.3%',
    points: '10,850',
    mazeSize: '35x35',
  },
  {
    rank: 8,
    player: 'GridPhantom',
    wins: 189,
    games: 284,
    bestTime: '00:44.78',
    winRate: '66.5%',
    points: '10,210',
    mazeSize: '25x25',
  },
  {
    rank: 9,
    player: 'ByteShift',
    wins: 176,
    games: 271,
    bestTime: '00:45.60',
    winRate: '64.9%',
    points: '9,740',
    mazeSize: '15x15',
  },
  {
    rank: 10,
    player: 'Arjun_07',
    wins: 84,
    games: 128,
    bestTime: '00:42.80',
    winRate: '65.6%',
    points: '8,420',
    mazeSize: '25x25',
    isCurrentUser: true,
  },
];

// Profile page 8-card telemetry
export const PROFILE_STATS = [
  { id: 'games', label: 'Games played', value: '128', icon: 'sports_esports', tone: 'primary' },
  { id: 'wins', label: 'Wins', value: '84', icon: 'emoji_events', tone: 'primary' },
  { id: 'losses', label: 'Losses', value: '44', icon: 'close', tone: 'error' },
  { id: 'winrate', label: 'Win rate', value: '65.6%', icon: 'trending_up', tone: 'primary' },
  { id: 'best', label: 'Best time', value: '00:42.8', icon: 'bolt', tone: 'secondary' },
  { id: 'avg', label: 'Average time', value: '01:18.4', icon: 'timer', tone: 'neutral' },
  { id: 'xp', label: 'Total XP', value: '14,200', icon: 'auto_awesome', tone: 'primary' },
  { id: 'streak', label: 'Current streak', value: '5 Wins', icon: 'local_fire_department', tone: 'primary' },
];

// Profile achievements
export const PROFILE_ACHIEVEMENTS = [
  { id: 'a1', title: 'First Escape', unlocked: true, accent: 'primary', icon: 'directions_run' },
  { id: 'a2', title: 'Beat the Bot', unlocked: true, accent: 'secondary', icon: 'smart_toy' },
  { id: 'a3', title: 'Speedrunner', unlocked: true, accent: 'primary', icon: 'speed' },
  { id: 'a4', title: '10 Wins', unlocked: true, accent: 'primary', icon: 'workspace_premium' },
  { id: 'a5', title: 'Night Owl', unlocked: true, accent: 'secondary', icon: 'nights_stay' },
  { id: 'a6', title: 'Flawless Run', unlocked: false, accent: 'muted', icon: 'shield' },
  { id: 'a7', title: 'Maze Master', unlocked: false, accent: 'muted', icon: 'explore' },
  { id: 'a8', title: 'Grand Champion', unlocked: false, accent: 'muted', icon: 'crown' },
];

// Profile match history
export const PROFILE_MATCH_HISTORY = [
  { id: 'm1', date: 'May 14, 2025', size: '32×32', opponents: 'Kairo_99, NovaBot', result: 'Escaped', time: '00:48.2' },
  { id: 'm2', date: 'May 13, 2025', size: '48×48', opponents: 'Vex_X, Sentinel_AI', result: 'Escaped', time: '01:12.5' },
  { id: 'm3', date: 'May 12, 2025', size: '32×32', opponents: 'Zeph_01, ApexBot', result: 'Eliminated', time: '01:45.0' },
  { id: 'm4', date: 'May 10, 2025', size: '24×24', opponents: 'Luna_77', result: 'Escaped', time: '00:42.8' },
  { id: 'm5', date: 'May 09, 2025', size: '48×48', opponents: 'Orion_42, EchoBot', result: 'Eliminated', time: '02:04.1' },
];

// Admin panel KPI cards
export const ADMIN_STATS = [
  { id: 'users', label: 'Total users', value: '1,240', badge: '+12.4%', badgeTone: 'primary', icon: 'group' },
  { id: 'active', label: 'Active today', value: '86', badge: 'Live', badgeTone: 'primary', icon: 'bolt' },
  { id: 'matches', label: 'Matches today', value: '312', badge: '+8.1%', badgeTone: 'secondary', icon: 'sports_esports' },
  { id: 'avgtime', label: 'Average match time', value: '01:38', badge: '-4s', badgeTone: 'neutral', icon: 'timer' },
];

// Admin panel 7-day bar chart data (Players vs AI Bot wins)
export const ADMIN_WEEKLY_WINS = [
  { day: 'Mon', players: 68, bot: 42 },
  { day: 'Tue', players: 74, bot: 48 },
  { day: 'Wed', players: 61, bot: 55 },
  { day: 'Thu', players: 82, bot: 39 },
  { day: 'Fri', players: 77, bot: 44 },
  { day: 'Sat', players: 90, bot: 51 },
  { day: 'Sun', players: 85, bot: 46 },
];

// Admin panel user moderation table
export const ADMIN_USERS = [
  { id: 'u1', username: 'Kaelen_Vex', email: 'kaelen.vex@mazequest.io', level: 42, games: 284, status: 'Active' },
  { id: 'u2', username: 'NyxRunner', email: 'nyx.runner@cybermail.net', level: 38, games: 219, status: 'Active' },
  { id: 'u3', username: 'ZeroTrace_99', email: 'zerotrace99@proton.me', level: 19, games: 74, status: 'Banned' },
  { id: 'u4', username: 'AetherPulse', email: 'aether.p@gridnode.org', level: 31, games: 165, status: 'Active' },
  { id: 'u5', username: 'CipherDrift', email: 'cipher.drift@mazequest.io', level: 27, games: 132, status: 'Active' },
];

// Admin panel top players sidebar
export const ADMIN_TOP_PLAYERS = [
  { rank: 1, name: 'Kaelen_Vex', meta: 'Lvl 42 • 284 games', winRate: '78.4%' },
  { rank: 2, name: 'NyxRunner', meta: 'Lvl 38 • 219 games', winRate: '74.1%' },
  { rank: 3, name: 'AetherPulse', meta: 'Lvl 31 • 165 games', winRate: '71.8%' },
  { rank: 4, name: 'CipherDrift', meta: 'Lvl 27 • 132 games', winRate: '69.2%' },
];

/**
 * 15x15 Maze Grid for GameplayPage (0 = open corridor, 1 = wall, 2 = exit)
 * Guaranteed solvable path from (1, 1) to (13, 13).
 */
export const SAMPLE_MAZE_GRID = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1],
  [1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1],
  [1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1],
  [1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 0, 1],
  [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1],
  [1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1],
  [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1],
  [1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 0, 1],
  [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1],
  [1, 1, 1, 0, 1, 0, 1, 1, 1, 1, 1, 0, 1, 0, 1],
  [1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1],
  [1, 0, 1, 1, 1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 2, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
];
