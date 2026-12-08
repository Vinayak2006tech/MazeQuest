import React, { useState } from 'react';
import AdminLayout from '../components/AdminLayout';

/**
 * AdminReportsPage (Route: "/admin/reports")
 * Dedicated moderation reports page with Resolve / Dismiss actions.
 */
export default function AdminReportsPage() {
  const [reports, setReports] = useState([
    {
      id: 'rep-1',
      player: 'ZeroTrace_99',
      reason: 'Speedhack / wall-clipping suspicion in Sector 9X',
      reporter: 'NovaPulse',
      date: 'Today',
      status: 'Open',
    },
    {
      id: 'rep-2',
      player: 'CipherDrift',
      reason: 'Abusive language in lobby chat',
      reporter: 'Kael_Zero',
      date: 'Yesterday',
      status: 'Open',
    },
  ]);

  const handleResolveReport = (reportId, nextStatus) => {
    setReports((prev) =>
      prev.map((r) => (r.id === reportId ? { ...r, status: nextStatus } : r))
    );
  };

  return (
    <AdminLayout
      title="Reports"
      subtitle="Review player reports and take moderation actions"
    >
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-sm flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="font-headline-sm text-headline-sm text-[#0F172A]">
            Moderation Queue ({reports.filter((r) => r.status === 'Open').length} Open)
          </h2>
        </div>

        <div className="space-y-3">
          {reports.map((rep) => (
            <div
              key={rep.id}
              className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-label-lg text-label-lg text-[#0F172A]">{rep.player}</span>
                  <span
                    className={`px-2 py-0.5 rounded-lg font-label-sm text-label-sm ${
                      rep.status === 'Open'
                        ? 'bg-amber-50 text-warning border border-amber-200'
                        : rep.status === 'Resolved'
                        ? 'bg-emerald-50 text-primary border border-emerald-200'
                        : 'bg-slate-200 text-[#475569]'
                    }`}
                  >
                    {rep.status}
                  </span>
                </div>
                <p className="font-body-md text-body-md text-[#475569]">{rep.reason}</p>
                <p className="font-body-sm text-body-sm text-[#64748B]">
                  Reported by {rep.reporter} • {rep.date}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleResolveReport(rep.id, 'Resolved')}
                  className="px-3 py-1.5 rounded-lg bg-emerald-50 text-primary hover:bg-emerald-100 font-label-sm text-label-sm transition-colors"
                >
                  Resolve
                </button>
                <button
                  type="button"
                  onClick={() => handleResolveReport(rep.id, 'Dismissed')}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-[#475569] hover:text-[#0F172A] font-label-sm text-label-sm transition-colors"
                >
                  Dismiss
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </AdminLayout>
  );
}
