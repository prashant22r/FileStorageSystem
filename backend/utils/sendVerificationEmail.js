import nodemailer from 'nodemailer';

const sendVerificationEmail = async(toEmail, verifyUrl) => {
    try {
        const transporter = nodemailer.createTransport({
            service: "gmail",
            auth : {
                user :process.env.EMAIL_USER,
                pass : process.env.EMAIL_PASS
            }

        });

        const mailOptions = {
            from : `"FileDrive Support" <${process.env.EMAIL_USER}>`,
            to : toEmail,
            subject : "Verify your FileDrive account",
            html:`
                <div style="font-family: Arial, sans-serif;">
                <h2>Welcome to FileDrive 👋</h2>
                <p>Click the button below to verify your email address:</p>
                <a href="${verifyUrl}" style="display:inline-block;padding:10px 15px;background-color:#007bff;color:#fff;text-decoration:none;border-radius:5px;">Verify Email</a>
                <p>This link will expire in 1 hour.</p>
                <p>If you didn’t create this account, please ignore this email.</p>
                </div>`
        };

        await transporter.sendMail(mailOptions);
        console.log("verification email sent to: ", toEmail);

    }
    catch(error) {
        console.error("error sending verification email: ", error);
    }
};

export {sendVerificationEmail} ;