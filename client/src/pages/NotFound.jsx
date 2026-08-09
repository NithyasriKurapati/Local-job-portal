import { Link } from "react-router-dom";
import { FiHome } from "react-icons/fi";

const NotFound = () => {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
      <h1 className="text-7xl font-extrabold text-primary-600 dark:text-primary-400">404</h1>
      <p className="text-xl font-bold text-gray-900 dark:text-gray-50 mt-4">Page Not Found</p>
      <p className="text-gray-500 dark:text-gray-400 mt-2 max-w-md">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link to="/" className="btn-primary mt-6">
        <FiHome /> Back to Home
      </Link>
    </div>
  );
};

export default NotFound;
