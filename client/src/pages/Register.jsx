import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { FiUser, FiMail, FiLock, FiPhone, FiBriefcase } from "react-icons/fi";
import toast from "react-hot-toast";
import api from "../services/api";
import { useAuth } from "../hooks/useAuth";

const Register = () => {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({ defaultValues: { role: "worker" } });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const role = watch("role");

  const onSubmit = async (formData) => {
    setLoading(true);
    try {
      const { data } = await api.post("/auth/register", formData);
      login(data.user, data.token);
      toast.success("Account created successfully!");
      navigate(data.user.role === "employer" ? "/employer/dashboard" : "/worker/dashboard");
    } catch (error) {
      toast.error(error.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="card w-full max-w-md p-8">
        <div className="flex flex-col items-center mb-6">
          <div className="p-3 rounded-full bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 mb-3">
            <FiBriefcase className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-extrabold text-gray-900 dark:text-gray-50">Create your account</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Join as a worker or an employer</p>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-5">
          <label
            className={`cursor-pointer text-center py-2.5 rounded-lg border text-sm font-semibold transition ${
              role === "worker"
                ? "border-primary-600 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400"
                : "border-gray-300 dark:border-gray-700 text-gray-500 dark:text-gray-400"
            }`}
          >
            <input type="radio" value="worker" className="hidden" {...register("role")} />
            I'm a Worker
          </label>
          <label
            className={`cursor-pointer text-center py-2.5 rounded-lg border text-sm font-semibold transition ${
              role === "employer"
                ? "border-primary-600 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400"
                : "border-gray-300 dark:border-gray-700 text-gray-500 dark:text-gray-400"
            }`}
          >
            <input type="radio" value="employer" className="hidden" {...register("role")} />
            I'm an Employer
          </label>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="label">Full Name</label>
            <div className="relative">
              <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input className="input !pl-10" placeholder="Ramesh Kumar" {...register("name", { required: "Name is required" })} />
            </div>
            {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name.message}</p>}
          </div>

          {role === "employer" && (
            <div>
              <label className="label">Company / Business Name</label>
              <div className="relative">
                <FiBriefcase className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
                <input className="input !pl-10" placeholder="ABC Constructions" {...register("companyName")} />
              </div>
            </div>
          )}

          <div>
            <label className="label">Email address</label>
            <div className="relative">
              <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="email"
                className="input !pl-10"
                placeholder="you@example.com"
                {...register("email", { required: "Email is required" })}
              />
            </div>
            {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email.message}</p>}
          </div>

          <div>
            <label className="label">Phone Number</label>
            <div className="relative">
              <FiPhone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                className="input !pl-10"
                placeholder="9876543210"
                {...register("phone", { required: "Phone number is required" })}
              />
            </div>
            {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone.message}</p>}
          </div>

          <div>
            <label className="label">Password</label>
            <div className="relative">
              <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="password"
                className="input !pl-10"
                placeholder="At least 6 characters"
                {...register("password", {
                  required: "Password is required",
                  minLength: { value: 6, message: "Password must be at least 6 characters" },
                })}
              />
            </div>
            {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password.message}</p>}
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-6">
          Already have an account?{" "}
          <Link to="/login" className="text-primary-600 dark:text-primary-400 font-semibold">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
