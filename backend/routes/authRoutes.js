import express from 'express';
import { resetPassword, forgotPassword, verifyEmail, signupUser, loginUser } from '../controllers/authController.js';
import jwt from 'jsonwebtoken';
import passport from 'passport';


const router = express.Router();

router.get("/google", 
    passport.authenticate("google", { 
        scope: ["profile", "email"],
        session: false,
    })
);

router.get("/google/callback",
    passport.authenticate("google", { 
        failureRedirect: "/api/auth/google/failure" ,
        session: false
    }),
    (req,res) => {
        // req.user is now available from the Google OAuth process
        const user = req.user;
        // Create a JWT token
        const token = jwt.sign(
            {id :user._id, username : user.username},
            process.env.JWT_SECRET,
            {expiresIn : '1d'}
        );

        // Redirect to frontend with the token as a query parameter
        const redirectUrl = `${process.env.FRONTEND_URL}/oauth-success?token=${token}`;
        return res.redirect(redirectUrl);

    }
    
);

router.get("/google/failure", (req, res) => {
    res.status(401).json({
        message : "Google Authentication Failed"
    });
}); 

router.post("/signup", signupUser);

router.post("/login", loginUser);

router.get("/verify-email", verifyEmail);

router.post("/forgot-password", forgotPassword);

router.post("/reset-password", resetPassword);


export default router;