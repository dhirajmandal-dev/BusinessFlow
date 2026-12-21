import express from 'express'
import apiRouter from "./routes/index.js"
import { error } from './shared/middleware/error.middleware.js';

const app = express()

app.use(express.json());

app.use("/api",apiRouter)

app.get("/",(req,res)=>{
    res.send("Welcome to BusinessFlow API!")
})

app.get("/health", (req, res) => {
  res.json({
    status: "OK",
    message: "BusinessFlow API is healthy",
  });
});

app.use(error)

export default app