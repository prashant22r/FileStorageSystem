import {z} from "zod";

const strongPasswordRegex =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/;


const forgotPasswordSchema = z.object({
    email : z
    .string()
    .email({ message: "Invalid email format" })
    .max(50, { message: "Email cannot exceed 50 characters" }),
});

const resetPasswordSchema = z.object({
    token : z
        .string()
        .min(10, {message :"Invalid reset token"}),

    id : z
        .string()
        .min(10, {message : "Invalid user ID"}),

    newPassword :  z
        .string()
        .min(8, {message : "Password must be atleast 8 characters long"})
        .max(64, {message :"Password cannot exceed 64 characters"})
        .regex(strongPasswordRegex,
            {message : "Password must include uppercase, lowercase, numer and special characters"}
        )

});

export {resetPasswordSchema, forgotPasswordSchema};