const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const experienceSchema = new mongoose.Schema(
  {
    title: { type: String, trim: true },
    years: { type: Number, default: 0 },
    description: { type: String, trim: true },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Name is required"], trim: true },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please enter a valid email"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: 6,
      select: false,
    },
    phone: { type: String, trim: true },
    role: {
      type: String,
      enum: ["worker", "employer", "admin"],
      default: "worker",
    },
    profilePhoto: { type: String, default: "" },

    // Worker specific
    skills: [{ type: String, trim: true }],
    experience: [experienceSchema],

    // Employer specific
    companyName: { type: String, trim: true },
    companyLogo: { type: String, default: "" },
    companyAddress: { type: String, trim: true },

    // Location (used for "nearby jobs")
    location: {
      village: { type: String, trim: true },
      town: { type: String, trim: true },
      district: { type: String, trim: true },
      state: { type: String, trim: true },
      latitude: { type: Number },
      longitude: { type: Number },
    },

    savedJobs: [{ type: mongoose.Schema.Types.ObjectId, ref: "Job" }],

    isActive: { type: Boolean, default: true },
    isVerified: { type: Boolean, default: false },
  },
  { timestamps: true }
);

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

userSchema.methods.toSafeObject = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model("User", userSchema);
