import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { FiBell, FiCheck, FiTrash2 } from "react-icons/fi";
import api from "../services/api";
import Spinner from "../components/Spinner";

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadNotifications = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/notifications");
      setNotifications(data.notifications);
    } catch (error) {
      toast.error("Failed to load notifications");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const markAllRead = async () => {
    try {
      await api.put("/notifications/read-all");
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      toast.success("All notifications marked as read");
    } catch (error) {
      toast.error("Failed to mark as read");
    }
  };

  const markRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
    } catch (error) {
      // silent
    }
  };

  const deleteNotification = async (id) => {
    try {
      await api.delete(`/notifications/${id}`);
      setNotifications((prev) => prev.filter((n) => n._id !== id));
    } catch (error) {
      toast.error("Failed to delete notification");
    }
  };

  if (loading) return <Spinner fullScreen />;

  return (
    <div className="container-app py-10 max-w-3xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-gray-50">Notifications</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">{notifications.filter((n) => !n.isRead).length} unread</p>
        </div>
        {notifications.length > 0 && (
          <button onClick={markAllRead} className="btn-secondary !py-2 text-sm">
            Mark all as read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="card p-12 text-center">
          <FiBell className="h-10 w-10 mx-auto text-gray-300 dark:text-gray-700 mb-3" />
          <p className="text-gray-500 dark:text-gray-400">You have no notifications yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <div
              key={n._id}
              className={`card p-4 flex items-start justify-between gap-3 ${!n.isRead ? "border-l-4 border-l-primary-500" : ""}`}
            >
              <Link to={n.link || "#"} onClick={() => markRead(n._id)} className="flex-1">
                <p className="font-semibold text-sm text-gray-900 dark:text-gray-50">{n.title}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{n.message}</p>
                <p className="text-xs text-gray-400 mt-1">{new Date(n.createdAt).toLocaleString()}</p>
              </Link>
              <div className="flex items-center gap-2 shrink-0">
                {!n.isRead && (
                  <button onClick={() => markRead(n._id)} className="p-1.5 text-gray-400 hover:text-primary-600" title="Mark as read">
                    <FiCheck className="h-4 w-4" />
                  </button>
                )}
                <button onClick={() => deleteNotification(n._id)} className="p-1.5 text-gray-400 hover:text-red-500" title="Delete">
                  <FiTrash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Notifications;
