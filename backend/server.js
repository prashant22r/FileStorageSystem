import express from "express";
import "dotenv/config";   
import ConnectDB from "./config/db.js"
import authRoutes from "./routes/authRoutes.js";
import cors from "cors";


ConnectDB();

import configurePassport from "./config/passport.js";
import passport from "passport";

configurePassport();

const PORT = process.env.PORT || 5000;

const app = express();

/*
middlewares
1. cors cross origin allows frontend to cnnect
2. express.json() parsing incoming json
3. routes
*/
app.use(cors({
    origin : process.env.FRONTEND_URL,
    credentials : true,
}));

app.use(passport.initialize());
app.use(express.json());
app.use("/api/auth", authRoutes);

app.get("/", (req,res)=>{
    res.send("FileDrive Backend is running....");
});


app.listen(PORT,"127.0.0.1", ()=>{
    console.log(`server listening on port ${PORT}`);
});




