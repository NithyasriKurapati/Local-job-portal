import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { FiBriefcase, FiBookmark, FiMapPin, FiClock, FiCheckCircle, FiXCircle, FiX } from "react-icons/fi";
import api from "../services/api";
import Spinner from "../components/Spinner";
import StatCard from "../components/StatCard";
import JobCard from "../components/JobCard";
import ConfirmModal from "../components/ConfirmModal";

const statusStyles = {
  pending: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-400",
  accepted: "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400",
  rejected: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400",
  cancelled: "bg-gray-200 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
};

const TABS = [
  { id: "applications", label: "My Applications", icon: FiBriefcase },
  { id: "saved", label: "Saved Jobs", icon: FiBookmark },
  { id: "nearby", label: "Nearby Jobs", icon: FiMapPin },
];

const WorkerDashboard = () => {
  const [tab, setTab] = useState("applications");
  const [applications, setApplications] = useState([]);
  const [savedJobs, setSavedJobs] = useState([]);
  const [nearbyJobs, setNearbyJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelTarget, setCancelTarget] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [appsRes, savedRes] = await Promise.all([
        api.get("/applications/my-applications"),
        api.get("/users/saved-jobs"),
      ]);
      setApplications(appsRes.data.applications);
      setSavedJobs(savedRes.data.savedJobs);
    } catch (error) {
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const loadNearby = async () => {
    try {
      const { data } = await api.get("/jobs/nearby");
      setNearbyJobs(data.jobs);
    } catch (error) {
      toast.error(error.response?.data?.message || "Update your location in Profile to see nearby jobs");
      setNearbyJobs([]);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (tab === "nearby") loadNearby();
  }, [tab]);

  const handleCancelApplication = async () => {
    try {
      await api.delete(`/applications/${cancelTarget}`);
      toast.success("Application cancelled");
      setApplications((prev) => prev.map((a) => (a._id === cancelTarget ? { ...a, status: "cancelled" } : a)));
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to cancel application");
    } finally {
      setCancelTarget(null);
    }
  };

  const handleUnsave = async (jobId) => {
    try {
      await api.delete(`/users/save-job/${jobId}`);
      setSavedJobs((prev) => prev.filter((s) => s.job?._id !== jobId));
      toast.success("Removed from saved jobs");
    } catch (error) {
      toast.error("Failed to remove job");
    }
  };

  const stats = {
    total: applications.length,
    pending: applications.filter((a) => a.status === "pending").length,
    accepted: applications.filter((a) => a.status === "accepted").length,
    saved: savedJobs.length,
  };

  if (loading) return <Spinner fullScreen />;

  return (
    <div className="container-app py-10">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-gray-50 mb-2">Worker Dashboard</h1>
      <p className="text-gray-500 dark:text-gray-400 mb-8">Track your applications and discover new opportunities</p>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        <StatCard icon={FiBriefcase} label="Total Applications" value={stats.total} color="primary" />
        <StatCard icon={FiClock} label="Pending" value={stats.pending} color="accent" />
        <StatCard icon={FiCheckCircle} label="Accepted" value={stats.accepted} color="blue" />
        <StatCard icon={FiBookmark} label="Saved Jobs" value={stats.saved} color="red" />
      </div>

      <div className="flex gap-2 mb-6 border-b border-gray-200 dark:border-gray-800 overflow-x-auto">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 whitespace-nowrap transition-colors ${
              tab === t.id
                ? "border-primary-600 text-primary-600 dark:text-primary-400"
                : "border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
            }`}
          >
            <t.icon className="h-4 w-4" /> {t.label}
          </button>
        ))}
      </div>

      {tab === "applications" && (
        <div className="space-y-4">
          {applications.length === 0 ? (
            <p className="text-center text-gray-500 dark:text-gray-400 py-10">
              You haven't applied to any jobs yet. <Link to="/jobs" className="text-primary-600 font-semibold">Browse jobs</Link>
            </p>
          ) : (
            applications.map((app) => (
              <div key={app._id} className="card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <Link to={`/jobs/${app.job?._id}`} className="font-bold text-gray-900 dark:text-gray-50 hover:text-primary-600">
                    {app.job?.title}
                  </Link>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {app.job?.employer?.companyName || app.job?.employer?.name} · ₹{app.job?.dailyWage}/day
                  </p>
                  <p className="text-xs text-gray-400 mt-1">Applied on {new Date(app.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`badge ${statusStyles[app.status]} capitalize`}>{app.status}</span>
                  {app.status === "pending" && (
                    <button onClick={() => setCancelTarget(app._id)} className="btn-secondary !py-1.5 !px-3 text-xs">
                      <FiX className="h-3.5 w-3.5" /> Cancel
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === "saved" && (
        <div>
          {savedJobs.length === 0 ? (
            <p className="text-center text-gray-500 dark:text-gray-400 py-10">
              No saved jobs yet. <Link to="/jobs" className="text-primary-600 font-semibold">Browse jobs</Link>
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {savedJobs.map(
                (saved) =>
                  saved.job && (
                    <div key={saved._id} className="relative">
                      <JobCard job={saved.job} />
                      <button
                        onClick={() => handleUnsave(saved.job._id)}
                        className="absolute top-3 right-3 bg-white dark:bg-gray-800 rounded-full p-1.5 shadow hover:bg-red-50 dark:hover:bg-red-900/30 text-gray-500 hover:text-red-500"
                        title="Remove from saved"
                      >
                        <FiXCircle className="h-4 w-4" />
                      </button>
                    </div>
                  )
              )}
            </div>
          )}
        </div>
      )}

      {tab === "nearby" && (
        <div>
          {nearbyJobs.length === 0 ? (
            <p className="text-center text-gray-500 dark:text-gray-400 py-10">
              No nearby jobs found. Make sure your profile location (latitude/longitude) is set in{" "}
              <Link to="/profile" className="text-primary-600 font-semibold">your profile</Link>.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {nearbyJobs.map((job) => (
                <JobCard key={job._id} job={job} showDistance />
              ))}
            </div>
          )}
        </div>
      )}

      <ConfirmModal
        open={!!cancelTarget}
        title="Cancel Application"
        message="Are you sure you want to cancel this application? This action cannot be undone."
        confirmLabel="Yes, Cancel"
        onConfirm={handleCancelApplication}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  );
};

export default WorkerDashboard;
