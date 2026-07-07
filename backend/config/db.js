/**
 * MongoDB connection using Mongoose.
 */
const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      // Stable defaults — Mongoose 8 already handles these well.
      autoIndex: true,
    });
    console.log(`✅  MongoDB connected: ${conn.connection.host}`);
  } catch (err) {
    console.error("❌  MongoDB connection error:", err.message);
    throw err;
  }
};

module.exports = connectDB;
