const express = require("express");
const http = require("http");
const path = require("path");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

let robotSocket = null;
const S = { online: false, busy: false, table: null, phase: "free", message: "Robot is free" };
const push = () => io.emit("state", S);

function requestDelivery(t) {
  const table = Number(t);
  if (!S.online) return { ok: false, error: "Robot is offline" };
  if (S.busy) return { ok: false, error: "Robot is in delivery" };
  if (![1, 2, 3, 4].includes(table)) return { ok: false, error: "Invalid table" };
  S.busy = true;
  S.table = table;
  S.phase = "delivering";
  S.message = `Robot is going to Table ${table}`;
  robotSocket.emit("go", { table });
  push();
  return { ok: true };
}

io.on("connection", (sock) => {
  sock.emit("state", S);

  // from web page
  sock.on("deliver", (d, cb) => {
    const r = requestDelivery(d && d.table);
    if (typeof cb === "function") cb(r);
  });

  // from ESP32
  sock.on("robot:hello", () => {
    robotSocket = sock;
    Object.assign(S, { online: true, busy: false, table: null, phase: "free", message: "Robot is free" });
    push();
  });

  sock.on("robot:status", (d) => {
    if (sock !== robotSocket || !d) return;
    if (d.state === "free") {
      Object.assign(S, { busy: false, table: null, phase: "free", message: d.msg || "Robot is free" });
    } else {
      S.busy = true;
      S.phase = d.state;
      if (d.table) S.table = d.table;
      S.message = d.msg || d.state;
    }
    push();
  });

  sock.on("disconnect", () => {
    if (sock === robotSocket) {
      robotSocket = null;
      Object.assign(S, { online: false, busy: false, table: null, phase: "free", message: "Robot offline" });
      push();
    }
  });
});

// Simple REST API
app.get("/api/status", (req, res) => res.json(S));
app.post("/api/deliver", (req, res) => res.json(requestDelivery(req.body.table)));

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log("Server is running");
  console.log("Open this link: http://localhost:" + PORT);
});
