import express from "express";
import authRoutes from "./routers/authRouter.js";
import businessRoutes from "./routers/businessRoutes.js";
import adminRoutes from "./routers/adminRouter.js";
import cors from "cors"
import cookieParser from "cookie-parser"

const app = express();

app.use(
  cors({
    origin: "http://localhost:5173", // frontend URL
    credentials: true,
  })
);

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(cookieParser());


app.use("/api/users", authRoutes);
app.use("/api/business", businessRoutes);
app.use("/api/admin", adminRoutes);

export default app;