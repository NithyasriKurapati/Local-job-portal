import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  FiBriefcase, FiUsers, FiPlus, FiEdit2, FiTrash2, FiLock, FiEye,
} from "react-icons/fi";
import api from "../services/api";
import Spinner from "../components/Spinner";
import StatCard from "../components/StatCard";
import ConfirmModal from "../components/ConfirmModal";

const statusColors = {
  open: "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400",
  closed: "bg-gray-200 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
  expired: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400",
};

const EmployerDashboard = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [closeTarget, setCloseTarget] = useState(null);
  const navigate = useNavigate();

  const loadJobs = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/jobs/employer/my-jobs");
      setJobs(data.jobs);
    } catch (error) {
      toast.error("Failed to load your jobs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJobs();
  }, []);

  const handleDelete = async () => {
    try {
      await api.delete(`/jobs/${deleteTarget}`);
      toast.success("Job deleted");
      setJobs((prev) => prev.filter((j) => j._id !== deleteTarget));
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete job");
    } finally {
      setDeleteTarget(null);
    }
  };

  const handleClose = async () => {
    try {
      const { data } = await api.put(`/jobs/${closeTarget}/close`);
      toast.success("Job closed");
      setJobs((prev) => prev.map((j) => (j._id === closeTarget ? data.job : j)));
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to close job");
    } finally {
      setCloseTarget(null);
    }
  };

  const stats = {
    total: jobs.length,
    open: jobs.filter((j) => j.status === "open").length,
    closed: jobs.filter((j) => j.status === "closed").length,
  };

  if (loading) return <Spinner fullScreen />;

  return (
    <div className="container-app py-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-gray-50">Employer Dashboard</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Manage your job postings and applicants</p>
        </div>
        <Link to="/employer/post-job" className="btn-primary">
          <FiPlus /> Post a New Job
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <StatCard icon={FiBriefcase} label="Total Jobs Posted" value={stats.total} color="primary" />
        <StatCard icon={FiEye} label="Currently Open" value={stats.open} color="blue" />
        <StatCard icon={FiLock} label="Closed Jobs" value={stats.closed} color="red" />
      </div>

      {jobs.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="text-gray-500 dark:text-gray-400 mb-4">You haven't posted any jobs yet.</p>
          <Link to="/employer/post-job" className="btn-primary inline-flex">
            <FiPlus /> Post Your First Job
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => (
            <div key={job._id} className="card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Link to={`/jobs/${job._id}`} className="font-bold text-gray-900 dark:text-gray-50 hover:text-primary-600">
                    {job.title}
                  </Link>
                  <span className={`badge ${statusColors[job.status]} capitalize`}>{job.status}</span>
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {job.category} · ₹{job.dailyWage}/day · {job.location?.district}, {job.location?.state}
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  Deadline: {new Date(job.deadline).toLocaleDateString()}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button onClick={() => navigate(`/employer/jobs/${job._id}/applicants`)} className="btn-secondary !py-1.5 !px-3 text-xs">
                  <FiUsers className="h-3.5 w-3.5" /> Applicants
                </button>
                <button onClick={() => navigate(`/employer/jobs/${job._id}/edit`)} className="btn-secondary !py-1.5 !px-3 text-xs">
                  <FiEdit2 className="h-3.5 w-3.5" /> Edit
                </button>
                {job.status === "open" && (
                  <button onClick={() => setCloseTarget(job._id)} className="btn-secondary !py-1.5 !px-3 text-xs">
                    <FiLock className="h-3.5 w-3.5" /> Close
                  </button>
                )}
                <button onClick={() => setDeleteTarget(job._id)} className="btn-danger !py-1.5 !px-3 text-xs">
                  <FiTrash2 className="h-3.5 w-3.5" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmModal
        open={!!deleteTarget}
        title="Delete Job"
        message="This will permanently delete the job and all its applications. This cannot be undone."
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <ConfirmModal
        open={!!closeTarget}
        title="Close Job"
        message="This job will stop accepting new applications. You can't reopen it once closed."
        confirmLabel="Close Job"
        danger={false}
        onConfirm={handleClose}
        onCancel={() => setCloseTarget(null)}
      />
    </div>
  );
};

export default EmployerDashboard;
