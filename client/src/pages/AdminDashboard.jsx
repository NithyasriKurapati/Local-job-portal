import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  FiUsers, FiBriefcase, FiFileText, FiAlertTriangle, FiTrash2, FiSlash, FiCheckCircle,
} from "react-icons/fi";
import api from "../services/api";
import Spinner from "../components/Spinner";
import StatCard from "../components/StatCard";
import ConfirmModal from "../components/ConfirmModal";
import Pagination from "../components/Pagination";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "users", label: "Users" },
  { id: "jobs", label: "Jobs" },
];

const AdminDashboard = () => {
  const [tab, setTab] = useState("overview");
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const [users, setUsers] = useState([]);
  const [usersPage, setUsersPage] = useState({ page: 1, pages: 1 });
  const [jobs, setJobs] = useState([]);
  const [jobsPage, setJobsPage] = useState({ page: 1, pages: 1 });

  const [deleteUserTarget, setDeleteUserTarget] = useState(null);
  const [deleteJobTarget, setDeleteJobTarget] = useState(null);

  const loadOverview = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/admin/dashboard");
      setStats(data.stats);
    } catch (error) {
      toast.error("Failed to load dashboard analytics");
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async (page = 1) => {
    try {
      const { data } = await api.get("/admin/users", { params: { page, limit: 10 } });
      setUsers(data.users);
      setUsersPage({ page: data.page, pages: data.pages });
    } catch (error) {
      toast.error("Failed to load users");
    }
  };

  const loadJobs = async (page = 1) => {
    try {
      const { data } = await api.get("/admin/jobs", { params: { page, limit: 10 } });
      setJobs(data.jobs);
      setJobsPage({ page: data.page, pages: data.pages });
    } catch (error) {
      toast.error("Failed to load jobs");
    }
  };

  useEffect(() => {
    loadOverview();
  }, []);

  useEffect(() => {
    if (tab === "users") loadUsers(1);
    if (tab === "jobs") loadJobs(1);
  }, [tab]);

  const handleDeleteUser = async () => {
    try {
      await api.delete(`/admin/users/${deleteUserTarget}`);
      toast.success("User deleted");
      setUsers((prev) => prev.filter((u) => u._id !== deleteUserTarget));
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete user");
    } finally {
      setDeleteUserTarget(null);
    }
  };

  const handleToggleStatus = async (id) => {
    try {
      const { data } = await api.put(`/admin/users/${id}/toggle-status`);
      setUsers((prev) => prev.map((u) => (u._id === id ? data.user : u)));
      toast.success(`User ${data.user.isActive ? "activated" : "suspended"}`);
    } catch (error) {
      toast.error("Failed to update user status");
    }
  };

  const handleDeleteJob = async () => {
    try {
      await api.delete(`/admin/jobs/${deleteJobTarget}`);
      toast.success("Job deleted");
      setJobs((prev) => prev.filter((j) => j._id !== deleteJobTarget));
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete job");
    } finally {
      setDeleteJobTarget(null);
    }
  };

  const handleMarkSpam = async (id) => {
    try {
      const { data } = await api.put(`/admin/jobs/${id}/mark-spam`);
      setJobs((prev) => prev.map((j) => (j._id === id ? data.job : j)));
      toast.success(`Job ${data.job.isSpam ? "marked as spam" : "unmarked"}`);
    } catch (error) {
      toast.error("Failed to update job");
    }
  };

  if (loading) return <Spinner fullScreen />;

  return (
    <div className="container-app py-10">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-gray-50 mb-2">Admin Dashboard</h1>
      <p className="text-gray-500 dark:text-gray-400 mb-8">Platform-wide analytics and moderation</p>

      <div className="flex gap-2 mb-6 border-b border-gray-200 dark:border-gray-800">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-3 text-sm font-semibold border-b-2 transition-colors ${
              tab === t.id
                ? "border-primary-600 text-primary-600 dark:text-primary-400"
                : "border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "overview" && stats && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard icon={FiUsers} label="Total Users" value={stats.totalUsers} color="primary" />
            <StatCard icon={FiBriefcase} label="Total Jobs" value={stats.totalJobs} color="blue" />
            <StatCard icon={FiFileText} label="Applications" value={stats.totalApplications} color="accent" />
            <StatCard icon={FiAlertTriangle} label="Spam Jobs" value={stats.spamJobs} color="red" />
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard icon={FiUsers} label="Workers" value={stats.totalWorkers} color="primary" />
            <StatCard icon={FiUsers} label="Employers" value={stats.totalEmployers} color="blue" />
            <StatCard icon={FiBriefcase} label="Open Jobs" value={stats.openJobs} color="accent" />
            <StatCard icon={FiBriefcase} label="Closed Jobs" value={stats.closedJobs} color="red" />
          </div>

          <div className="card p-6">
            <h3 className="font-bold text-gray-900 dark:text-gray-50 mb-4">Jobs by Category</h3>
            <div className="space-y-3">
              {stats.jobsByCategory.map((c) => (
                <div key={c._id} className="flex items-center gap-3">
                  <span className="text-sm w-28 shrink-0 text-gray-600 dark:text-gray-300">{c._id}</span>
                  <div className="flex-1 h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary-500 rounded-full"
                      style={{ width: `${Math.min(100, (c.count / stats.totalJobs) * 100)}%` }}
                    />
                  </div>
                  <span className="text-sm font-semibold text-gray-700 dark:text-gray-200 w-8 text-right">{c.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === "users" && (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-800/60 text-left text-gray-500 dark:text-gray-400">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {users.map((u) => (
                <tr key={u._id}>
                  <td className="px-4 py-3 font-medium text-gray-900 dark:text-gray-50">{u.name}</td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{u.email}</td>
                  <td className="px-4 py-3 capitalize text-gray-600 dark:text-gray-300">{u.role}</td>
                  <td className="px-4 py-3">
                    <span className={`badge ${u.isActive ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400" : "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400"}`}>
                      {u.isActive ? "Active" : "Suspended"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      {u.role !== "admin" && (
                        <>
                          <button onClick={() => handleToggleStatus(u._id)} className="btn-secondary !py-1 !px-2 text-xs">
                            {u.isActive ? <FiSlash className="h-3.5 w-3.5" /> : <FiCheckCircle className="h-3.5 w-3.5" />}
                          </button>
                          <button onClick={() => setDeleteUserTarget(u._id)} className="btn-danger !py-1 !px-2 text-xs">
                            <FiTrash2 className="h-3.5 w-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="p-4">
            <Pagination page={usersPage.page} pages={usersPage.pages} onPageChange={loadUsers} />
          </div>
        </div>
      )}

      {tab === "jobs" && (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-800/60 text-left text-gray-500 dark:text-gray-400">
              <tr>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Employer</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Spam</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {jobs.map((j) => (
                <tr key={j._id}>
                  <td className="px-4 py-3 font-medium text-gray-900 dark:text-gray-50">{j.title}</td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{j.employer?.companyName || j.employer?.name}</td>
                  <td className="px-4 py-3 capitalize text-gray-600 dark:text-gray-300">{j.status}</td>
                  <td className="px-4 py-3">
                    {j.isSpam ? (
                      <span className="badge bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400">Spam</span>
                    ) : (
                      <span className="badge bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300">Clean</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => handleMarkSpam(j._id)} className="btn-secondary !py-1 !px-2 text-xs">
                        <FiAlertTriangle className="h-3.5 w-3.5" />
                      </button>
                      <button onClick={() => setDeleteJobTarget(j._id)} className="btn-danger !py-1 !px-2 text-xs">
                        <FiTrash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="p-4">
            <Pagination page={jobsPage.page} pages={jobsPage.pages} onPageChange={loadJobs} />
          </div>
        </div>
      )}

      <ConfirmModal
        open={!!deleteUserTarget}
        title="Delete User"
        message="This will permanently delete the user, their jobs, and their applications."
        confirmLabel="Delete"
        onConfirm={handleDeleteUser}
        onCancel={() => setDeleteUserTarget(null)}
      />

      <ConfirmModal
        open={!!deleteJobTarget}
        title="Delete Job"
        message="This will permanently delete the job and all its applications."
        confirmLabel="Delete"
        onConfirm={handleDeleteJob}
        onCancel={() => setDeleteJobTarget(null)}
      />
    </div>
  );
};

export default AdminDashboard;
