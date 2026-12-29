import { useEffect, useState } from 'react';
import { useWorkspaceAuth } from '../../contexts/WorkspaceAuthContext';
import { listActivityLogs } from '../../lib/workspaceService';
import { ActivityLog } from '../../types/workspace';

export function ActivityLogPage() {
  const { role } = useWorkspaceAuth();
  const [logs, setLogs] = useState<ActivityLog[]>([]);

  useEffect(() => {
    if (role !== 'admin') return;
    void listActivityLogs(50).then(setLogs);
  }, [role]);

  if (role !== 'admin') {
    return (
      <div className="bg-white border border-neutral-200 p-8">
        <h1 className="font-display text-xl font-bold">Access Restricted</h1>
        <p className="text-sm text-neutral-600 mt-1">Audit logs are visible only to administrators.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#151515]">Activity Log</h1>
        <p className="text-sm text-neutral-600">Append-only audit history of workspace changes.</p>
      </div>

      <div className="bg-white border border-neutral-200 divide-y divide-neutral-200">
        {logs.length === 0 ? (
          <p className="p-6 text-sm text-neutral-500">No activity recorded yet.</p>
        ) : (
          logs.map((log) => (
            <div key={log.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
              <div>
                <p className="font-medium text-[#151515]">{log.summary}</p>
                <p className="text-xs text-neutral-500">Actor: {log.actorName} · Type: {log.entityType}</p>
              </div>
              <span className="font-mono text-xs text-neutral-500">{log.action}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
