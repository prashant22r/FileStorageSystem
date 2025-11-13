console.log("Loaded GOOGLE_CLIENT_ID =", process.env.GOOGLE_CLIENT_ID);
console.log("Loaded GOOGLE_CLIENT_SECRET =", process.env.GOOGLE_CLIENT_SECRET);
console.log("Loaded GOOGLE_CALLBACK_URL =", process.env.GOOGLE_CALLBACK_URL);

import passport from "passport";
import {Strategy as GoogleStrategy} from "passport-google-oauth20";
import Users from "../models/User.js";

const configurePassport = () => {
    passport.use(
        new GoogleStrategy(
            {
                clientID : process.env.GOOGLE_CLIENT_ID,
                clientSecret : process.env.GOOGLE_CLIENT_SECRET,
                callbackURL : process.env.GOOGLE_CALLBACK_URL,
            },
            /*
            POST https://oauth2.googleapis.com/token
            -     code=ABC123
            -     client_id=...
            -     client_secret=...
            -     redirect_uri=...
            -     grant_type=authorization_code
            */

            // google response
            /*
            {
                "access_token": "ya29.A0AR...",
                "refresh_token": "1//0gunRZ...",
                "token_type": "Bearer",
                "expires_in": 3600,
                "scope": "profile email"
            }

            */ 
            // verify callback function
            async(accessToken, refreshToken, profile, done) => {
                try {
                    const email = profile.emails[0].value;
                    const googleId = profile.id;
                    const displayName = profile.displayName;
                    const photo = profile.photos?.[0]?.value;

                    let user = await Users.findOne({googleId});

                    if (!user && email) {
                        user = await Users.findOne({email});
                        if (user) {
                            user.googleId = googleId;
                            user.authProvider = "google";
                            user.isVerified = true;
                            user.displayName = displayName;
                            user.photo = photo;
                            user.password = null; // clear password for google auth users
                            await user.save();
                        }
                    }

                    if (!user) {
                        const usernameBase = email.split("@")[0];
                        let username = usernameBase;
                        let count = 0;
                        while (await Users.findOne({username})) {
                            count += 1;
                            username = `${usernameBase}${count}`;
                        }

                        user = await Users.create({
                            username,
                            email,
                            password: null,
                            googleId,                                authProvider : "google",
                            isVerified : true,
                            displayName,
                            photo
                        });
                    }
                    return done(null, user); // new user created

                }
                catch (error) {
                    return done(error, null);
                }
            }
        )
    );

    passport.serializeUser((user, done) => {
        done(null, user.id);
    });
    passport.deserializeUser(async (id, done) => {
        const user = await Users.findById(id);
        done(null, user);
    });

    return passport;
}
export default configurePassport;


/*
Structure of google profile object
{
  id: '117654987654321098765',
  displayName: 'Prashant Maini',
  name: { familyName: 'Maini', givenName: 'Prashant' },
  emails: [
    { value: 'mainiprashant3@gmail.com', verified: true }
  ],
  photos: [
    { value: 'https://lh3.googleusercontent.com/a/XYZ123456=s96-c' }
  ],
  provider: 'google',
  _raw: '{ ...raw JSON from Google... }',
  _json: {
    sub: '117654987654321098765',
    name: 'Prashant Maini',
    given_name: 'Prashant',
    family_name: 'Maini',
    picture: 'https://lh3.googleusercontent.com/a/XYZ123456=s96-c',
    email: 'mainiprashant3@gmail.com',
    email_verified: true,
    locale: 'en'
  }
}

*/