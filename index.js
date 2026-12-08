const express = require("express");
const { connectDatabase } = require("./config/db");
const app = express();
const PORT = process.env.PORT;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

let databaseReady = false;
let databasePromise = null;

app.use(async (req, res, next) => {
  try {
    if (!databaseReady) {
      if (!databasePromise) {
        databasePromise = connectDatabase();
      }
      await databasePromise;
      databaseReady = true;
    }
    next();
  } catch (error) {
    console.error("Database connection error:", error.message);
    databasePromise = null;
    return res.status(500).json({
      message: "Database connection error",
    });
  }
});

app.use("/api", require("./routers/api"));

module.exports = app;
