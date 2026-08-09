import { Link } from "react-router-dom";
import { FiBriefcase, FiMail, FiPhone, FiMapPin } from "react-icons/fi";

const Footer = () => {
  return (
    <footer className="mt-20 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950">
      <div className="container-app py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-2 font-extrabold text-lg text-primary-700 dark:text-primary-400 mb-3">
            <FiBriefcase className="h-6 w-6" />
            <span>KaamConnect</span>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Connecting daily-wage workers with nearby job opportunities, quickly and fairly.
          </p>
        </div>

        <div>
          <h4 className="font-semibold mb-3 text-gray-800 dark:text-gray-100">For Workers</h4>
          <ul className="space-y-2 text-sm text-gray-500 dark:text-gray-400">
            <li><Link to="/jobs" className="hover:text-primary-600">Browse Jobs</Link></li>
            <li><Link to="/register" className="hover:text-primary-600">Create Profile</Link></li>
            <li><Link to="/worker/dashboard" className="hover:text-primary-600">My Applications</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold mb-3 text-gray-800 dark:text-gray-100">For Employers</h4>
          <ul className="space-y-2 text-sm text-gray-500 dark:text-gray-400">
            <li><Link to="/employer/post-job" className="hover:text-primary-600">Post a Job</Link></li>
            <li><Link to="/employer/dashboard" className="hover:text-primary-600">Manage Jobs</Link></li>
            <li><Link to="/register" className="hover:text-primary-600">Employer Signup</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold mb-3 text-gray-800 dark:text-gray-100">Contact</h4>
          <ul className="space-y-2 text-sm text-gray-500 dark:text-gray-400">
            <li className="flex items-center gap-2"><FiMail /> support@kaamconnect.in</li>
            <li className="flex items-center gap-2"><FiPhone /> +91 90000 00000</li>
            <li className="flex items-center gap-2"><FiMapPin /> Hyderabad, Telangana, India</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-gray-200 dark:border-gray-800 py-4 text-center text-xs text-gray-500 dark:text-gray-400">
        &copy; {new Date().getFullYear()} KaamConnect — Local Job Opportunity Portal. All rights reserved.
      </div>
    </footer>
  );
};

export default Footer;
