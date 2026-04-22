const express = require("express");

const app = express();
const cors = require("cors");
app.use(cors());
app.use(express.json());
const PORT = 3000;
/*connect mongoose*/
const mongoose = require("mongoose");

// الاتصال بقاعدة البيانات
mongoose.connect("mongodb+srv://chasamya123_db_user:20CU3iFVp1NJCb19@football.ml8zsco.mongodb.net/?appName=football")
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.log(err));
//giving a token
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
//using password admin with jeton
const ADMIN = {
  username: "admin",
  password: "$2b$10$rlZNrawDaRHdc2.HjUK2LOsQNNS3c0PRvqWH25EbFfqKStdZOyZXK"
};


//bcrypt.hash("123456", 10).then(console.log);

const SECRET = "mysecretkey";

app.post("/login", async (req, res) => {
  const { username, password } = req.body;

  if (username !== ADMIN.username) {
    return res.status(401).json({ message: "بيانات خاطئة" });
  }

  const isMatch = await bcrypt.compare(password, ADMIN.password);

  if (!isMatch) {
    return res.status(401).json({ message: "كلمة المرور غير صحيحة" });
  }

  const token = jwt.sign({ username }, SECRET, { expiresIn: "1d" });

  res.json({ message: "تم تسجيل الدخول", token });
});

//Midlware auth

function auth(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ message: "غير مصرح" });
  }

  const token = authHeader.split(" ")[1]; // فصل Bearer

  try {
    const decoded = jwt.verify(token, SECRET);
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ message: "توكن غير صالح" });
  }
}





//Model************************************
const matchSchema = new mongoose.Schema({
  team1: String,
  team2: String,
  score: String,
  date: String,
  time: String,
  status: String
});

const Match = mongoose.model("Match", matchSchema);


// جلب كل المباريات

app.get("/matches", async (req, res) => {
  const matches = await Match.find();
  res.json(matches);
});

// إضافة مباراة

app.post("/matches", auth,async (req, res) => {
  const newMatch = new Match(req.body);
  await newMatch.save();
  res.json({ message: "تمت الإضافة", newMatch });
});

// حذف مباراة
app.delete("/matches/:id", auth,async (req, res) => {
  await Match.findByIdAndDelete(req.params.id);
  res.json({ message: "تم الحذف" });
});
//تعديل النتيجة
app.put("/matches/:id", auth,async (req, res) => {
  try {
    const updatedMatch = await Match.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true } // يرجع البيانات بعد التعديل
    );

    res.json({
      message: "تم تعديل المباراة",
      updatedMatch
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// تشغيل السيرفر
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});




