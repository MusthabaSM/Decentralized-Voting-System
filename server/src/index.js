import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";

import { connectDB } from "./config/db.js";
import { runSeed } from "./seed.js";

import authRoutes from "./routes/auth.routes.js";
import electionRoutes from "./routes/election.routes.js";
import candidateRoutes from "./routes/candidate.routes.js";
import voteRoutes from "./routes/vote.routes.js";
import blockchainRoutes from "./routes/blockchain.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import { notFound, onError } from "./middleware/error.js";

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_ORIGIN || "*" }));
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));

// Lightly throttle login routes to slow credential stuffing
app.use("/api/auth", rateLimit({ windowMs: 60_000, max: 30 }));

app.get("/api/health", (_req, res) =>
  res.json({ ok: true, service: "secure-votechain", time: new Date() })
);

app.use("/api/auth", authRoutes);
app.use("/api/elections", electionRoutes);
app.use("/api/candidates", candidateRoutes);
app.use("/api/votes", voteRoutes);
app.use("/api/blockchain", blockchainRoutes);
app.use("/api/admin", adminRoutes);

app.use(notFound);
app.use(onError);

const PORT = process.env.PORT || 5000;

(async () => {
  try {
    await connectDB(process.env.MONGO_URI);
    await runSeed();
    app.listen(PORT, () =>
      console.log(`[server] Secure VoteChain API running on :${PORT}`)
    );
  } catch (err) {
    console.error("[server] Fatal startup error:", err);
    process.exit(1);
  }
})();
