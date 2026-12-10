
import { useEffect, useState } from "react";
import { Bell, CheckCheck } from "lucide-react";
import api from "../../services/api";

const NotificationBell = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const fetchNotifications = async () => {
    try {
      setLoading(true);

      const response = await api.get("/notifications");

      setNotifications(response.data.notifications || []);
      setUnreadCount(response.data.unreadCount || 0);
    } catch (error) {
      console.error("Failed to fetch notifications:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();

    // Refresh notifications periodically.
    const interval = setInterval(fetchNotifications, 30000);

    return () => clearInterval(interval);
  }, []);

  const handleMarkAsRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      await fetchNotifications();
    } catch (error) {
      console.error("Failed to mark notification as read:", error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await api.patch("/notifications/read-all");
      await fetchNotifications();
    } catch (error) {
      console.error("Failed to mark all notifications as read:", error);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleString([], {
      dateStyle: "medium",
      timeStyle: "short"
    });
  };

  return (
    <div className="relative">

      {/* NOTIFICATION BUTTON */}
      <button
        type="button"
        onClick={() => setIsOpen((previous) => !previous)}
        className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50"
        aria-label="Notifications"
      >
        <Bell size={21} />

        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {/* NOTIFICATION DROPDOWN */}
      {isOpen && (
        <div className="absolute right-0 top-14 z-[60] w-[340px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl sm:w-[380px]">

          {/* HEADER */}
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4">

            <div>
              <h3 className="font-semibold text-slate-900">
                Notifications
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                {unreadCount} unread notifications
              </p>
            </div>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllAsRead}
                className="flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
              >
                <CheckCheck size={15} />
                Mark all read
              </button>
            )}

          </div>

          {/* NOTIFICATION LIST */}
          <div className="max-h-[400px] overflow-y-auto">

            {loading && notifications.length === 0 ? (
              <p className="p-6 text-center text-sm text-slate-500">
                Loading notifications...
              </p>
            ) : notifications.length === 0 ? (
              <div className="p-8 text-center">
                <Bell
                  size={30}
                  className="mx-auto text-slate-300"
                />

                <p className="mt-3 text-sm font-medium text-slate-700">
                  No notifications yet
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  New event registrations will appear here.
                </p>
              </div>
            ) : (
              notifications.map((notification) => (
                <div
                  key={notification._id}
                  className={`border-b border-slate-100 px-4 py-4 transition ${
                    notification.isRead
                      ? "bg-white"
                      : "bg-indigo-50/60"
                  }`}
                >
                  <div className="flex items-start gap-3">

                    <div
                      className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${
                        notification.isRead
                          ? "bg-slate-300"
                          : "bg-indigo-600"
                      }`}
                    />

                    <div className="min-w-0 flex-1">

                      <h4 className="text-sm font-semibold text-slate-900">
                        {notification.title}
                      </h4>

                      <p className="mt-1 text-sm text-slate-600">
                        {notification.message}
                      </p>

                      <p className="mt-2 text-xs text-slate-400">
                        {formatDate(notification.createdAt)}
                      </p>

                      {!notification.isRead && (
                        <button
                          type="button"
                          onClick={() =>
                            handleMarkAsRead(notification._id)
                          }
                          className="mt-2 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                        >
                          Mark as read
                        </button>
                      )}

                    </div>
                  </div>
                </div>
              ))
            )}

          </div>

          {/* FOOTER */}
          <div className="border-t border-slate-100 px-4 py-3">
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="w-full text-center text-sm font-medium text-slate-600 hover:text-slate-900"
            >
              Close
            </button>
          </div>

        </div>
      )}

    </div>
  );
};

export default NotificationBell;
