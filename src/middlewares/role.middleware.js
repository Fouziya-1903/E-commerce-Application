export const requireRole =
  (...allowedRoles) =>
  (req, res, next) => {
    if (!req.userType || !allowedRoles.includes(req.userType)) {
      return res
        .status(403)
        .send("Forbidden: you do not have permission to do this");
    }
    next();
  };
