import React from 'react';

/**
 * Reusable LeaderboardTable component
 * Renders the global standings table with rank colors (#1 gold, #2 slate, #3 bronze),
 * current-user row highlighting (emerald left accent bar), and responsive horizontal scroll.
 */
export default function LeaderboardTable({ rows = [] }) {
  const getRankColor = (rank) => {
    if (rank === 1) return 'text-amber-600 font-bold';
    if (rank === 2) return 'text-slate-500 font-bold';
    if (rank === 3) return 'text-orange-700 font-bold';
    return 'text-[#475569]';
  };

  return (
    <section
      aria-label="Rankings Table"
      className="bg-white border border-slate-200 shadow-sm rounded-xl overflow-hidden flex flex-col"
    >
      <div className="overflow-x-auto custom-scrollbar">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-[#F8FAFC]">
              <th className="py-3.5 px-5 font-label-md text-label-md text-[#475569] uppercase" scope="col">
                Rank
              </th>
              <th className="py-3.5 px-5 font-label-md text-label-md text-[#475569] uppercase" scope="col">
                Player
              </th>
              <th className="py-3.5 px-5 font-label-md text-label-md text-[#475569] uppercase text-right" scope="col">
                Wins
              </th>
              <th className="py-3.5 px-5 font-label-md text-label-md text-[#475569] uppercase text-right" scope="col">
                Games
              </th>
              <th className="py-3.5 px-5 font-label-md text-label-md text-[#475569] uppercase text-right" scope="col">
                Best time
              </th>
              <th className="py-3.5 px-5 font-label-md text-label-md text-[#475569] uppercase text-right" scope="col">
                Win rate
              </th>
              <th className="py-3.5 px-5 font-label-md text-label-md text-[#475569] uppercase text-right" scope="col">
                Points
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-[#64748B] font-body-md">
                  No players match the selected filter.
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr
                  key={row.rank + row.player}
                  className={`transition-colors ${
                    row.isCurrentUser
                      ? 'bg-emerald-50/60 border-l-4 border-l-primary hover:bg-emerald-50'
                      : 'hover:bg-slate-50'
                  }`}
                >
                  <td className={`py-3.5 px-5 font-label-lg text-label-lg ${getRankColor(row.rank)}`}>
                    #{row.rank}
                  </td>
                  <td className="py-3.5 px-5 font-label-lg text-label-lg text-[#0F172A]">
                    <div className="flex items-center gap-2">
                      <span>{row.player}</span>
                      {row.isCurrentUser && (
                        <span className="px-1.5 py-0.5 rounded bg-primary/15 text-primary font-label-sm text-label-sm">
                          YOU
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3.5 px-5 font-body-md text-body-md text-[#0F172A] text-right">
                    {row.wins}
                  </td>
                  <td className="py-3.5 px-5 font-body-md text-body-md text-[#475569] text-right">
                    {row.games}
                  </td>
                  <td className="py-3.5 px-5 font-body-md text-body-md text-primary text-right font-medium">
                    {row.bestTime}
                  </td>
                  <td className="py-3.5 px-5 font-body-md text-body-md text-[#0F172A] text-right">
                    {row.winRate}
                  </td>
                  <td className="py-3.5 px-5 font-label-lg text-label-lg text-[#0F172A] text-right">
                    {row.points}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
