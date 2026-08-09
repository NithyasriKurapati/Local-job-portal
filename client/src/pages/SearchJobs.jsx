import { useEffect, useState, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { FiFilter, FiX } from "react-icons/fi";
import api from "../services/api";
import JobCard from "../components/JobCard";
import Spinner from "../components/Spinner";
import Pagination from "../components/Pagination";
import { useDebounce } from "../hooks/useDebounce";

const CATEGORIES = [
  "Construction", "Electrician", "Plumber", "Painter", "Carpenter", "Cleaner",
  "Cook", "Driver", "Farm Worker", "Mechanic", "Tailor", "Welder", "Delivery",
  "House Helper", "Others",
];

const SearchJobs = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageInfo, setPageInfo] = useState({ page: 1, pages: 1, total: 0 });
  const [showFilters, setShowFilters] = useState(false);

  const [keyword, setKeyword] = useState(searchParams.get("keyword") || "");
  const debouncedKeyword = useDebounce(keyword, 500);
  const [district, setDistrict] = useState(searchParams.get("district") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [minWage, setMinWage] = useState(searchParams.get("minWage") || "");
  const [maxWage, setMaxWage] = useState(searchParams.get("maxWage") || "");
  const [sort, setSort] = useState(searchParams.get("sort") || "");
  const [page, setPage] = useState(Number(searchParams.get("page")) || 1);

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page,
        limit: 9,
        ...(debouncedKeyword && { keyword: debouncedKeyword }),
        ...(district && { district }),
        ...(category && { category }),
        ...(minWage && { minWage }),
        ...(maxWage && { maxWage }),
        ...(sort && { sort }),
      };
      const { data } = await api.get("/jobs", { params });
      setJobs(data.jobs);
      setPageInfo({ page: data.page, pages: data.pages, total: data.total });

      const newSearchParams = {};
      Object.entries(params).forEach(([k, v]) => {
        if (v) newSearchParams[k] = v;
      });
      setSearchParams(newSearchParams, { replace: true });
    } catch (error) {
      // no-op, empty state handles it
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedKeyword, district, category, minWage, maxWage, sort, page]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  useEffect(() => {
    setPage(1);
  }, [debouncedKeyword, district, category, minWage, maxWage, sort]);

  const clearFilters = () => {
    setKeyword("");
    setDistrict("");
    setCategory("");
    setMinWage("");
    setMaxWage("");
    setSort("");
  };

  const hasActiveFilters = keyword || district || category || minWage || maxWage || sort;

  return (
    <div className="container-app py-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-gray-50">Find Jobs</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">{pageInfo.total} jobs available</p>
        </div>
        <button onClick={() => setShowFilters(!showFilters)} className="btn-secondary sm:hidden">
          <FiFilter /> Filters
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Filters sidebar */}
        <aside className={`lg:block ${showFilters ? "block" : "hidden"} lg:col-span-1`}>
          <div className="card p-5 space-y-5 sticky top-20">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-gray-900 dark:text-gray-50">Filters</h3>
              {hasActiveFilters && (
                <button onClick={clearFilters} className="text-xs text-primary-600 dark:text-primary-400 flex items-center gap-1">
                  <FiX className="h-3 w-3" /> Clear
                </button>
              )}
            </div>

            <div>
              <label className="label">Keyword</label>
              <input className="input" value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="Job title..." />
            </div>

            <div>
              <label className="label">District</label>
              <input className="input" value={district} onChange={(e) => setDistrict(e.target.value)} placeholder="e.g. Hyderabad" />
            </div>

            <div>
              <label className="label">Category</label>
              <select className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="">All Categories</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label">Daily Wage Range (₹)</label>
              <div className="flex gap-2">
                <input type="number" className="input" placeholder="Min" value={minWage} onChange={(e) => setMinWage(e.target.value)} />
                <input type="number" className="input" placeholder="Max" value={maxWage} onChange={(e) => setMaxWage(e.target.value)} />
              </div>
            </div>

            <div>
              <label className="label">Sort By</label>
              <select className="input" value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="">Most Recent</option>
                <option value="wage_asc">Wage: Low to High</option>
                <option value="wage_desc">Wage: High to Low</option>
                <option value="deadline">Deadline Soon</option>
              </select>
            </div>
          </div>
        </aside>

        {/* Results */}
        <div className="lg:col-span-3">
          {loading ? (
            <Spinner fullScreen />
          ) : jobs.length === 0 ? (
            <div className="card p-12 text-center">
              <p className="text-gray-500 dark:text-gray-400">No jobs match your filters. Try adjusting your search.</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {jobs.map((job) => (
                  <JobCard key={job._id} job={job} />
                ))}
              </div>
              <Pagination page={pageInfo.page} pages={pageInfo.pages} onPageChange={setPage} />
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default SearchJobs;
