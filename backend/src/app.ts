import express from 'express'
import apiRouter from "./routes/index"

const app = express()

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

export default app