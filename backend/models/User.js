import mongoose from 'mongoose';

const Schema = mongoose.Schema;

const UserSchema = new Schema({
    username: {
        type:String,
        required :true,
        unique : true
    },
    email: {
        type:String,
        required :true,
        unique : true
    },
    password : {
        type:String,
        required : true
    },


    
    isVerified : {
        type : Boolean,
        default : false
    },
    emailVerificationToken : {
        type :String
    },
    emailVerificationExpires : {
        type : Date
    }

},
{timestamps: true}
);

const User = mongoose.model('User', UserSchema);
export default User;