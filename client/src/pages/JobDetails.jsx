import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  FiMapPin, FiClock, FiUsers, FiDollarSign, FiCalendar, FiPhone,
  FiBookmark, FiCheckCircle, FiArrowLeft,
} from "react-icons/fi";
import toast from "react-hot-toast";
import api, { getImageUrl } from "../services/api";
import Spinner from "../components/Spinner";
import { useAuth } from "../hooks/useAuth";

const JobDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const fetchJob = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/jobs/${id}`);
      setJob(data.job);
    } catch (error) {
      toast.error("Job not found");
      navigate("/jobs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJob();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleApply = async () => {
    if (!user) {
      navigate("/login");
      return;
    }
    if (user.role !== "worker") {
      toast.error("Only workers can apply for jobs");
      return;
    }
    setApplying(true);
    try {
      await api.post(`/applications/${id}`, { message });
      toast.success("Application submitted successfully!");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to apply");
    } finally {
      setApplying(false);
    }
  };

  const handleSave = async () => {
    if (!user) {
      navigate("/login");
      return;
    }
    setSaving(true);
    try {
      await api.post(`/users/save-job/${id}`);
      toast.success("Job saved to your list");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to save job");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner fullScreen />;
  if (!job) return null;

  const deadlinePassed = new Date(job.deadline) < new Date();

  return (
    <div className="container-app py-10 max-w-4xl">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 mb-6 hover:text-primary-600">
        <FiArrowLeft /> Back
      </button>

      <div className="card p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
          <div className="flex items-center gap-4">
            {job.employer?.companyLogo ? (
              <img
                src={getImageUrl(job.employer.companyLogo)}
                alt={job.employer.companyName}
                className="h-14 w-14 rounded-xl object-cover border border-gray-200 dark:border-gray-700"
              />
            ) : (
              <div className="h-14 w-14 rounded-xl bg-primary-50 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 dark:text-primary-400 font-bold text-xl">
                {(job.employer?.companyName || job.employer?.name || "E")[0]}
              </div>
            )}
            <div>
              <h1 className="text-2xl font-extrabold text-gray-900 dark:text-gray-50">{job.title}</h1>
              <p className="text-gray-500 dark:text-gray-400">{job.employer?.companyName || job.employer?.name}</p>
            </div>
          </div>
          <span className="badge bg-accent-500/10 text-accent-600 self-start">{job.category}</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          {[
            { icon: FiDollarSign, label: "Daily Wage", value: `₹${job.dailyWage}` },
            { icon: FiUsers, label: "Workers Needed", value: job.workersRequired },
            { icon: FiClock, label: "Working Hours", value: job.workingHours },
            { icon: FiCalendar, label: "Job Date", value: new Date(job.date).toLocaleDateString() },
          ].map((item) => (
            <div key={item.label} className="bg-gray-50 dark:bg-gray-800/60 rounded-xl p-4">
              <item.icon className="h-5 w-5 text-primary-600 dark:text-primary-400 mb-2" />
              <p className="text-xs text-gray-500 dark:text-gray-400">{item.label}</p>
              <p className="font-bold text-gray-900 dark:text-gray-50">{item.value}</p>
            </div>
          ))}
        </div>

        <div className="mb-6">
          <h2 className="font-bold text-gray-900 dark:text-gray-50 mb-2">Job Description</h2>
          <p className="text-gray-600 dark:text-gray-300 whitespace-pre-line">{job.description}</p>
        </div>

        <div className="mb-6">
          <h2 className="font-bold text-gray-900 dark:text-gray-50 mb-2 flex items-center gap-2">
            <FiMapPin /> Location
          </h2>
          <p className="text-gray-600 dark:text-gray-300">
            {[job.location?.village, job.location?.town, job.location?.district, job.location?.state]
              .filter(Boolean)
              .join(", ")}
          </p>
        </div>

        <div className="mb-8 flex flex-wrap gap-6 text-sm">
          <p className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
            <FiPhone className="text-primary-600 dark:text-primary-400" /> {job.phone}
          </p>
          <p className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
            <FiCalendar className="text-primary-600 dark:text-primary-400" />
            Apply before {new Date(job.deadline).toLocaleDateString()}
          </p>
          <span className={`badge ${job.status === "open" ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400" : "bg-gray-200 text-gray-700 dark:bg-gray-800 dark:text-gray-300"} capitalize`}>
            {job.status}
          </span>
        </div>

        {(!user || user.role === "worker") && (
          <div className="border-t border-gray-100 dark:border-gray-800 pt-6">
            {job.status !== "open" || deadlinePassed ? (
              <p className="text-center text-red-500 font-medium py-3">This job is no longer accepting applications.</p>
            ) : (
              <div className="space-y-3">
                <textarea
                  className="input min-h-[90px]"
                  placeholder="Optional message to employer (e.g. your availability, experience)..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
                <div className="flex flex-col sm:flex-row gap-3">
                  <button onClick={handleApply} disabled={applying} className="btn-primary flex-1">
                    <FiCheckCircle /> {applying ? "Submitting..." : "Apply for this Job"}
                  </button>
                  <button onClick={handleSave} disabled={saving} className="btn-secondary flex-1">
                    <FiBookmark /> {saving ? "Saving..." : "Save for Later"}
                  </button>
                </div>
                {!user && (
                  <p className="text-xs text-center text-gray-500 dark:text-gray-400">
                    You need to <Link to="/login" className="text-primary-600 font-semibold">login</Link> to apply.
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default JobDetails;
