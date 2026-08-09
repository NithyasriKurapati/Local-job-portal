const mongoose = require("mongoose");

const CATEGORIES = [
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

const jobSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, "Job title is required"], trim: true },
    description: { type: String, required: [true, "Description is required"], trim: true },
    category: {
      type: String,
      required: true,
      enum: CATEGORIES,
    },
    dailyWage: { type: Number, required: [true, "Daily wage is required"], min: 0 },
    location: {
      village: { type: String, trim: true },
      town: { type: String, trim: true },
      district: { type: String, trim: true, required: true },
      state: { type: String, trim: true, required: true },
      latitude: { type: Number },
      longitude: { type: Number },
    },
    workingHours: { type: String, trim: true, default: "9:00 AM - 5:00 PM" },
    date: { type: Date, required: true },
    employer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    phone: { type: String, required: [true, "Contact phone is required"] },
    workersRequired: { type: Number, default: 1, min: 1 },
    status: {
      type: String,
      enum: ["open", "closed", "expired"],
      default: "open",
    },
    deadline: { type: Date, required: true },
    isSpam: { type: Boolean, default: false },
  },
  { timestamps: true }
);

jobSchema.index({ title: "text", description: "text" });
jobSchema.index({ "location.district": 1, "location.state": 1, category: 1, status: 1 });

jobSchema.statics.CATEGORIES = CATEGORIES;

module.exports = mongoose.model("Job", jobSchema);
