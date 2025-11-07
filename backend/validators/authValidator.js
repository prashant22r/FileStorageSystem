import zod from 'zod';

const strongPasswordRegex =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/;

const signupSchema = zod.object({
    username : zod
        .string()
        .min(3, "Name must be atleast 3 characters long")
        .max(30, "Name cannot exceed 30 characters")
        .regex(/^[a-zA-Z0-9_]+$/,"Username can only contain letters, numbers, and underscores" ),
    
    email :zod
        .string()
        .email("Invalid email format")
        .max(50,"Email cannot exit 50 characters"),
        
    password : zod
        .string()
        .min(8, "Password must contain atleast 8 charcters long")
        .max(64, "Password cannot exceed 64 characters")
        .regex(strongPasswordRegex, "Password must include uppercase, lowercase, number and special character")
});

const loginSchema = zod.object({
    identifier : zod
        .string()
        .min(3, "Username or email must be atleast 3 characters long")
        .max(50, "Username or email cannot exceed 50 characters")
        .refine((val)=>
            val.includes('@') || /^[a-zA-Z0-9_]+$/.test(val),
            "Input must be a valid username or email"
        ),
    password : zod
        .string()
        .min(8, "Password must contain atleast 8 charcters long")
        .max(64, "Password cannot exceed 64 characters")
        .regex(strongPasswordRegex, "Password must include uppercase, lowercase, number and special character")

    
});

export { signupSchema, loginSchema };