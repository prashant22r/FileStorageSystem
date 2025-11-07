import express from 'express';
import { verifyEmail, signupUser, loginUser } from '../controllers/authController.js';

const router = express.Router();

router.post("/signup", signupUser);

router.post("/login", loginUser);

router.get("/verify-email", verifyEmail);


export default router;