const express = require("express");
const {
  getAllUsers,
  deleteUser,
  toggleUserStatus,
  getAllJobsAdmin,
  deleteJobAdmin,
  markJobSpam,
  getDashboardStats,
} = require("../controllers/adminController");
const { protect } = require("../middleware/auth");
const { authorize } = require("../middleware/role");

const router = express.Router();

router.use(protect, authorize("admin"));

router.get("/dashboard", getDashboardStats);

router.get("/users", getAllUsers);
router.delete("/users/:id", deleteUser);
router.put("/users/:id/toggle-status", toggleUserStatus);

router.get("/jobs", getAllJobsAdmin);
router.delete("/jobs/:id", deleteJobAdmin);
router.put("/jobs/:id/mark-spam", markJobSpam);

module.exports = router;
