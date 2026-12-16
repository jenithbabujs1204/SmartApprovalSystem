const jwt = require("jsonwebtoken");

// 1. Verify JWT token and attach user data to req.user
const protect = (req, res, next) => {
  const authHeader = req.headers.authorization;

  // Expect format: "Authorization: Bearer <token>"
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Not authorized, token missing" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // e.g. { id: "...", role: "MANAGER" }
    next();
  } catch (error) {
    return res.status(401).json({ message: "Not authorized, invalid or expired token" });
  }
};

// 2. Restrict route access to specific user roles
const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Access denied for role ${req.user?.role || "unknown"}`,
      });
    }
    next();
  };
};

module.exports = { protect, authorizeRoles };
