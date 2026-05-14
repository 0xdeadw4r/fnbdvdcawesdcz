const passport = require('passport');
const DiscordStrategy = require('passport-discord').Strategy;
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const User = require('../models/User');

passport.serializeUser((user, done) => {
    done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
    try {
        const user = await User.findById(id);
        done(null, user);
    } catch (err) {
        done(err, null);
    }
});

// Configure Google strategy
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
    const googleCallback = process.env.GOOGLE_CALLBACK_URL || `${siteUrl}/auth/google/callback`;

    passport.use(new GoogleStrategy({
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: googleCallback,
        scope: ['profile', 'email'],
        passReqToCallback: true
    },
        async (req, accessToken, refreshToken, profile, done) => {
            try {
                console.log(`🔐 Google OAuth: ${profile.displayName} (${profile.id})`);

                let user = await User.findOne({ googleId: profile.id });

                if (user) {
                    user.googleEmail = profile.emails[0].value;
                    user.googleAvatar = profile.photos[0]?.value;
                    user.googleVerified = true;
                    user.isGuest = false; // Force upgrade to customer
                    user.lastLoginAt = new Date();
                    await user.save();
                    return done(null, user);
                }

                // Check if user exists by email
                const email = profile.emails[0].value;
                let existingUser = await User.findOne({ email: email.toLowerCase() });

                if (existingUser) {
                    existingUser.googleId = profile.id;
                    existingUser.googleAvatar = profile.photos[0]?.value;
                    existingUser.googleVerified = true;
                    existingUser.isGuest = false; // Force upgrade to customer
                    existingUser.lastLoginAt = new Date();
                    await existingUser.save();
                    return done(null, existingUser);
                }

                // Create new user
                const baseUsername = profile.displayName.replace(/\s+/g, '').toLowerCase();
                let uniqueUsername = baseUsername;
                let counter = 1;
                while (await User.findOne({ username: uniqueUsername })) {
                    uniqueUsername = `${baseUsername}${counter}`;
                    counter++;
                }

                // Handle Referral Logic
                let referredBy = null;
                if (req.query.state) {
                    try {
                        const state = JSON.parse(req.query.state);
                        if (state.referralCode) {
                            const referrer = await User.findOne({ referralCode: state.referralCode.trim().toUpperCase() });
                            if (referrer) {
                                referredBy = referrer._id;
                            }
                        }
                    } catch (e) {
                        console.error('Error parsing OAuth state:', e);
                    }
                }

                user = await User.create({
                    username: uniqueUsername,
                    password: Math.random().toString(36).slice(-12),
                    email: email,
                    googleId: profile.id,
                    googleEmail: email,
                    googleAvatar: profile.photos[0]?.value,
                    googleVerified: true,
                    isGuest: false,
                    credits: 0,
                    whitelisted: true,
                    lastLoginAt: new Date(),
                    referralCode: Math.random().toString(36).substring(2, 8).toUpperCase(),
                    referredBy: referredBy
                });

                if (referredBy) {
                    const ReferralLog = require('../models/ReferralLog');
                    await ReferralLog.create({
                        referrerId: referredBy,
                        refereeId: user._id,
                        type: 'signup',
                        amount: 0,
                        description: 'User registered via Google with referral code'
                    });
                }

                return done(null, user);
            } catch (err) {
                console.error('❌ Google OAuth error:', err);
                return done(err, null);
            }
        }));
} else {
    console.warn('⚠️ Google OAuth credentials not found.');
}

// Configure Discord strategy
if (process.env.DISCORD_CLIENT_ID && process.env.DISCORD_CLIENT_SECRET) {
    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
    const discordCallback = process.env.DISCORD_CALLBACK_URL || `${siteUrl}/auth/discord/callback`;

    passport.use(new DiscordStrategy({
        clientID: process.env.DISCORD_CLIENT_ID,
        clientSecret: process.env.DISCORD_CLIENT_SECRET,
        callbackURL: discordCallback,
        scope: ['identify', 'email', 'guilds', 'guilds.join']
    },
        async (accessToken, refreshToken, profile, done) => {
            try {
                console.log(`🔐 Discord OAuth: ${profile.username} (${profile.id})`);
                const expiresAt = new Date(Date.now() + (7 * 24 * 60 * 60 * 1000));

                let user = await User.findOne({ discordId: profile.id });

                if (user) {
                    user.discordUsername = profile.username;
                    user.discordVerified = true;
                    user.discordAvatar = profile.avatar;
                    user.discordEmail = profile.email;
                    user.discordAccessToken = accessToken;
                    user.discordRefreshToken = refreshToken;
                    user.discordTokenExpiresAt = expiresAt;
                    user.lastLoginAt = new Date();
                    await user.save();
                    return done(null, user);
                }

                const existingUsername = await User.findOne({
                    username: profile.username.toLowerCase()
                });

                if (existingUsername) {
                    existingUsername.discordId = profile.id;
                    existingUsername.discordUsername = profile.username;
                    existingUsername.discordVerified = true;
                    existingUsername.discordAvatar = profile.avatar;
                    existingUsername.discordEmail = profile.email;
                    existingUsername.discordAccessToken = accessToken;
                    existingUsername.discordRefreshToken = refreshToken;
                    existingUsername.discordTokenExpiresAt = expiresAt;
                    existingUsername.lastLoginAt = new Date();
                    await existingUsername.save();
                    return done(null, existingUsername);
                }

                user = await User.create({
                    username: profile.username.toLowerCase(),
                    password: Math.random().toString(36).slice(-12),
                    email: profile.email,
                    discordId: profile.id,
                    discordUsername: profile.username,
                    discordVerified: true,
                    discordAvatar: profile.avatar,
                    discordEmail: profile.email,
                    discordAccessToken: accessToken,
                    discordRefreshToken: refreshToken,
                    discordTokenExpiresAt: expiresAt,
                    isGuest: true,
                    credits: 0,
                    guestPassUsed: false,
                    guestCreatedAt: new Date(),
                    whitelisted: true,
                    lastLoginAt: new Date()
                });

                return done(null, user);
            } catch (err) {
                console.error('❌ Discord OAuth error:', err);
                return done(err, null);
            }
        }));
} else {
    console.warn('⚠️ Discord OAuth credentials not found.');
}

module.exports = passport;
