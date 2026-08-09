import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../services/api";
import JobForm from "../components/JobForm";

const PostJob = () => {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (formData) => {
    setSubmitting(true);
    try {
      const { data } = await api.post("/jobs", formData);
      toast.success("Job posted successfully!");
      navigate(`/jobs/${data.job._id}`);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to post job");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container-app py-10 max-w-3xl">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-gray-50 mb-2">Post a New Job</h1>
      <p className="text-gray-500 dark:text-gray-400 mb-8">Fill in the details below to find workers quickly</p>
      <div className="card p-6 sm:p-8">
        <JobForm onSubmit={handleSubmit} submitting={submitting} submitLabel="Post Job" />
      </div>
    </div>
  );
};

export default PostJob;
