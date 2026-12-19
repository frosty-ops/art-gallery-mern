const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const artworkRoutes = require("./routes/artworkRoutes");
const slotRoutes = require("./routes/slotRoutes");
const applicationRoutes = require("./routes/applicationRoutes");
const { notFound, errorHandler } = require("./middleware/errorHandler");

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

// Our routes
app.use("/api/auth", authRoutes);
app.use("/api/artworks", artworkRoutes);
app.use("/api/slots", slotRoutes);
app.use("/api/applications", applicationRoutes);

// These two must come AFTER all routes
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});