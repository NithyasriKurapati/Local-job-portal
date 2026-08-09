import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../services/api";
import JobForm from "../components/JobForm";
import Spinner from "../components/Spinner";

const EditJob = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const { data } = await api.get(`/jobs/${id}`);
        setJob(data.job);
      } catch (error) {
        toast.error("Job not found");
        navigate("/employer/dashboard");
      } finally {
        setLoading(false);
      }
    };
    fetchJob();
  }, [id, navigate]);

  const handleSubmit = async (formData) => {
    setSubmitting(true);
    try {
      await api.put(`/jobs/${id}`, formData);
      toast.success("Job updated successfully!");
      navigate(`/jobs/${id}`);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update job");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Spinner fullScreen />;

  return (
    <div className="container-app py-10 max-w-3xl">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-gray-50 mb-2">Edit Job</h1>
      <p className="text-gray-500 dark:text-gray-400 mb-8">Update the details of your job posting</p>
      <div className="card p-6 sm:p-8">
        {job && <JobForm defaultValues={job} onSubmit={handleSubmit} submitting={submitting} submitLabel="Update Job" />}
      </div>
    </div>
  );
};

export default EditJob;
