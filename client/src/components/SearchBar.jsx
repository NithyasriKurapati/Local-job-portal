import { useState } from "react";
import { FiSearch, FiMapPin } from "react-icons/fi";

const SearchBar = ({ onSearch, initialKeyword = "", initialDistrict = "" }) => {
  const [keyword, setKeyword] = useState(initialKeyword);
  const [district, setDistrict] = useState(initialDistrict);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch({ keyword, district });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col sm:flex-row gap-3 bg-white dark:bg-gray-900 p-3 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-800 w-full max-w-3xl mx-auto"
    >
      <div className="flex items-center gap-2 flex-1 px-3">
        <FiSearch className="text-gray-400 h-5 w-5 shrink-0" />
        <input
          type="text"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="Job title, e.g. Electrician, Cook..."
          className="w-full bg-transparent outline-none text-sm py-2 text-gray-800 dark:text-gray-100 placeholder-gray-400"
        />
      </div>
      <div className="hidden sm:block w-px bg-gray-200 dark:bg-gray-700" />
      <div className="flex items-center gap-2 flex-1 px-3">
        <FiMapPin className="text-gray-400 h-5 w-5 shrink-0" />
        <input
          type="text"
          value={district}
          onChange={(e) => setDistrict(e.target.value)}
          placeholder="District, e.g. Hyderabad"
          className="w-full bg-transparent outline-none text-sm py-2 text-gray-800 dark:text-gray-100 placeholder-gray-400"
        />
      </div>
      <button type="submit" className="btn-primary shrink-0">
        <FiSearch className="h-4 w-4" /> Search
      </button>
    </form>
  );
};

export default SearchBar;
