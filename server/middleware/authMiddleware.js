const jwt = require("jsonwebtoken");
const User = require("../models/User");

// protect: checks the token and finds out WHO is calling
const protect = async (req, res, next) => {
  try {
    const header = req.headers.authorization;

    // The token must arrive as:  Authorization: Bearer <token>
    if (!header || !header.startsWith("Bearer ")) {
      res.status(401);
      throw new Error("Not logged in: token missing");
    }

    const token = header.split(" ")[1];

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      res.status(401);
      throw new Error("Not logged in: invalid or expired token");
    }

    // Find the user from the id inside the token (without the password)
    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      res.status(401);
      throw new Error("User no longer exists");
    }

    req.user = user; // later code can now use req.user
    next();
  } catch (error) {
    next(error);
  }
};

// authorizeRoles: checks if this user's ROLE is allowed to do this
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      res.status(403);
      return next(new Error("You are not allowed to do this"));
    }
    next();
  };
};

module.exports = { protect, authorizeRoles };