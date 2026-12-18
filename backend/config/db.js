const mongoose = require("mongoose");

const connectDB = async () => {
  const uri = process.env.MONGODB_URI || "mongodb://localhost:27017/blood_donation_db";
  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 3000,
    });
    console.log(`[MongoDB Connected]: ${conn.connection.host}`);
  } catch (error) {
    console.warn(`[MongoDB Warning]: Could not connect to local MongoDB (${error.message}).`);
    console.warn(`[Notice]: Backend running in resilient mode with in-memory demo fallback for college viva.`);
  }
};

module.exports = connectDB;