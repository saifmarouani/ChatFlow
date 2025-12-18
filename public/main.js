// REGISTER
const registerForm = document.getElementById("registerForm");
if (registerForm) {
  const msg = document.getElementById("msg");
  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const username = document.getElementById("username").value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    const res = await fetch("/users/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, email, password }),
    });

    const data = await res.json();
    if (res.ok) {
      msg.textContent = "✅ Registered successfully! Redirecting...";
      msg.style.color = "lightgreen";
      setTimeout(() => (window.location.href = "login.html"), 1500);
    } else {
      msg.textContent = data.error || "Registration failed.";
      msg.style.color = "red";
    }
  });
}

// LOGIN
const loginForm = document.getElementById("loginForm");
if (loginForm) {
  const msg = document.getElementById("msg");
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    const res = await fetch("/users/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();
    if (res.ok) {
      localStorage.setItem("token", data.token);
      msg.textContent = "✅ Login successful! Redirecting...";
      msg.style.color = "lightgreen";
      setTimeout(() => (window.location.href = "chat.html"), 1500);
    } else {
      msg.textContent = data.message || "Login failed.";
      msg.style.color = "red";
    }
  });
}

// CHAT
if (window.location.pathname.endsWith("chat.html")) {
  const token = localStorage.getItem("token");
  if (!token) window.location.href = "login.html";

  const socket = io();
  const msgInput = document.getElementById("msgInput");
  const sendBtn = document.getElementById("sendBtn");
  const messages = document.getElementById("messages");

  // Load previous messages from DB when chat opens
async function loadMessages() {
  const res = await fetch("/messages");
  const data = await res.json();
  data.forEach((msg) => {
    const li = document.createElement("li");
    const time = new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    li.textContent = `${msg.username} (${time}): ${msg.content}`;
    messages.appendChild(li);
  });
  messages.scrollTop = messages.scrollHeight;
}

loadMessages();

  socket.emit("join", token);

  sendBtn.addEventListener("click", () => {
    const msg = msgInput.value.trim();
    if (msg) {
      socket.emit("chatMessage", { token, text: msg });
      msgInput.value = "";
    }
  });

  socket.on("chatMessage", (msgObj) => {
    const li = document.createElement("li");
    li.textContent = `${msgObj.user}: ${msgObj.text}`;
    messages.appendChild(li);
    messages.scrollTop = messages.scrollHeight;
  });

  document.getElementById("logoutBtn").addEventListener("click", () => {
    localStorage.removeItem("token");
    window.location.href = "login.html";
  });
}
