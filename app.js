const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const db = require("./db");
const jwt = require("jsonwebtoken");
const userRoutes = require("./routes/users");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

app.use(cors());
app.use(express.json());
app.use(express.static("public"));
app.use("/users", userRoutes);

// ===== SOCKET.IO REAL-TIME CHAT =====
io.on("connection", (socket) => {
  console.log("🟢 User connected:", socket.id);

  // When client joins and sends token for authentication
  socket.on("join", (token) => {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || "dev_secret");
      socket.userId = decoded.userId;
      console.log(`User ${decoded.userId} joined the chat`);
    } catch {
      socket.emit("errorMsg", "Invalid or expired token");
    }
  });

  // Handle new chat messages
  socket.on("chatMessage", (data) => {
    const { token, text } = data;
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || "dev_secret");
      const userId = decoded.userId;

      // Fetch username from DB
      db.query("SELECT username FROM users WHERE id = ?", [userId], (err, results) => {
        if (err || results.length === 0) return;
        const username = results[0].username;

        // Save message in DB
        db.query("INSERT INTO messages (user_id, content) VALUES (?, ?)", [userId, text]);

        // Broadcast message with username
        io.emit("chatMessage", { user: username, text });
      });
    } catch {
      socket.emit("errorMsg", "Invalid token");
    }
  });

  socket.on("disconnect", () => {
    console.log("🔴 User disconnected:", socket.id);
  });
});

// ===== FETCH SAVED MESSAGES =====
app.get("/messages", (req, res) => {
  db.query(
    "SELECT messages.content, users.username, messages.timestamp FROM messages JOIN users ON messages.user_id = users.id ORDER BY messages.timestamp ASC",
    (err, results) => {
      if (err) return res.status(500).json({ error: "Database error" });
      res.json(results);
    }
  );
});

// ...
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`✅ ChatFlow running on http://localhost:${PORT}`));

