const express = require("express");
const fs = require("fs");
const path = require("path");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 8080;

const DATA_DIR = path.join(__dirname, "data");
const USERS_FILE = path.join(DATA_DIR, "users.json");
const EXPENSES_FILE = path.join(DATA_DIR, "expenses.json");

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

function ensureFiles() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR);
  }

  if (!fs.existsSync(USERS_FILE)) {
    fs.writeFileSync(
      USERS_FILE,
      JSON.stringify([{ id: 1, username: "piyush", password: "1304" }], null, 2)
    );
  }

  if (!fs.existsSync(EXPENSES_FILE)) {
    fs.writeFileSync(EXPENSES_FILE, JSON.stringify([], null, 2));
  }
}

function readJson(filePath) {
  ensureFiles();
  const content = fs.readFileSync(filePath, "utf8");
  return JSON.parse(content || "[]");
}

function writeJson(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

app.post("/api/signup", (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: "Username and password required" });
  }

  const users = readJson(USERS_FILE);

  if (users.find((u) => u.username === username)) {
    return res.status(400).json({ error: "Username already exists" });
  }

  const nextId = users.length ? Math.max(...users.map((u) => u.id)) + 1 : 1;

  users.push({
    id: nextId,
    username,
    password
  });

  writeJson(USERS_FILE, users);

  res.status(201).json({ status: "success" });
});

app.post("/api/login", (req, res) => {
  const { username, password } = req.body;

  const users = readJson(USERS_FILE);

  const user = users.find(
    (u) => u.username === username && u.password === password
  );

  if (!user) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  res.json({ userId: user.id });
});

app.get("/api/expenses", (req, res) => {
  const userId = Number(req.header("X-User-Id"));

  if (!userId) {
    return res.status(401).json({ error: "Missing or invalid X-User-Id header" });
  }

  const expenses = readJson(EXPENSES_FILE);
  res.json(expenses.filter((e) => e.userId === userId));
});

app.post("/api/expenses", (req, res) => {
  const userId = Number(req.header("X-User-Id"));

  if (!userId) {
    return res.status(401).json({ error: "Missing or invalid X-User-Id header" });
  }

  const expenses = readJson(EXPENSES_FILE);
  const nextId = expenses.length ? Math.max(...expenses.map((e) => e.id)) + 1 : 1;

  const newExpense = {
    id: nextId,
    userId,
    title: req.body.title || "Untitled",
    amount: Number(req.body.amount) || 0,
    category: req.body.category || "Other",
    date: req.body.date || "",
    type: req.body.type || "expense"
  };

  expenses.push(newExpense);
  writeJson(EXPENSES_FILE, expenses);

  res.status(201).json({ status: "success" });
});

app.put("/api/expenses", (req, res) => {
  const userId = Number(req.header("X-User-Id"));
  const id = Number(req.body.id);

  if (!userId || !id) {
    return res.status(400).json({ error: "Invalid data" });
  }

  const expenses = readJson(EXPENSES_FILE);
  const index = expenses.findIndex((e) => e.id === id && e.userId === userId);

  if (index === -1) {
    return res.status(404).json({ error: "not found or unauthorized" });
  }

  expenses[index] = {
    ...expenses[index],
    title: req.body.title || expenses[index].title,
    amount: Number(req.body.amount),
    category: req.body.category || expenses[index].category,
    date: req.body.date || expenses[index].date,
    type: req.body.type || expenses[index].type
  };

  writeJson(EXPENSES_FILE, expenses);

  res.json({ status: "updated" });
});

app.delete("/api/expenses", (req, res) => {
  const userId = Number(req.header("X-User-Id"));
  const id = Number(req.query.id);

  if (!userId || !id) {
    return res.status(400).json({ error: "Invalid ID" });
  }

  const expenses = readJson(EXPENSES_FILE);
  const filtered = expenses.filter((e) => !(e.id === id && e.userId === userId));

  if (filtered.length === expenses.length) {
    return res.status(404).json({ error: "not found or unauthorized" });
  }

  writeJson(EXPENSES_FILE, filtered);

  res.json({ status: "deleted" });
});

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "login.html"));
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});