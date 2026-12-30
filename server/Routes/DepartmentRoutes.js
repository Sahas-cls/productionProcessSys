// DepartmentRoutes.js
const express = require("express");
const router = express.Router(); // This line was missing in your code
const departmentController = require("../controllers/DepartmentController");
const authMiddleware = require("../middlewares/AuthUser");
const requireAdmin = require("../middlewares/RequireAdmin");

router.post("/", authMiddleware, requireAdmin, departmentController.createDepartment);
// Get departments by factory ID
router.get("/:factory_id", departmentController.getDepartments);

router.get("/:department_id", departmentController.getDepartmentById); // Read (single)
router.put("/:department_id", authMiddleware, requireAdmin, departmentController.updateDepartment); // Update
router.delete("/:department_id", authMiddleware, requireAdmin, departmentController.deleteDepartment); // Delete

module.exports = router;
