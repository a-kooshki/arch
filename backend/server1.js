const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;
const dataPath = path.join(__dirname, "data/registrations.json");

app.use(express.json());
app.use(express.static(path.join(__dirname, "..")));

app.get("/api/registrations", (req, res) => {
  fs.readFile(dataPath, "utf8", (err, data) => {
    if (err) return res.json([]);
    res.json(JSON.parse(data || "[]"));
  });
});

app.post("/api/register", (req, res) => {
  const newEntry = req.body;
  fs.readFile(dataPath, "utf8", (err, data) => {
    const arr = err ? [] : JSON.parse(data || "[]");
    arr.push({ ...newEntry, date: new Date().toISOString() });
    fs.mkdirSync(path.dirname(dataPath), { recursive: true });
    fs.writeFile(dataPath, JSON.stringify(arr, null, 2), () => res.json({ ok: true }));
  });
});

app.listen(PORT, () => console.log(`✅ Server running on http://localhost:${PORT}`));
