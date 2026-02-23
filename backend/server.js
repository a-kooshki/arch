// backend/server.js
const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;



// مسیر فایل JSON ثبت‌نام‌ها
const dataDir = path.join(__dirname, "data");
const dataPath = path.join(dataDir, "registrations.json");


// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, ".."))); // serve index.html, register.html, images, css



app.post("/api/register", (req, res) => {
  const newEntry = req.body;
  fs.readFile(dataPath, "utf8", (err, data) => {
    const arr = err ? [] : JSON.parse(data || "[]");

    // محدودیت ظرفیت
    if (arr.length >= 10) {
      return res.status(400).json({ ok: false, message: "ظرفیت تکمیل است!" });
    }

    arr.push({ ...newEntry, date: new Date().toISOString() });
    fs.mkdirSync(path.dirname(dataPath), { recursive: true });
    fs.writeFile(dataPath, JSON.stringify(arr, null, 2), () => res.json({ ok: true }));
  });
});



// API: دریافت تمام ثبت‌نام‌ها
app.get("/api/registrations", (req, res) => {
  if (!fs.existsSync(dataPath)) return res.json([]);
  fs.readFile(dataPath, "utf8", (err, data) => {
    if (err) return res.json([]);
    res.json(JSON.parse(data || "[]"));
  });
});

// API: ثبت نام جدید
app.post("/api/register", (req, res) => {
  const newEntry = req.body;

  // اعتبارسنجی: همه فیلدها باید پر باشند
  const requiredFields = ["fullname", "nationalId", "studentId", "phone", "university", "field"];
  for (const field of requiredFields) {
    if (!newEntry[field] || !newEntry[field].toString().trim()) {
      return res.status(400).json({ ok: false, message: `فیلد ${field} الزامی است` });
    }
  }

  // خواندن و نوشتن JSON
  const arr = fs.existsSync(dataPath) ? JSON.parse(fs.readFileSync(dataPath, "utf8") || "[]") : [];
  arr.push({ ...newEntry, date: new Date().toISOString() });

  // مطمئن شدن از وجود پوشه data
  fs.mkdirSync(dataDir, { recursive: true });
  fs.writeFileSync(dataPath, JSON.stringify(arr, null, 2));

  res.json({ ok: true, message: "ثبت نام با موفقیت انجام شد!" });
});

// س

// مسیر ذخیره عضویت انجمن
const memberFilePath = path.join(__dirname, "data", "members.json");

// ذخیره فرم عضویت
app.post("/save", (req, res) => {
    const entry = req.body;

    // خواندن فایل قبلی
    let arr = [];
    if (fs.existsSync(memberFilePath)) {
        arr = JSON.parse(fs.readFileSync(memberFilePath, "utf8") || "[]");
    }

    // اضافه کردن تاریخ
    entry.saved_at = new Date().toISOString();

    // اضافه کردن به آرایه
    arr.push(entry);

    // مطمئن شدن از وجود پوشه
    fs.mkdirSync(path.join(__dirname, "data"), { recursive: true });

    // ذخیره نهایی
    fs.writeFileSync(memberFilePath, JSON.stringify(arr, null, 2));

    res.json({ ok: true, message: "Saved successfully" });
});


app.listen(PORT, () => console.log(`✅ Server running on http://localhost:${PORT}`));





