import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
    throw new Error(
        'Please define the MONGODB_URI environment variable inside .env.local'
    );
}

// @ts-ignore
let cached = global.mongoose;

if (!cached) {
    // @ts-ignore
    cached = global.mongoose = { conn: null, promise: null };
}

// Circuit breaker variables
let failureTime = 0;
let isPermanentOffline = false;
const FAILURE_COOLDOWN = 60000; // 1 minute

async function dbConnect() {
    // optimize: check offline mode first
    if (isPermanentOffline) {
        // console.warn('[dbConnect] Permanent Offline Mode - Skipping attempt');
        throw new Error('Database is temporarily unavailable (Offline Mode)');
    }

    console.log('[dbConnect] Requesting connection...');
    const start = Date.now();

    // Circuit Breaker: If we failed recently, don't try again immediately.
    if (Date.now() - failureTime < FAILURE_COOLDOWN) {
        console.warn(`[dbConnect] Circuit breaker open. Skipping connection attempt (Next retry in ${Math.round((FAILURE_COOLDOWN - (Date.now() - failureTime)) / 1000)}s)`);
        throw new Error('Database is temporarily unavailable (Circuit Breaker)');
    }

    if (cached.conn) {
        console.log(`[dbConnect] Using cached connection (took ${Date.now() - start}ms)`);
        return cached.conn;
    }

    // Check if we already have a connection state ready (e.g. from server.js)
    if (mongoose.connection.readyState === 1) {
        console.log('[dbConnect] using existing mongoose.connection');
        cached.conn = mongoose.connection;
        return cached.conn;
    }

    if (!cached.promise) {
        const opts = {
            bufferCommands: true,
            serverSelectionTimeoutMS: 10000,
            connectTimeoutMS: 20000,
        };

        console.log('[dbConnect] Connecting to MongoDB...');
        cached.promise = mongoose.connect(MONGODB_URI!, opts).then((mongoose) => {
            console.log(`[dbConnect] New connection established (took ${Date.now() - start}ms)`);
            return mongoose;
        }).catch(err => {
            console.warn('[dbConnect] Connection promise failed');
            failureTime = Date.now();
            cached.promise = null;
            throw err;
        });
    }
    try {
        cached.conn = await cached.promise;
    } catch (e) {
        cached.promise = null;
        console.warn('[dbConnect] Connection failed:', (e as any).message || e);
        failureTime = Date.now(); // Trip breaker
        throw e;
    }

    return cached.conn;
}

export default dbConnect;
