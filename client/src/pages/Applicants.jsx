import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { FiArrowLeft, FiCheck, FiX, FiPhone, FiMail, FiMapPin } from "react-icons/fi";
import api, { getImageUrl } from "../services/api";
import Spinner from "../components/Spinner";

const statusStyles = {
  pending: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-400",
  accepted: "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400",
  rejected: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400",
  cancelled: "bg-gray-200 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
};

const Applicants = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  const loadApplicants = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/applications/job/${jobId}`);
      setApplications(data.applications);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load applicants");
      navigate("/employer/dashboard");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadApplicants();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobId]);

  const handleAction = async (applicationId, action) => {
    setProcessingId(applicationId);
    try {
      const { data } = await api.put(`/applications/${applicationId}/${action}`);
      setApplications((prev) => prev.map((a) => (a._id === applicationId ? data.application : a)));
      toast.success(`Application ${action === "accept" ? "accepted" : "rejected"}`);
    } catch (error) {
      toast.error(error.response?.data?.message || "Action failed");
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) return <Spinner fullScreen />;

  return (
    <div className="container-app py-10">
      <button onClick={() => navigate("/employer/dashboard")} className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 mb-6 hover:text-primary-600">
        <FiArrowLeft /> Back to Dashboard
      </button>

      <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-gray-50 mb-8">
        Applicants ({applications.length})
      </h1>

      {applications.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="text-gray-500 dark:text-gray-400">No applications received for this job yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map((app) => (
            <div key={app._id} className="card p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="flex gap-4">
                {app.worker?.profilePhoto ? (
                  <img
                    src={getImageUrl(app.worker.profilePhoto)}
                    alt={app.worker.name}
                    className="h-14 w-14 rounded-full object-cover border border-gray-200 dark:border-gray-700"
                  />
                ) : (
                  <div className="h-14 w-14 rounded-full bg-primary-50 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 dark:text-primary-400 font-bold text-lg shrink-0">
                    {app.worker?.name?.[0] || "W"}
                  </div>
                )}
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-gray-900 dark:text-gray-50">{app.worker?.name}</h3>
                    <span className={`badge ${statusStyles[app.status]} capitalize`}>{app.status}</span>
                  </div>
                  <div className="flex flex-wrap gap-3 text-xs text-gray-500 dark:text-gray-400 mt-1">
                    <span className="flex items-center gap-1"><FiPhone className="h-3 w-3" /> {app.worker?.phone}</span>
                    <span className="flex items-center gap-1"><FiMail className="h-3 w-3" /> {app.worker?.email}</span>
                    {app.worker?.location?.district && (
                      <span className="flex items-center gap-1">
                        <FiMapPin className="h-3 w-3" /> {app.worker.location.district}, {app.worker.location.state}
                      </span>
                    )}
                  </div>
                  {app.worker?.skills?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {app.worker.skills.map((skill) => (
                        <span key={skill} className="badge bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 text-[11px]">
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                  {app.message && (
                    <p className="text-sm text-gray-600 dark:text-gray-300 mt-2 italic">"{app.message}"</p>
                  )}
                </div>
              </div>

              {app.status === "pending" && (
                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() => handleAction(app._id, "accept")}
                    disabled={processingId === app._id}
                    className="btn-primary !py-1.5 !px-3 text-xs"
                  >
                    <FiCheck className="h-3.5 w-3.5" /> Accept
                  </button>
                  <button
                    onClick={() => handleAction(app._id, "reject")}
                    disabled={processingId === app._id}
                    className="btn-danger !py-1.5 !px-3 text-xs"
                  >
                    <FiX className="h-3.5 w-3.5" /> Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Applicants;
