import React, { useCallback, useEffect, useState } from 'react';
import { Clock, MapPin } from 'lucide-react';
import { useWorkspaceAuth } from '../../contexts/WorkspaceAuthContext';
import {
  checkInToSite,
  checkOutFromSite,
  listAttendance,
  listProjects,
} from '../../lib/workspaceService';
import { AttendanceRecord, WorkspaceProject } from '../../types/workspace';
import { StatusTag } from '../../components/workspace/StatusBadge';

export function AttendancePage() {
  const { user, profile, role } = useWorkspaceAuth();
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [projects, setProjects] = useState<WorkspaceProject[]>([]);
  const [projectId, setProjectId] = useState('');
  const [notes, setNotes] = useState('');
  const [shareGps, setShareGps] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    if (!user || !role) return;
    const [a, p] = await Promise.all([listAttendance(role, user.uid), listProjects(role, user.uid)]);
    setRecords(a);
    setProjects(p);
  }, [user, role]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const activeSession = records.find((r) => r.userId === user?.uid && r.status === 'checked_in');

  const handleCheckIn = async (e: React.FormEvent) => {
    e.preventDefault();
    const proj = projects.find((p) => p.id === projectId);
    if (!proj) {
      setError('Please select a project site first.');
      return;
    }
    setBusy(true);
    setError(null);
    setStatusMsg(null);

    let latitude: number | null = null;
    let longitude: number | null = null;
    let gpsShared = false;

    if (shareGps && typeof navigator !== 'undefined' && navigator.geolocation) {
      try {
        const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 6000 });
        });
        latitude = Number(pos.coords.latitude.toFixed(5));
        longitude = Number(pos.coords.longitude.toFixed(5));
        gpsShared = true;
      } catch {
        setStatusMsg('GPS permission unavailable — checked in manually without coordinates.');
      }
    }

    try {
      await checkInToSite({
        userName: profile?.fullName || user?.displayName || user?.email || 'Worker',
        projectId: proj.id,
        projectName: proj.name,
        gpsShared,
        latitude,
        longitude,
        notes,
      });
      setNotes('');
      if (!statusMsg) setStatusMsg(`Checked in to ${proj.name}.`);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to check in.');
    } finally {
      setBusy(false);
    }
  };

  const handleCheckOut = async () => {
    if (!activeSession) return;
    setBusy(true);
    setError(null);
    try {
      await checkOutFromSite(activeSession.id, activeSession.notes || notes);
      setStatusMsg(`Checked out from ${activeSession.projectName}.`);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to check out.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#151515]">Job Site Check-In</h1>
        <p className="text-sm text-neutral-600">
          Optional attendance log with one-time GPS permission only when you opt in.
        </p>
      </div>

      {error && <div role="alert" className="p-4 bg-red-50 border border-red-200 text-sm text-red-900">{error}</div>}
      {statusMsg && <div className="p-4 bg-emerald-50 border border-emerald-200 text-sm text-emerald-900">{statusMsg}</div>}

      <div className="bg-white border border-neutral-200 p-6 space-y-4 max-w-2xl">
        {activeSession ? (
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-mono text-emerald-800">ACTIVE SITE CHECK-IN</p>
                <h2 className="font-display text-xl font-bold mt-0.5">{activeSession.projectName}</h2>
                <p className="text-xs text-neutral-600 mt-1 tabular-nums">
                  Checked in {activeSession.checkInDate} at {activeSession.checkInTime}
                </p>
              </div>
              <StatusTag value="checked_in" />
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleCheckOut()}
              className="px-6 py-3 bg-[#151515] text-white text-sm font-bold hover:bg-[#F58220] hover:text-[#151515] transition-colors min-h-[44px]"
            >
              {busy ? 'Updating…' : 'Check Out Now'}
            </button>
          </div>
        ) : (
          <form onSubmit={handleCheckIn} className="space-y-4">
            <h2 className="font-display text-lg font-bold flex items-center gap-2">
              <Clock className="w-5 h-5 text-[#C2410C]" aria-hidden />
              <span>Start Site Attendance</span>
            </h2>
            <div>
              <label className="block text-xs font-semibold mb-1">Project Site *</label>
              <select required value={projectId} onChange={(e) => setProjectId(e.target.value)} className="w-full px-3 py-2.5 border border-neutral-300 text-sm bg-white min-h-[44px]">
                <option value="">Select assigned project…</option>
                {projects.map((p) => <option key={p.id} value={p.id}>{p.projectCode} — {p.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Arrival Note (optional)</label>
              <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g. Arrived at rear gate" className="w-full px-3 py-2.5 border border-neutral-300 text-sm min-h-[44px]" />
            </div>
            <label className="flex items-start gap-2.5 text-xs text-neutral-700 cursor-pointer">
              <input type="checkbox" checked={shareGps} onChange={(e) => setShareGps(e.target.checked)} className="mt-0.5" />
              <span>
                <strong className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5" aria-hidden /> Share one-time GPS location</strong>{' '}
                (optional — collected only when you tap Check In; never tracked continuously).
              </span>
            </label>
            <button
              type="submit"
              disabled={busy}
              className="px-6 py-3 bg-[#F58220] hover:bg-[#d96c11] text-[#151515] text-sm font-bold min-h-[44px]"
            >
              {busy ? 'Checking In…' : 'Check In to Site'}
            </button>
          </form>
        )}
      </div>

      <div className="bg-white border border-neutral-200 overflow-hidden">
        <div className="p-4 border-b border-neutral-200">
          <h2 className="font-display text-base font-bold">Attendance History ({records.length})</h2>
        </div>
        {records.length === 0 ? (
          <p className="p-6 text-sm text-neutral-500">No check-in records logged yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#F5F5F3] border-b border-neutral-200 text-xs text-neutral-600">
                <tr>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Worker</th>
                  <th className="py-3 px-4">Project</th>
                  <th className="py-3 px-4">Time</th>
                  <th className="py-3 px-4">Location</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {records.map((r) => (
                  <tr key={r.id}>
                    <td className="py-3 px-4 font-mono text-xs tabular-nums">{r.checkInDate}</td>
                    <td className="py-3 px-4">{r.userName}</td>
                    <td className="py-3 px-4">{r.projectName}</td>
                    <td className="py-3 px-4 font-mono text-xs tabular-nums">{r.checkInTime} – {r.checkOutTime || 'Active'}</td>
                    <td className="py-3 px-4 text-xs text-neutral-600">
                      {r.gpsShared && r.latitude != null ? `${r.latitude}, ${r.longitude}` : 'Manual'}
                    </td>
                    <td className="py-3 px-4"><StatusTag value={r.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
