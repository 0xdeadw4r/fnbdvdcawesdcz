const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    // Basic User Info
    username: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: true
    },
    email: {
        type: String,
        sparse: true,
        lowercase: true,
        trim: true
    },
    fullName: {
        type: String,
        default: null
    },

    // User Role & Status
    isAdmin: {
        type: Boolean,
        default: false
    },
    isSuperAdmin: {
        type: Boolean,
        default: false
    },
    isOwner: {
        type: Boolean,
        default: false
    },
    isLimitedAdmin: {
        type: Boolean,
        default: false
    },
    adminLevel: {
        type: String,
        enum: ['super', 'owner', 'limited', 'none'],
        default: 'none'
    },

    // Admin Permissions
    permissions: {
        type: [String],
        default: []
    },

    accountType: {
        type: String,
        default: 'USER'
    },

    // Scan Quota & Plan
    totalScansGenerated: {
        type: Number,
        default: 0
    },
    plan: {
        type: String,
        enum: ['free', 'community', 'basic', 'pro', 'premium'],
        default: 'free'
    },
    customScanLimit: {
        type: Number,
        default: null
    },

    // Google OAuth Fields
    googleId: {
        type: String,
        sparse: true,
        default: null
    },
    googleEmail: {
        type: String,
        default: null
    },
    googleAvatar: {
        type: String,
        default: null
    },
    googleVerified: {
        type: Boolean,
        default: false
    },

    // Network Security
    networkFingerprint: {
        type: String,
        default: null
    },
    deviceFingerprint: {
        type: String,
        default: null
    },
    fingerprintLockedAt: {
        type: Date,
        default: null
    },

    // IP & Login Tracking
    lastLoginIP: {
        type: String,
        default: null
    },
    lastLoginAt: {
        type: Date,
        default: null
    },

    // Two-Factor Authentication
    twoFactorEnabled: {
        type: Boolean,
        default: false
    },
    twoFactorSecret: {
        type: String,
        default: null
    },
    backupCodes: {
        type: [String],
        default: []
    },

    // Security Flags
    accountLocked: {
        type: Boolean,
        default: false
    },
    lockReason: {
        type: String,
        default: null
    },
    lockedAt: {
        type: Date,
        default: null
    },
    failedLoginAttempts: {
        type: Number,
        default: 0
    },

    // Account Metadata
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// Update timestamp & roles on save
userSchema.pre('save', function (next) {
    this.updatedAt = Date.now();

    if (this.isSuperAdmin) {
        this.adminLevel = 'super';
        this.isAdmin = true;
    } else if (this.isOwner) {
        this.adminLevel = 'owner';
        this.isAdmin = true;
    } else if (this.isLimitedAdmin) {
        this.adminLevel = 'limited';
        this.isAdmin = true;
    } else if (this.isAdmin) {
        this.adminLevel = 'super';
        this.isSuperAdmin = true;
    } else {
        this.adminLevel = 'none';
        this.isAdmin = false;
        this.isSuperAdmin = false;
    }

    next();
});

// Virtual for admin role display
userSchema.virtual('adminRole').get(function () {
    if (this.isSuperAdmin) return 'Super Admin';
    if (this.isOwner) return 'Owner';
    if (this.isLimitedAdmin) return 'Limited Admin';
    if (this.isAdmin) return 'Admin';
    return 'User';
});

// Check if user can access admin panel
userSchema.methods.canAccessAdmin = function () {
    return this.isAdmin || this.isSuperAdmin || this.isOwner || this.isLimitedAdmin;
};

// Check if user can access super admin features
userSchema.methods.canAccessSuperAdmin = function () {
    return this.isSuperAdmin || this.username === 'admin';
};

// Method to reset network fingerprint
userSchema.methods.resetNetworkFingerprint = function () {
    this.networkFingerprint = null;
    this.fingerprintLockedAt = null;
    this.deviceFingerprint = null;
};

module.exports = (mongoose && mongoose.models && mongoose.models.User) || mongoose.model('User', userSchema);
