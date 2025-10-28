import "dotenv/config";
import path from "path";
import express from "express";
import http from "http";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import { Server as SocketIOServer } from "socket.io";
import ViteExpress from "vite-express";
import { connectMongo } from "./db/connection";
import { errorHandler } from "./middleware/error";
import routes from "./routes";
import { initScheduler } from "./services/scheduler";
import { seedDatabase } from "./db/seed";

const app = express();
const server = http.createServer(app);
const io = new SocketIOServer(server, {
  cors: { origin: "*", methods: ["GET", "POST"] },
});

// ======================================================
// Socket.IO Events
// ======================================================
io.on("connection", (socket) => {
  socket.on("driver:location", (payload) => {
    socket.broadcast.emit("driver:location", payload);
  });
  socket.on("trip:update", (payload) => {
    io.emit("trip:update", payload);
  });
});

// ======================================================
// Middleware
// ======================================================
const isProd = process.env.NODE_ENV === "production";

app.use(
  helmet({
    contentSecurityPolicy: isProd ? undefined : false,
    crossOriginEmbedderPolicy: false,
  })
);
app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));

const apiLimiter = rateLimit({ windowMs: 60_000, max: 1000 });
app.use("/api", apiLimiter);

app.get("/api/health", (_req, res) => res.json({ ok: true }));

// API routes
app.use("/api", routes);

// Global error handler
app.use(errorHandler);

// ======================================================
// Mongo + Scheduler + Server Boot
// ======================================================
const PORT = Number(process.env.PORT || 3000);

async function start() {
  const connected = await connectMongo();
  if (connected) {
    if (process.env.SEED !== "false") {
      await seedDatabase();
    }
    initScheduler();
  }

  if (isProd) {
    const distPath = path.resolve(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => res.sendFile(path.join(distPath, "index.html")));
  } else {
    // ✅ Mantiene el motor original: Vite + Express integrados
    ViteExpress.config({ mode: "development" });
    ViteExpress.bind(app, server);
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 App móvil + Admin + API corriendo en http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error("❌ Error al iniciar el servidor:", err);
  process.exit(1);
});
