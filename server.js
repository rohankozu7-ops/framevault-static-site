const express = require("express");
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const app = express();

// Ensure uploads folder exists
const uploadFolder = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadFolder)) fs.mkdirSync(uploadFolder);

// Serve static files
app.use(express.static("public"));
app.use("/uploads", express.static("uploads"));

// Multer storage
const storage = multer.diskStorage({
  destination: function(req, file, cb) { cb(null, "uploads/"); },
  filename: function(req, file, cb) { cb(null, Date.now() + "-" + file.originalname); }
});
const upload = multer({ storage: storage });

// Upload endpoint
app.post("/upload", upload.single("image"), (req, res) => {
  res.json({ url: `/uploads/${req.file.filename}`, name: req.file.originalname });
});

// Endpoint to get all uploaded images as JSON
app.get("/images", (req, res) => {
  fs.readdir(uploadFolder, (err, files) => {
    if (err) return res.json([]);
    const images = files.filter(f => f.match(/\.(jpg|jpeg|png|gif)$/i))
                        .map(f => ({ url: `/uploads/${f}`, name: f }));
    res.json(images);
  });
});

app.listen(3000, () => console.log("Server running on http://localhost:3000"));