import mongoose from "mongoose";

const ConnectDB = async()=> {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("mongodb connected successfully");
    }
    catch (error) {
        console.log("failed to setup mongodb connection");
        console.log(error);
    }
}

export default ConnectDB;
