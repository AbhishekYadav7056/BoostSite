import "dotenv/config";

import app from "./app.js"
import http from "http"
import connectDB from "./config/db.js";


const port=process.env.PORT||5000

const server =http.createServer(app);
connectDB()

server.listen(port,()=>{
    console.log(`Server run at port ${port}`)
})