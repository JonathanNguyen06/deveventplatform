import mongoose, { ConnectOptions } from 'mongoose';

// Define a strict shape for our cached connection state.
// This avoids using `any` and keeps the connection logic type-safe.
interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

// Ensure the MongoDB URI is provided at runtime.
// This should be set in your environment (e.g., .env.local for Next.js).
const MONGODB_URI = process.env.MONGODB_URI as string | undefined;

// In development, Next.js will hot-reload frequently.
// To prevent creating multiple Mongoose connections, we store the
// connection state on the global object.
declare global {
  // `var` is required here because we are augmenting the NodeJS global scope.
  // eslint-disable-next-line no-var
  var mongooseCache: MongooseCache | undefined;
}

// Use the existing cache if it exists, otherwise initialize a new one.
const cached: MongooseCache = global.mongooseCache || { conn: null, promise: null };

global.mongooseCache = cached;

// Centralized connection options for Mongoose.
// You can add more options here as needed for production (e.g., timeouts, pool size).
const mongooseOptions: ConnectOptions = {
  // Example options (commented out). Uncomment and adjust if you need custom tuning:
  // maxPoolSize: 10,
  // serverSelectionTimeoutMS: 5000,
};

/**
 * Establishes (or reuses) a Mongoose connection to MongoDB.
 *
 * This function is safe to call multiple times in a Next.js
 * environment because it caches the connection across hot reloads
 * and API route invocations (within the same server instance).
 */
export async function connectToDatabase(): Promise<typeof mongoose> {
  // If we already have an active connection, reuse it.
  if (cached.conn) {
    return cached.conn;
  }

  // If a connection attempt is already in progress, reuse that promise.
  if (!cached.promise) {
      if (!MONGODB_URI) {
          throw new Error('Please define the MONGODB_URI environment variable inside your environment configuration.');
      }
    cached.promise = mongoose.connect(MONGODB_URI as string, mongooseOptions).then((mongooseInstance) => {
      return mongooseInstance;
    });
  }

  // Await the in-flight connection promise and cache the resolved connection.
  cached.conn = await cached.promise;

  return cached.conn;
}

export default connectToDatabase;
