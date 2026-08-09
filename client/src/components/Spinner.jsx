const Spinner = ({ size = "md", fullScreen = false }) => {
  const sizes = {
    sm: "h-5 w-5 border-2",
    md: "h-8 w-8 border-[3px]",
    lg: "h-14 w-14 border-4",
  };

  const spinner = (
    <div
      className={`${sizes[size]} animate-spin rounded-full border-primary-600 border-t-transparent dark:border-primary-400 dark:border-t-transparent`}
      role="status"
      aria-label="Loading"
    />
  );

  if (fullScreen) {
    return (
      <div className="flex min-h-[60vh] w-full items-center justify-center">
        {spinner}
      </div>
    );
  }

  return spinner;
};

export default Spinner;
