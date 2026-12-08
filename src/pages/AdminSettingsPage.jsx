import React, { useState } from 'react';
import AdminLayout from '../components/AdminLayout';

/**
 * AdminSettingsPage (Route: "/admin/settings")
 * Dedicated system configuration page for MazeQuest administrators.
 */
export default function AdminSettingsPage() {
  const [systemSettings, setSystemSettings] = useState(() => {
    try {
      const saved = localStorage.getItem('mazequest_admin_settings');
      return saved
        ? JSON.parse(saved)
        : {
            defaultMazeSize: '21×21',
            matchTimeSeconds: 60,
            allowRegistrations: true,
            maintenanceMode: false,
          };
    } catch {
      return {
        defaultMazeSize: '21×21',
        matchTimeSeconds: 60,
        allowRegistrations: true,
        maintenanceMode: false,
      };
    }
  });
  const [settingsSaved, setSettingsSaved] = useState(false);

  const handleSaveSettings = (e) => {
    e.preventDefault();
    localStorage.setItem('mazequest_admin_settings', JSON.stringify(systemSettings));
    setSettingsSaved(true);
    setTimeout(() => setSettingsSaved(false), 2000);
  };

  return (
    <AdminLayout
      title="Settings"
      subtitle="Configure global MazeQuest arena defaults and server controls"
    >
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-sm max-w-2xl">
        <form onSubmit={handleSaveSettings} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block font-label-md text-label-md text-[#475569]">
                Default Maze Size
              </label>
              <select
                value={systemSettings.defaultMazeSize}
                onChange={(e) =>
                  setSystemSettings((s) => ({ ...s, defaultMazeSize: e.target.value }))
                }
                className="w-full bg-[#F8FAFC] border border-slate-300 rounded-xl px-3.5 py-2.5 text-[#0F172A] font-body-md"
              >
                <option value="15×15">15×15 (Standard)</option>
                <option value="21×21">21×21 (Extreme Hard)</option>
                <option value="35×35">35×35 (Marathon)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block font-label-md text-label-md text-[#475569]">
                Match Time Limit (seconds)
              </label>
              <input
                type="number"
                min={30}
                max={300}
                value={systemSettings.matchTimeSeconds}
                onChange={(e) =>
                  setSystemSettings((s) => ({
                    ...s,
                    matchTimeSeconds: Number(e.target.value) || 60,
                  }))
                }
                className="w-full bg-[#F8FAFC] border border-slate-300 rounded-xl px-3.5 py-2.5 text-[#0F172A] font-body-md"
              />
            </div>
          </div>

          <div className="flex items-center justify-between p-4 rounded-xl bg-[#F8FAFC] border border-slate-200">
            <div>
              <p className="font-label-lg text-label-lg text-[#0F172A]">
                Allow New Registrations
              </p>
              <p className="font-body-sm text-body-sm text-[#475569]">
                Enable or pause public player signups
              </p>
            </div>
            <input
              type="checkbox"
              checked={systemSettings.allowRegistrations}
              onChange={(e) =>
                setSystemSettings((s) => ({ ...s, allowRegistrations: e.target.checked }))
              }
              className="w-5 h-5 rounded text-primary focus:ring-primary"
            />
          </div>

          <div className="flex items-center justify-between p-4 rounded-xl bg-[#F8FAFC] border border-slate-200">
            <div>
              <p className="font-label-lg text-label-lg text-[#0F172A]">Maintenance Mode</p>
              <p className="font-body-sm text-body-sm text-[#475569]">
                Temporarily lock public matchmaking queues
              </p>
            </div>
            <input
              type="checkbox"
              checked={systemSettings.maintenanceMode}
              onChange={(e) =>
                setSystemSettings((s) => ({ ...s, maintenanceMode: e.target.checked }))
              }
              className="w-5 h-5 rounded text-error focus:ring-error"
            />
          </div>

          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white font-label-lg text-label-lg transition-colors"
          >
            {settingsSaved ? 'Settings Saved!' : 'Save System Settings'}
          </button>
        </form>
      </section>
    </AdminLayout>
  );
}
