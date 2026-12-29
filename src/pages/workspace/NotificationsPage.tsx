import { useWorkspaceAuth } from '../../contexts/WorkspaceAuthContext';
import { markNotificationRead } from '../../lib/workspaceService';
import { Bell, Check } from 'lucide-react';

export function NotificationsPage() {
  const { notifications, refreshNotifications } = useWorkspaceAuth();

  const handleMarkRead = async (id: string) => {
    await markNotificationRead(id);
    await refreshNotifications();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#151515]">Notifications</h1>
          <p className="text-sm text-neutral-600">Personal updates for assigned tasks, reports, issues, and schedule changes.</p>
        </div>
        <button
          type="button"
          onClick={() => void refreshNotifications()}
          className="px-4 py-2 bg-white border border-neutral-300 text-xs font-semibold hover:border-[#151515] min-h-[38px]"
        >
          Refresh
        </button>
      </div>

      <div className="bg-white border border-neutral-200 divide-y divide-neutral-200">
        {notifications.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <Bell className="w-6 h-6 text-neutral-400 mx-auto" aria-hidden />
            <p className="text-sm text-neutral-600">You have no notifications yet.</p>
          </div>
        ) : (
          notifications.map((n) => (
            <div
              key={n.id}
              className={`p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                n.read ? 'bg-white' : 'bg-orange-50/60'
              }`}
            >
              <div>
                <p className="text-xs font-mono text-[#C2410C] uppercase">{n.type}</p>
                <h2 className="text-sm font-bold text-[#151515] mt-0.5">{n.title}</h2>
                <p className="text-sm text-neutral-700 mt-0.5">{n.message}</p>
              </div>
              {!n.read && (
                <button
                  type="button"
                  onClick={() => void handleMarkRead(n.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-neutral-300 bg-white text-xs font-semibold hover:border-[#151515] shrink-0"
                >
                  <Check className="w-3.5 h-3.5" aria-hidden />
                  <span>Mark Read</span>
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
