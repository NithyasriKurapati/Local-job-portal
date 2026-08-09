import { useState, useRef } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { FiCamera, FiSave, FiUser } from "react-icons/fi";
import api, { getImageUrl } from "../services/api";
import { useAuth } from "../hooks/useAuth";

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const {
    register,
    handleSubmit,
  } = useForm({
    defaultValues: {
      name: user?.name,
      phone: user?.phone,
      skills: user?.skills?.join(", "),
      companyName: user?.companyName,
      companyAddress: user?.companyAddress,
      village: user?.location?.village,
      town: user?.location?.town,
      district: user?.location?.district,
      state: user?.location?.state,
      latitude: user?.location?.latitude,
      longitude: user?.location?.longitude,
    },
  });

  const onSubmit = async (formData) => {
    setSaving(true);
    try {
      const { data } = await api.put("/users/profile", formData);
      updateUser(data.user);
      toast.success("Profile updated successfully");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("photo", file);

    setUploading(true);
    try {
      const { data } = await api.post("/users/upload-photo", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      updateUser(data.user);
      toast.success("Photo uploaded successfully");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to upload photo");
    } finally {
      setUploading(false);
    }
  };

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported by your browser");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const latInput = document.querySelector('input[name="latitude"]');
        const lngInput = document.querySelector('input[name="longitude"]');
        if (latInput) latInput.value = position.coords.latitude;
        if (lngInput) lngInput.value = position.coords.longitude;
        toast.success("Location detected. Don't forget to save!");
      },
      () => toast.error("Unable to retrieve your location")
    );
  };

  const photoUrl = user?.role === "employer" ? user?.companyLogo : user?.profilePhoto;

  return (
    <div className="container-app py-10 max-w-3xl">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-gray-50 mb-2">My Profile</h1>
      <p className="text-gray-500 dark:text-gray-400 mb-8">Keep your information up to date</p>

      <div className="card p-6 sm:p-8">
        <div className="flex items-center gap-5 mb-8">
          <div className="relative">
            {photoUrl ? (
              <img src={getImageUrl(photoUrl)} alt={user?.name} className="h-20 w-20 rounded-full object-cover border-2 border-primary-200" />
            ) : (
              <div className="h-20 w-20 rounded-full bg-primary-50 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 dark:text-primary-400">
                <FiUser className="h-8 w-8" />
              </div>
            )}
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="absolute -bottom-1 -right-1 bg-primary-600 text-white p-1.5 rounded-full hover:bg-primary-700"
            >
              <FiCamera className="h-3.5 w-3.5" />
            </button>
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
          </div>
          <div>
            <p className="font-bold text-lg text-gray-900 dark:text-gray-50">{user?.name}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">{user?.email}</p>
            <span className="badge bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 capitalize mt-1">
              {user?.role}
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Full Name</label>
              <input className="input" {...register("name")} />
            </div>
            <div>
              <label className="label">Phone Number</label>
              <input className="input" {...register("phone")} />
            </div>
          </div>

          {user?.role === "worker" && (
            <div>
              <label className="label">Skills (comma separated)</label>
              <input className="input" placeholder="Electrician, Plumber, Painter" {...register("skills")} />
            </div>
          )}

          {user?.role === "employer" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Company Name</label>
                <input className="input" {...register("companyName")} />
              </div>
              <div>
                <label className="label">Company Address</label>
                <input className="input" {...register("companyAddress")} />
              </div>
            </div>
          )}

          <div className="border-t border-gray-100 dark:border-gray-800 pt-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-gray-900 dark:text-gray-50">Location</h3>
              <button type="button" onClick={useMyLocation} className="text-xs text-primary-600 dark:text-primary-400 font-semibold">
                Use my current location
              </button>
            </div>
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
                <label className="label">District</label>
                <input className="input" {...register("district")} />
              </div>
              <div>
                <label className="label">State</label>
                <input className="input" {...register("state")} />
              </div>
              <div>
                <label className="label">Latitude</label>
                <input type="number" step="any" className="input" {...register("latitude")} />
              </div>
              <div>
                <label className="label">Longitude</label>
                <input type="number" step="any" className="input" {...register("longitude")} />
              </div>
            </div>
            {user?.role === "worker" && (
              <p className="text-xs text-gray-400 mt-2">
                Setting your location enables the "Nearby Jobs" feature on your dashboard.
              </p>
            )}
          </div>

          <button type="submit" disabled={saving} className="btn-primary">
            <FiSave /> {saving ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Profile;
