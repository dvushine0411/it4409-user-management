require("dotenv").config({quiet: true});
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3001;


app.use(cors());
app.use(express.json());


mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => console.error("MongoDB Error:", err));

const normalizeNFC = (val) => (typeof val === "string" ? val.normalize("NFC") : val);

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Tên không được để trống"],
    minlength: [2, "Tên phải có ít nhất 2 ký tự"],
    trim: true,
    set: normalizeNFC, 
  },
  age: {
    type: Number,
    required: [true, "Tuổi không được để trống"],
    min: [0, "Tuổi phải >= 0"],
    validate: {
      validator: Number.isInteger, 
      message: "Tuổi phải là số nguyên",
    },
  },
  email: {
    type: String,
    required: [true, "Email không được để trống"],
    match: [/^\S+@\S+\.\S+$/, "Email không hợp lệ"],
    unique: true, 
    trim: true,
    lowercase: true,
  },
  address: {
    type: String,
    trim: true,
    set: normalizeNFC,
  },
});

const User = mongoose.model("User", UserSchema);

// Hàm chuyển từ khóa tiếng Việt thành Regex linh hoạt (hỗ trợ cả kiểu bỏ dấu cũ/mới & không dấu)
function createVietnameseRegex(keyword) {
  const nfc = keyword.trim().normalize("NFC");

  const TONE_PAIRS = [
    ["òa", "oà"], ["óa", "oá"], ["ỏa", "oả"], ["õa", "oã"], ["ọa", "oạ"],
    ["òe", "oè"], ["óe", "oé"], ["ỏe", "oẻ"], ["õe", "oẽ"], ["ọe", "oẹ"],
    ["ùy", "uỳ"], ["úy", "uý"], ["ủy", "uỷ"], ["ũy", "uỹ"], ["ụy", "uỵ"],
  ];

  // Tạo bảng ánh xạ cho 15 cặp vần đổi vị trí dấu (hỗ trợ cả chữ hoa/thường & NFC/NFD)
  const pairMap = new Map();
  for (const [oldForm, newForm] of TONE_PAIRS) {
    const variants = new Set();
    for (const form of [oldForm, newForm]) {
      const lower = form.toLowerCase();
      const upper = form.toUpperCase();
      const title = form[0].toUpperCase() + form[1].toLowerCase();
      const camel = form[0].toLowerCase() + form[1].toUpperCase();
      for (const v of [lower, upper, title, camel]) {
        variants.add(v.normalize("NFC"));
        variants.add(v.normalize("NFD"));
      }
    }
    const groupPattern = `(?:${[...variants].join("|")})`;
    for (const v of variants) {
      if (v.normalize("NFC").length === 2) {
        pairMap.set(v.normalize("NFC"), groupPattern);
      }
    }
  }

  const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  let result = "";
  let i = 0;

  while (i < nfc.length) {
    const twoChars = nfc.slice(i, i + 2);
    if (pairMap.has(twoChars)) {
      result += pairMap.get(twoChars);
      i += 2;
      continue;
    }

    const ch = nfc[i];
    const lower = ch.toLowerCase();
    const upper = ch.toUpperCase();
    if (lower !== upper) {
      const charVariants = new Set([
        lower.normalize("NFC"),
        upper.normalize("NFC"),
        lower.normalize("NFD"),
        upper.normalize("NFD"),
      ]);
      result += `(?:${[...charVariants].map(escapeRegex).join("|")})`;
    } else {
      result += escapeRegex(ch);
    }
    i += 1;
  }

  return result;
}


app.get("/api/users", async (req, res) => {
  try {
    let page = parseInt(req.query.page, 10);
    if (isNaN(page) || page < 1) page = 1;

    let limit = parseInt(req.query.limit, 10);
    if (isNaN(limit) || limit < 1) limit = 5;
    if (limit > 100) limit = 100;

    const search = (req.query.search || "").trim();
    const searchPattern = search ? createVietnameseRegex(search) : "";

    const filter = search
      ? {
          $or: [
            { name: { $regex: searchPattern, $options: "i" } },
            { email: { $regex: searchPattern, $options: "i" } },
            { address: { $regex: searchPattern, $options: "i" } },
          ],
        }
      : {};

    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      User.find(filter).skip(skip).limit(limit),
      User.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(total / limit);

    res.status(200).json({
      page,
      limit,
      total,
      totalPages,
      data: users,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


app.post("/api/users", async (req, res) => {
  try {
    const { name, age, email, address } = req.body;

    const newUser = await User.create({
      name,
      age,
      email,
      address,
    });

    res.status(201).json({
      message: "Tạo người dùng thành công",
      data: newUser,
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ error: "Email đã tồn tại" });
    }
    res.status(400).json({ error: err.message });
  }
});

app.put("/api/users/:id", async (req, res) => {
  try {
    const { id } = req.params;


    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "ID người dùng không hợp lệ" });
    }

    const { name, age, email, address } = req.body;
    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (age !== undefined) updateData.age = age;
    if (email !== undefined) updateData.email = email;
    if (address !== undefined) updateData.address = address;

    const updatedUser = await User.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!updatedUser) {
      return res.status(404).json({ error: "Không tìm thấy người dùng" });
    }

    res.status(200).json({
      message: "Cập nhật người dùng thành công",
      data: updatedUser,
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ error: "Email đã tồn tại" });
    }
    res.status(400).json({ error: err.message });
  }
});

app.delete("/api/users/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "ID người dùng không hợp lệ" });
    }

    const deletedUser = await User.findByIdAndDelete(id);

    if (!deletedUser) {
      return res.status(404).json({ error: "Không tìm thấy người dùng" });
    }

    res.status(200).json({ message: "Xóa người dùng thành công" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});