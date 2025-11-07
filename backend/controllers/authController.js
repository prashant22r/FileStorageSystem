import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User';
import { loginSchema, signupSchema } from '../validators/authValidator';

// route handler middleware
const signupUser = async(req, res)=>{
    try {
        // validating input by zod
        const parsedData = signupSchema.parse(req.body);
        /*
        req.body = {
                    username,
                    email,
                    password
                }
        */

        const {username, email, password} = parsedData;
        // destruction of parsed data

        // check in database for existance
        const existingUser = await User.findOne({$or : [{username}, {email}] });
        if (existingUser) {
            // Bad request
            return res.send(400).json({message : "User already exists"});
        }

        const salt = await bcrypt.genSalt(10);
        const hashPassword = await bcrypt.hash(password, salt);

        const newUser = await User.create({
            username,
            email,
            password : hashPassword
        });

        const token = jwt.sign(
            {id : newUser._id, username : newUser.username},
            process.env.JWT_Secret,
            {expiresIn : '1d'}
        );
    }
    catch (error) {

    }
}