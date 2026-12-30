// Use after AuthUser, which sets req.user
const requireAdmin = (req, res, next) => {
  const role = req.user?.userRole;
  if (role !== "Admin" && role !== "SuperAdmin") {
    return res
      .status(403)
      .json({ message: "You don't have permission to perform this action" });
  }
  next();
};

module.exports = requireAdmin;
