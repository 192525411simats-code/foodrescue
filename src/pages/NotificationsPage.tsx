import React, { useEffect, useState } from 'react';
import { Bell, CheckCircle2, RefreshCw } from 'lucide-react';
import { api } from '../lib/api';

interface NotificationRecord {
  id: number;
  title: string;
  message: string;
  notification_type: string;
  is_read: boolean;
  created_at: string;
}

export const NotificationsPage: React.FC = () => {
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      setNotifications(await api.notifications() as unknown as NotificationRecord[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load notifications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const markRead = async (notificationId: number) => {
    try {
      await api.markNotificationRead(notificationId);
      setNotifications(current => current.map(item => item.id === notificationId ? { ...item, is_read: true } : item));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to mark notification as read');
    }
  };

  const unreadCount = notifications.filter(item => !item.is_read).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-navy-100 pb-5">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-950">Notifications</h1>
          <p className="mt-1 text-sm text-navy-500">{unreadCount} unread notification{unreadCount === 1 ? '' : 's'}</p>
        </div>
        <button onClick={load} className="flex items-center gap-2 rounded-xl border border-navy-200 px-3 py-2.5 text-xs font-bold text-navy-700"><RefreshCw className="h-4 w-4" />Refresh</button>
      </div>

      {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</div>}

      <div className="rounded-2xl border border-navy-100 bg-white shadow-soft">
        {loading ? (
          <div className="p-8 text-center text-sm text-navy-500">Loading notifications...</div>
        ) : notifications.length === 0 ? (
          <div className="p-10 text-center"><Bell className="mx-auto h-8 w-8 text-navy-300" /><p className="mt-3 text-sm text-navy-500">No notifications yet.</p></div>
        ) : (
          <div className="divide-y divide-navy-50">
            {notifications.map(item => (
              <div key={item.id} className={`flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between ${item.is_read ? '' : 'bg-brand-50/40'}`}>
                <div>
                  <div className="flex items-center gap-2"><p className="font-bold text-navy-950">{item.title}</p>{item.is_read && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}</div>
                  <p className="mt-1 text-sm text-navy-600">{item.message}</p>
                  <p className="mt-1 text-[11px] text-navy-400">{item.notification_type} • {new Date(item.created_at).toLocaleString()}</p>
                </div>
                {!item.is_read && <button onClick={() => markRead(item.id)} className="w-fit rounded-lg border border-navy-200 px-3 py-2 text-xs font-bold text-navy-700">Mark as read</button>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
