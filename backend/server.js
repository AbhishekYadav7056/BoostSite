import "dotenv/config";

import app from "./app.js"
import http from "http"
import connectDB from "./config/db.js";
import { Server } from "socket.io";
import "./utils/cronJobs.js"; // Initialize automated background jobs

const port=process.env.PORT||5000

const server =http.createServer(app);
connectDB()

const io = new Server(server, {
  cors: {
    origin: ["http://localhost:5173", "http://localhost:5174"],
    credentials: true,
  },
});

app.set('io', io);

io.on("connection", (socket) => {
  console.log("New client connected", socket.id);
  socket.on("disconnect", () => {
    console.log("Client disconnected", socket.id);
  });
});

server.listen(port,()=>{
    console.log(`Server run at port ${port}`)
})