import express from 'express';
import { resetPassword, forgotPassword, verifyEmail, signupUser, loginUser } from '../controllers/authController.js';

const router = express.Router();

router.post("/signup", signupUser);

router.post("/login", loginUser);

router.get("/verify-email", verifyEmail);

router.post("/forgot-password", forgotPassword);

router.post("/reset-password", resetPassword);


export default router;