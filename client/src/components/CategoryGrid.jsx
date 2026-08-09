import { useNavigate } from "react-router-dom";
import {
  FiTool,
  FiZap,
  FiDroplet,
  FiEdit3,
  FiScissors,
  FiTrash2,
  FiCoffee,
  FiTruck,
  FiSun,
  FiSettings,
  FiPackage,
  FiHome,
  FiGrid,
} from "react-icons/fi";
import { GiWheat } from "react-icons/gi";

const categoryIcons = {
  Construction: FiTool,
  Electrician: FiZap,
  Plumber: FiDroplet,
  Painter: FiEdit3,
  Carpenter: FiTool,
  Cleaner: FiTrash2,
  Cook: FiCoffee,
  Driver: FiTruck,
  "Farm Worker": GiWheat,
  Mechanic: FiSettings,
  Tailor: FiScissors,
  Welder: FiSun,
  Delivery: FiPackage,
  "House Helper": FiHome,
  Others: FiGrid,
};

const categories = [
  "Construction",
  "Electrician",
  "Plumber",
  "Painter",
  "Carpenter",
  "Cleaner",
  "Cook",
  "Driver",
  "Farm Worker",
  "Mechanic",
  "Tailor",
  "Welder",
  "Delivery",
  "House Helper",
  "Others",
];

const CategoryGrid = () => {
  const navigate = useNavigate();

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
      {categories.map((cat) => {
        const Icon = categoryIcons[cat] || FiGrid;
        return (
          <button
            key={cat}
            onClick={() => navigate(`/jobs?category=${encodeURIComponent(cat)}`)}
            className="card flex flex-col items-center justify-center gap-2 py-6 hover:border-primary-400 hover:shadow-md transition-all group"
          >
            <div className="p-3 rounded-full bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 group-hover:scale-110 transition-transform">
              <Icon className="h-6 w-6" />
            </div>
            <span className="text-sm font-medium text-gray-700 dark:text-gray-200">{cat}</span>
          </button>
        );
      })}
    </div>
  );
};

export default CategoryGrid;
