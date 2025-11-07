import nodemailer from 'nodemailer';

const sendResetPasswordEmail = async(toEmail, resetUrl)=>{
    try {
        const transporter = nodemailer.createTransport({
            service : "gmail",
            auth : {
                user : process.env.EMAIL_USER,
                pass : process.env.EMAIL_PASS
            }
        });

        const mailOptions = {
            from: `"FileDrive" <${process.env.EMAIL_USER}>`,
            to : toEmail,
            subject: "Reset your FileDrive password",
            html: `
                <h2>Reset Your Password</h2>
                <p>You requested to reset your password. Click the link below to create a new password:</p>
                <a href="${resetUrl}" style="display:inline-block;padding:10px 15px;background-color:#007bff;color:#fff;text-decoration:none;border-radius:5px;">Rset Password</a>
                <p>This link will expire in 1 hour.</p>
            `,
        };

        await transporter.sendMail(mailOptions);
        console.log("Reset email sent to  mail : ", toEmail);

    }
    catch(error) {
        console.error("error sending reset email : ",error)
    }
}
export {sendResetPasswordEmail};