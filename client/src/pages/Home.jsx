import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiUsers, FiBriefcase, FiMapPin, FiShield } from "react-icons/fi";
import SearchBar from "../components/SearchBar";
import CategoryGrid from "../components/CategoryGrid";
import JobCard from "../components/JobCard";
import Spinner from "../components/Spinner";
import api from "../services/api";

const Home = () => {
  const navigate = useNavigate();
  const [featuredJobs, setFeaturedJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const { data } = await api.get("/jobs", { params: { limit: 6, sort: "createdAt" } });
        setFeaturedJobs(data.jobs);
      } catch (error) {
        // fail silently on landing page
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  const handleSearch = ({ keyword, district }) => {
    const params = new URLSearchParams();
    if (keyword) params.set("keyword", keyword);
    if (district) params.set("district", district);
    navigate(`/jobs?${params.toString()}`);
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-b from-primary-50 to-white dark:from-gray-900 dark:to-gray-950 py-20 px-4 overflow-hidden">
        <div className="container-app text-center relative z-10">
          <span className="badge bg-primary-100 text-primary-700 dark:bg-primary-900/40 dark:text-primary-400 mb-4">
            Trusted by workers &amp; employers across your district
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 dark:text-gray-50 mb-4 leading-tight">
            Find Daily-Wage Jobs <br className="hidden sm:block" /> Near You, Today.
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto mb-8">
            KaamConnect connects skilled workers with local employers — construction, electrician, cook, driver,
            and more. Apply in one tap. Hire in minutes.
          </p>

          <SearchBar onSearch={handleSearch} />

          <div className="flex justify-center gap-3 mt-6">
            <button onClick={() => navigate("/register")} className="btn-primary">
              Get Started Free
            </button>
            <button onClick={() => navigate("/jobs")} className="btn-secondary">
              Browse All Jobs
            </button>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="container-app -mt-8 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: FiBriefcase, label: "Active Jobs", value: "1,200+" },
            { icon: FiUsers, label: "Registered Workers", value: "8,500+" },
            { icon: FiMapPin, label: "Districts Covered", value: "40+" },
            { icon: FiShield, label: "Verified Employers", value: "600+" },
          ].map((stat) => (
            <div key={stat.label} className="card p-5 text-center">
              <stat.icon className="h-6 w-6 mx-auto mb-2 text-primary-600 dark:text-primary-400" />
              <p className="text-xl font-extrabold text-gray-900 dark:text-gray-50">{stat.value}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="container-app py-16">
        <div className="text-center mb-8">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-gray-50">Popular Categories</h2>
          <p className="text-gray-500 dark:text-gray-400 mt-2">Choose a category to find work that matches your skills</p>
        </div>
        <CategoryGrid />
      </section>

      {/* Featured Jobs */}
      <section className="container-app py-8 pb-20">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-gray-50">Featured Jobs</h2>
            <p className="text-gray-500 dark:text-gray-400 mt-2">Fresh opportunities posted by employers near you</p>
          </div>
          <button onClick={() => navigate("/jobs")} className="btn-outline hidden sm:inline-flex">
            View All
          </button>
        </div>

        {loading ? (
          <Spinner fullScreen />
        ) : featuredJobs.length === 0 ? (
          <p className="text-center text-gray-500 dark:text-gray-400 py-10">No jobs posted yet. Check back soon!</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {featuredJobs.map((job) => (
              <JobCard key={job._id} job={job} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Home;
