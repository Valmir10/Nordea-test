import express, { Request, Response, NextFunction } from "express";
import { env } from "./infrastructure/config/env";
import personRoutes from "./api/routes/person.routes";

const app = express();

app.use(express.json());

app.use("/api", personRoutes);

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

// --- Global error handler ---
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error("[ERROR]", err.message);

  if (
    err.message.includes("ECONNREFUSED") ||
    err.message.includes("ENOTFOUND")
  ) {
    res.status(502).json({ error: "SPAR service unavailable" });
    return;
  }

  if (err.message.includes("ENOENT") && err.message.includes("certs")) {
    res
      .status(500)
      .json({ error: "Server misconfigured: certificate files missing" });
    return;
  }

  res.status(500).json({ error: "Internal server error" });
});

app.listen(env.PORT, () => {
  console.log(`Server running on http://localhost:${env.PORT}`);
  console.log(`Lookup: GET /api/person/:personnummer`);
});
