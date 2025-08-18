/**
 * @file server.js
 * @description Node.js backend server for the family budget tracker dashboard.
 * Provides API endpoints, reads from Google Sheets data, and serves static assets to the client.
 *
 * @author Borislav Sabotinov
 */


const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;

// Serve index.html from src
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../index.html"));
});

// Serve resources under / (so /styles, /images, /sounds just work)
app.use("/", express.static(path.join(__dirname, "../../resources")));

// Also serve any other static assets inside src (if needed)
app.use("/", express.static(path.join(__dirname, "..")));

// Endpoint to list images in the images/ folder
app.get("/images-list", (req, res) => {
  const imagesDir = path.join(__dirname, "../../resources/images/photos");

  fs.readdir(imagesDir, (err, files) => {
    if (err) {
      console.error("Error reading images dir:", err);
      return res.status(500).json({ error: "Failed to read images dir" });
    }

    // Filter only .jpg/.png/.gif/etc.
    const images = files.filter(f =>
      f.match(/\.(jpg|jpeg|png|gif|webp)$/i)
    );

    res.json(images);
  });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
