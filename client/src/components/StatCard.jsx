const StatCard = ({ icon: Icon, label, value, color = "primary" }) => {
  const colors = {
    primary: "bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400",
    accent: "bg-accent-500/10 text-accent-600",
    red: "bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400",
    blue: "bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400",
  };

  return (
    <div className="card p-5 flex items-center gap-4">
      <div className={`p-3 rounded-xl ${colors[color]}`}>
        <Icon className="h-6 w-6" />
      </div>
      <div>
        <p className="text-2xl font-extrabold text-gray-900 dark:text-gray-50">{value}</p>
        <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
      </div>
    </div>
  );
};

export default StatCard;
