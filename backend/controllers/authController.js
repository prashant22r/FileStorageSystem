import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import crypto from "crypto";
import {sendVerificationEmail} from "../utils/sendVerificationEmail.js";
import { sendResetPasswordEmail } from '../utils/sendResetPasswordEmail.js';
import { loginSchema, signupSchema } from '../validators/authValidator.js';
import { resetPasswordSchema, forgotPasswordSchema } from '../validators/passwordValidator.js';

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
            return res.status(409).json({message : "User already exists"});
        }

        const salt = await bcrypt.genSalt(10);
        const hashPassword = await bcrypt.hash(password, salt);

        const newUser = await User.create({
            username,
            email,
            password : hashPassword,
            authProvider : "local",
            isVerified : false,
            deleteAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        });
        
        if (!newUser) {
            return res.status(500).json({ message: "User creation failed" });
        }

        const token = crypto.randomBytes(32).toString("hex");
        newUser.emailVerificationToken = token;
        newUser.emailVerificationExpires = Date.now() + 60 * 60 * 1000;
        await newUser.save();

        const verifyUrl =  `${process.env.FRONTEND_URL}/verify-email?token=${token}&id=${newUser._id}`;
        await sendVerificationEmail(newUser.email, verifyUrl);

        return res.status(201).json({
            message: "Signup successful. Please check your email to verify your account."
        });
    }
    catch (error) {
        console.error("signUp error : ",error);
        // zod error
        if (error.issues) {
            return res.status(400).json({
                message : "Invalid input", 
                errors : error.issues
            });
        } 

        return res.status(500).json({
            message : "Internal server error",
             error : error.message
    
        });
    }
};

const loginUser = async(req,res)=>{
    try {
        // validation for zod
        const parsedData = loginSchema.parse(req.body);
        const {identifier, password} = parsedData;


        // checking wheather identifier is email or username
        const query = identifier.includes("@") 
            ? {email : identifier}
            : {username : identifier};
        
        const user = await User.findOne(query);

        if (!user) {
            return res.status(401).json({
                message : "Invalid Credentials"
            });
        }

        if (!user.password && user.authProvider === "google") {
            return res.status(400).json({
                message: "This account is linked with Google. Please login using Google OAuth."
            });
        }

        

        
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({
                message : "Invalid Credentials"
            });
        };

        if (!user.isVerified) {
            return res.status(403).json({ message: "Please verify your email before logging in." });
        }

        const token = jwt.sign(
            {id :user._id, username : user.username},
            process.env.JWT_SECRET,
            {expiresIn : '1d'}
        );

        return res.status(200).json({
            message : "Login successful",
            token,
            user : {
                id :user._id,
                username :user.username,
                email : user.email,
                displayName : user.displayName,
                photo : user.photo
            }
        });
    }
    catch (error) {
        console.error("Login Error : ", error);
        // zod error
        if (error.issues) {
            const zodError = error.issues;
            return res.status(400).json({
                message : "Invalid input",
                errors : zodError
            })
        };

        return res.status(500).json({
            message : "server error .Please try again",
            errors : error.message
        });
    }
};

const verifyEmail = async(req, res) => {
    try {
        const {token, id} = req.query;

        if (!token || !id) {
            return res.status(400).json({
                message : "Invalid verification link"
            });
        }

        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({
                message : "User not found"
            });
        }

        if (user.emailVerificationToken !== token || user.emailVerificationExpires < Date.now()) {
            return res.status(400).json({
                message : "Verification link is invalid or expired"
            });
        }

        user.isVerified = true;
        user.emailVerificationToken = undefined;
        user.emailVerificationExpires = undefined;
        user.deleteAt = undefined;
        // why - to prevent accidental deletion of verified users

        await user.save();

        return res.status(200).json({
            message : "Email verified successfully! Log in"
        });
    }
    catch(error){
        console.error("Email Verification Error:", error);
        return res.status(500).json({
            message: "Server error during email verification",
            error: error.message,
        });
    }
}

const forgotPassword = async (req, res)=>{
    try {
        const parsed = forgotPasswordSchema.parse(req.body);
        const {email} = parsed;

        const user = await User.findOne({email});
        if(!user) {
            return res.status(404).json({
                message : " No account found with this email."
            });
        }

        if (user.authProvider === "google" && !user.password) {
            return res.status(400).json({
                message : "This account is linked with Google. Please use Google OAuth to log in."
            });
        }

        // generateToken
        const resetToken = crypto.randomBytes(32).toString("hex");
        user.resetPasswordToken = resetToken;
        user.resetPasswordExpires = Date.now() + 60 * 60 * 1000;
        await user.save();

        const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}&id=${user._id}`;
        await sendResetPasswordEmail(user.email, resetUrl);

        return res.status(200).json({
            message : "Password reset email sent successfully"
        });
    }
    catch (error) {
        console.error("Forgot Password error : ", error);
        if (error.issues) {
            const zodError = error.issues;
            return res.status(400).json({
                message : "Invalid input",
                errors : zodError
            })
        };
        return res.status(500).json({
            message : "Internal server error"
        });
    }
};

const resetPassword = async(req, res)=>{
    try {
        const parsed = resetPasswordSchema.parse(req.body);
        const {token, id, newPassword} = parsed;

        const user = await User.findById(id);
        if (!user ||
            user.resetPasswordToken !== token ||
            user.resetPasswordExpires < Date.now()
        ) {
            return res.status(400).json({
                message : "Invalid or expired reset link"
            });
        }

        if (user.authProvider === "google" && !user.password) {
            return res.status(400).json({
                message: "Password reset is not available for Google accounts."
            });
        }


        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        user.password = hashedPassword;
        user.resetPasswordExpires = undefined;
        user.resetPasswordToken = undefined;

        await user.save();

        return res.status(200).json({
            message : "Password reset successful . You can now log in"
        });

    }
    catch(error) {
        console.error("Reset Password Error: ", error);
        if (error.issues) {
            const zodError = error.issues;
            return res.status(400).json({
                message : "Invalid input",
                errors : zodError
            })
        };
        return res.status(500).json({
            message : "Internal Server error"
        });
    }
};

export {resetPassword,forgotPassword, verifyEmail,signupUser, loginUser };