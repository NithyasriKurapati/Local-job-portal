import { useForm } from "react-hook-form";

const CATEGORIES = [
  "Construction", "Electrician", "Plumber", "Painter", "Carpenter", "Cleaner",
  "Cook", "Driver", "Farm Worker", "Mechanic", "Tailor", "Welder", "Delivery",
  "House Helper", "Others",
];

const toInputDate = (d) => (d ? new Date(d).toISOString().split("T")[0] : "");

const JobForm = ({ defaultValues, onSubmit, submitting, submitLabel = "Post Job" }) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: defaultValues
      ? {
          ...defaultValues,
          date: toInputDate(defaultValues.date),
          deadline: toInputDate(defaultValues.deadline),
          village: defaultValues.location?.village,
          town: defaultValues.location?.town,
          district: defaultValues.location?.district,
          state: defaultValues.location?.state,
          latitude: defaultValues.location?.latitude,
          longitude: defaultValues.location?.longitude,
        }
      : { workersRequired: 1, workingHours: "9:00 AM - 5:00 PM" },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <label className="label">Job Title *</label>
          <input className="input" placeholder="e.g. Skilled Electrician Needed" {...register("title", { required: "Title is required" })} />
          {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title.message}</p>}
        </div>

        <div className="sm:col-span-2">
          <label className="label">Description *</label>
          <textarea
            className="input min-h-[100px]"
            placeholder="Describe the work, requirements, and any tools needed..."
            {...register("description", { required: "Description is required" })}
          />
          {errors.description && <p className="text-xs text-red-500 mt-1">{errors.description.message}</p>}
        </div>

        <div>
          <label className="label">Category *</label>
          <select className="input" {...register("category", { required: "Category is required" })}>
            <option value="">Select category</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          {errors.category && <p className="text-xs text-red-500 mt-1">{errors.category.message}</p>}
        </div>

        <div>
          <label className="label">Daily Wage (₹) *</label>
          <input
            type="number"
            className="input"
            placeholder="500"
            {...register("dailyWage", { required: "Daily wage is required", min: { value: 1, message: "Must be greater than 0" } })}
          />
          {errors.dailyWage && <p className="text-xs text-red-500 mt-1">{errors.dailyWage.message}</p>}
        </div>

        <div>
          <label className="label">Workers Required</label>
          <input type="number" min="1" className="input" {...register("workersRequired", { min: 1 })} />
        </div>

        <div>
          <label className="label">Working Hours</label>
          <input className="input" placeholder="9:00 AM - 5:00 PM" {...register("workingHours")} />
        </div>

        <div>
          <label className="label">Job Date *</label>
          <input type="date" className="input" {...register("date", { required: "Job date is required" })} />
          {errors.date && <p className="text-xs text-red-500 mt-1">{errors.date.message}</p>}
        </div>

        <div>
          <label className="label">Application Deadline *</label>
          <input type="date" className="input" {...register("deadline", { required: "Deadline is required" })} />
          {errors.deadline && <p className="text-xs text-red-500 mt-1">{errors.deadline.message}</p>}
        </div>

        <div>
          <label className="label">Contact Phone *</label>
          <input className="input" placeholder="9876543210" {...register("phone", { required: "Phone is required" })} />
          {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone.message}</p>}
        </div>
      </div>

      <div className="border-t border-gray-100 dark:border-gray-800 pt-5">
        <h3 className="font-bold text-gray-900 dark:text-gray-50 mb-4">Job Location</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Village</label>
            <input className="input" {...register("village")} />
          </div>
          <div>
            <label className="label">Town</label>
            <input className="input" {...register("town")} />
          </div>
          <div>
            <label className="label">District *</label>
            <input className="input" {...register("district", { required: "District is required" })} />
            {errors.district && <p className="text-xs text-red-500 mt-1">{errors.district.message}</p>}
          </div>
          <div>
            <label className="label">State *</label>
            <input className="input" {...register("state", { required: "State is required" })} />
            {errors.state && <p className="text-xs text-red-500 mt-1">{errors.state.message}</p>}
          </div>
          <div>
            <label className="label">Latitude (optional, enables nearby search)</label>
            <input type="number" step="any" className="input" placeholder="17.3850" {...register("latitude")} />
          </div>
          <div>
            <label className="label">Longitude (optional, enables nearby search)</label>
            <input type="number" step="any" className="input" placeholder="78.4867" {...register("longitude")} />
          </div>
        </div>
      </div>

      <button type="submit" disabled={submitting} className="btn-primary w-full sm:w-auto">
        {submitting ? "Saving..." : submitLabel}
      </button>
    </form>
  );
};

export default JobForm;
