import express from "express";
import dotenv from "dotenv";
import ConnectDB from "./config/db.js"

dotenv.config();
ConnectDB();

const PORT = process.env.PORT;

const app = express();
app.listen(PORT,()=>{
    console.log(`server listening on port ${PORT}`);
});




