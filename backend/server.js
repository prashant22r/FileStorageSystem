import express from "express";
import dotenv from "dotenv";
import ConnectDB from "./config/db.js"
import authRoutes from "./routes/authRoutes.js";
import cors from "cors";

dotenv.config();
ConnectDB();

const PORT = process.env.PORT || 5000;

const app = express();

/*
middlewares
1. cors cross origin allows frontend to cnnect
2. express.json() parsing incoming json
3. routes
*/
app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);

app.get("/", (req,res)=>{
    res.send("FileDrive Backend is running....");
});


app.listen(PORT,"127.0.0.1", ()=>{
    console.log(`server listening on port ${PORT}`);
});




