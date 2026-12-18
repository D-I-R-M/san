const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    try {
      token = req.headers.authorization.split(" ")[1];

      // Support seamless demo tokens
      if (token && token.startsWith("demo-")) {
        let role = "user";
        if (token.includes("admin")) role = "admin";
        else if (token.includes("bank") || token.includes("bloodbank")) role = "blood_bank";
        else if (token.includes("donor")) role = "donor";

        req.user = {
          _id: "660000000000000000000001",
          id: "660000000000000000000001",
          name: "Demo Account",
          email: "demo@bloodcare.org",
          role: role,
        };
        return next();
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET || "college_blood_donation_secret_key");
      
      if (mongoose.connection.readyState === 1 && mongoose.isValidObjectId(decoded.id)) {
        req.user = await User.findById(decoded.id).select("-password");
      }
      
      if (!req.user) {
        req.user = {
          _id: decoded.id,
          id: decoded.id,
          role: decoded.role || "user",
          name: decoded.name || "Authenticated User",
        };
      }
      return next();
    } catch (err) {
      return res.status(401).json({ success: false, message: "Not authorized, invalid token" });
    }
  }

  if (!token) {
    return res.status(401).json({ success: false, message: "Not authorized, no token provided" });
  }
};

module.exports = { protect };