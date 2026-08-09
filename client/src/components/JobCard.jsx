import { Link } from "react-router-dom";
import { FiMapPin, FiClock, FiUsers, FiDollarSign } from "react-icons/fi";

const statusColors = {
  open: "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400",
  closed: "bg-gray-200 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
  expired: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400",
};

const JobCard = ({ job, showDistance = false }) => {
  const deadlinePassed = new Date(job.deadline) < new Date();

  return (
    <Link
      to={`/jobs/${job._id}`}
      className="card p-5 flex flex-col gap-3 hover:shadow-md hover:-translate-y-0.5 transition-all duration-150"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-bold text-gray-900 dark:text-gray-50 line-clamp-1">{job.title}</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {job.employer?.companyName || job.employer?.name || "Employer"}
          </p>
        </div>
        <span className={`badge ${statusColors[job.status] || statusColors.open} shrink-0 capitalize`}>
          {job.status}
        </span>
      </div>

      <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-2">{job.description}</p>

      <div className="flex flex-wrap gap-3 text-xs text-gray-500 dark:text-gray-400">
        <span className="flex items-center gap-1">
          <FiMapPin className="h-3.5 w-3.5" />
          {job.location?.town || job.location?.village || job.location?.district}, {job.location?.state}
          {showDistance && job.distanceKm != null && ` · ${job.distanceKm} km away`}
        </span>
        <span className="flex items-center gap-1">
          <FiClock className="h-3.5 w-3.5" />
          {job.workingHours}
        </span>
        <span className="flex items-center gap-1">
          <FiUsers className="h-3.5 w-3.5" />
          {job.workersRequired} needed
        </span>
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-gray-800">
        <span className="flex items-center gap-1 font-bold text-primary-700 dark:text-primary-400">
          <FiDollarSign className="h-4 w-4" />
          ₹{job.dailyWage}/day
        </span>
        <span className="badge bg-accent-500/10 text-accent-600 dark:text-accent-500">{job.category}</span>
      </div>

      {deadlinePassed && job.status === "open" && (
        <p className="text-xs text-red-500 font-medium">Deadline has passed</p>
      )}
    </Link>
  );
};

export default JobCard;
