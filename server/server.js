const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");

// Load the values from the .env file
dotenv.config();

// Connect to the database
connectDB();

const app = express();

// Middleware: runs on every request before our routes
app.use(cors()); // allows the React app to call this server
app.use(express.json()); // lets the server read JSON sent in requests

// A simple test route to check that the server works
app.get("/api/health", (req, res) => {
  res.json({ message: "Art Gallery API is running" });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});