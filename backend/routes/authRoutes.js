const express = require("express");
const router = express.Router();
const {
  registerEmployee,
  login,
  getMe,
  changeMyPassword,
  createStaffAccount,
  listStaff,
  listAllUsers,
  deleteUser,
  resetUserPassword,
  listPending,
  approveUser,
  rejectUser,
} = require("../controllers/authController");
const { protect, authorize } = require("../middleware/auth");

router.post("/register", registerEmployee);
router.post("/login", login);
router.get("/me", protect, getMe);
router.post("/change-password", protect, changeMyPassword);

router.post("/staff", protect, authorize("admin"), createStaffAccount);
router.get("/staff", protect, authorize("hr", "manager", "admin"), listStaff);

router.get("/users", protect, authorize("admin"), listAllUsers);
router.delete("/users/:id", protect, authorize("admin"), deleteUser);
router.post("/users/:id/reset-password", protect, authorize("admin"), resetUserPassword);

router.get("/pending", protect, authorize("admin"), listPending);
router.patch("/approve/:id", protect, authorize("admin"), approveUser);
router.delete("/pending/:id", protect, authorize("admin"), rejectUser);

module.exports = router;
