import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  FiSun,
  FiMoon,
  FiMenu,
  FiX,
  FiBriefcase,
  FiBell,
  FiUser,
  FiLogOut,
} from "react-icons/fi";
import { useAuth } from "../hooks/useAuth";
import { useTheme } from "../hooks/useTheme";
import toast from "react-hot-toast";

const Navbar = () => {
  const { user, logout } = useAuth();
  const { darkMode, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success("Logged out successfully");
    navigate("/");
    setOpen(false);
  };

  const dashboardPath =
    user?.role === "admin" ? "/admin/dashboard" : user?.role === "employer" ? "/employer/dashboard" : "/worker/dashboard";

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive
        ? "text-primary-600 dark:text-primary-400"
        : "text-gray-600 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 dark:border-gray-800 bg-white/90 dark:bg-gray-950/90 backdrop-blur">
      <nav className="container-app flex items-center justify-between h-16">
        <Link to="/" className="flex items-center gap-2 font-extrabold text-lg text-primary-700 dark:text-primary-400">
          <FiBriefcase className="h-6 w-6" />
          <span>KaamConnect</span>
        </Link>

        <div className="hidden md:flex items-center gap-6">
          <NavLink to="/" className={navLinkClass} end>
            Home
          </NavLink>
          <NavLink to="/jobs" className={navLinkClass}>
            Find Jobs
          </NavLink>
          {user && (
            <NavLink to={dashboardPath} className={navLinkClass}>
              Dashboard
            </NavLink>
          )}
        </div>

        <div className="hidden md:flex items-center gap-3">
          <button
            onClick={toggleTheme}
            aria-label="Toggle dark mode"
            className="p-2 rounded-full text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition"
          >
            {darkMode ? <FiSun className="h-5 w-5" /> : <FiMoon className="h-5 w-5" />}
          </button>

          {user ? (
            <>
              <Link
                to="/notifications"
                className="p-2 rounded-full text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition"
              >
                <FiBell className="h-5 w-5" />
              </Link>
              <Link to="/profile" className="p-2 rounded-full text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition">
                <FiUser className="h-5 w-5" />
              </Link>
              <button onClick={handleLogout} className="btn-secondary !py-2">
                <FiLogOut className="h-4 w-4" /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-secondary !py-2">
                Login
              </Link>
              <Link to="/register" className="btn-primary !py-2">
                Get Started
              </Link>
            </>
          )}
        </div>

        <button className="md:hidden p-2 text-gray-700 dark:text-gray-200" onClick={() => setOpen(!open)}>
          {open ? <FiX className="h-6 w-6" /> : <FiMenu className="h-6 w-6" />}
        </button>
      </nav>

      {open && (
        <div className="md:hidden border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 px-4 py-4 space-y-3">
          <Link to="/" onClick={() => setOpen(false)} className="block text-sm font-medium text-gray-700 dark:text-gray-200">
            Home
          </Link>
          <Link to="/jobs" onClick={() => setOpen(false)} className="block text-sm font-medium text-gray-700 dark:text-gray-200">
            Find Jobs
          </Link>
          {user && (
            <Link to={dashboardPath} onClick={() => setOpen(false)} className="block text-sm font-medium text-gray-700 dark:text-gray-200">
              Dashboard
            </Link>
          )}
          <button onClick={toggleTheme} className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-200">
            {darkMode ? <FiSun className="h-4 w-4" /> : <FiMoon className="h-4 w-4" />} Toggle theme
          </button>
          {user ? (
            <button onClick={handleLogout} className="btn-secondary w-full justify-center">
              <FiLogOut className="h-4 w-4" /> Logout
            </button>
          ) : (
            <div className="flex gap-3">
              <Link to="/login" onClick={() => setOpen(false)} className="btn-secondary flex-1 justify-center">
                Login
              </Link>
              <Link to="/register" onClick={() => setOpen(false)} className="btn-primary flex-1 justify-center">
                Get Started
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
};

export default Navbar;
