import React from 'react';
import { Link } from 'react-router-dom';

/**
 * Shared Footer matching Stitch's light slate footer bar.
 */
export default function Footer() {
  return (
    <footer className="w-full bg-bg-secondary border-t border-slate-200 mt-auto">
      <div className="flex flex-col md:flex-row justify-between items-center w-full px-6 py-6 max-w-7xl mx-auto gap-4">
        <p className="font-body-sm text-body-sm text-[#475569]">
          © 2025 MazeQuest. All rights reserved.
        </p>
        <nav className="flex items-center gap-6">
          <Link
            to="/"
            className="font-label-md text-label-md text-[#475569] hover:text-[#0F172A] transition-all duration-200"
          >
            About
          </Link>
          <Link
            to="/leaderboard"
            className="font-label-md text-label-md text-[#475569] hover:text-[#0F172A] transition-all duration-200"
          >
            Rankings
          </Link>
          <Link
            to="/lobby"
            className="font-label-md text-label-md text-[#475569] hover:text-[#0F172A] transition-all duration-200"
          >
            Play
          </Link>
        </nav>
      </div>
    </footer>
  );
}
