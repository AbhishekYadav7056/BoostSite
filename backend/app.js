import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import morgan from "morgan";

import authRoutes from "./routers/authRouter.js";
import businessRoutes from "./routers/businessRoutes.js";
import adminRoutes from "./routers/adminRouter.js";
import paymentRoutes from "./routers/paymentRouter.js";
import orderRoutes from "./routers/orderRoutes.js";

const app = express();

const allowedOrigins = ["http://localhost:5173", "http://localhost:5174"];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (
        origin.startsWith("http://localhost") ||
        origin.endsWith("vercel.app") ||
        origin.endsWith("netlify.app")
      ) {
        return callback(null, true);
      }
      callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);

app.use(morgan("dev"));
app.use(cookieParser());

app.use(express.json({ limit: "100mb" }));
app.use(express.urlencoded({ extended: true, limit: "100mb" }));

app.get("/", (req, res) => {
  res.send("Backend is running");
});

app.use("/api/auth", authRoutes);
app.use("/api/users", authRoutes); // Compatibility for frontend onboarding Setup.jsx
app.use("/api/business", businessRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/orders", orderRoutes);

export default app;