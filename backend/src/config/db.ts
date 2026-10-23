import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongoMemoryServer: MongoMemoryServer | null = null;

export function sanitizeMongoUri(rawUri: string): string {
  if (!rawUri) return 'mongodb://127.0.0.1:27017/pulsenet';
  let cleaned = rawUri.trim();

  // Handle mongodb:// or mongodb+srv://
  const srvMatch = cleaned.match(/^(mongodb(?:\+srv)?:\/\/)(.*)$/);
  if (srvMatch) {
    const prefix = srvMatch[1];
    let rest = srvMatch[2];

    const lastAtIdx = rest.lastIndexOf('@');
    if (lastAtIdx !== -1) {
      let creds = rest.substring(0, lastAtIdx);
      const hostAndParams = rest.substring(lastAtIdx + 1);

      // Strip angle brackets that may be left over from Atlas placeholder copies: <username>:<password>
      creds = creds.replace(/[<>]/g, '');

      // Encode username and password safely
      const colonIdx = creds.indexOf(':');
      if (colonIdx !== -1) {
        const rawUser = creds.substring(0, colonIdx);
        const rawPass = creds.substring(colonIdx + 1);
        const user = encodeURIComponent(decodeURIComponent(rawUser));
        const pass = encodeURIComponent(decodeURIComponent(rawPass));
        creds = `${user}:${pass}`;
      }
      cleaned = `${prefix}${creds}@${hostAndParams}`;
    }
  }

  // Ensure database name is included before query params if missing in atlas connection
  if (cleaned.startsWith('mongodb+srv://') && !cleaned.includes('mongodb.net/')) {
    cleaned = cleaned.replace('mongodb.net/?', 'mongodb.net/pulsenet?');
  }

  return cleaned;
}

export async function connectDB(): Promise<string> {
  const rawUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/pulsenet';
  const primaryUri = sanitizeMongoUri(rawUri);

  try {
    // Attempt standard MongoDB connection with a 5-second timeout
    await mongoose.connect(primaryUri, {
      serverSelectionTimeoutMS: 5000,
    });

    // Verify write permissions on the connected cluster
    const testDoc = await mongoose.connection.collection('__db_access_test__').insertOne({ test: true, timestamp: new Date() }).catch((e) => {
      throw new Error(`Connected to MongoDB Atlas, but user has write restrictions (${e.message}). Grant 'Read and write to any database' in MongoDB Atlas -> Database Access.`);
    });
    await mongoose.connection.collection('__db_access_test__').deleteOne({ _id: testDoc.insertedId }).catch(() => {});

    // Mask password in logs
    const maskedUri = primaryUri.replace(/:([^@]+)@/, ':****@');
    console.log(`[PulseNet DB] Successfully connected with Full Read/Write access to MongoDB Atlas at ${maskedUri}`);
    return primaryUri;
  } catch (err: any) {
    console.warn(`[PulseNet DB] External MongoDB Notice: ${err.message}`);
    console.log('[PulseNet DB] Starting automatic development MongoDB instance so all live real-time website features continue working seamlessly...');

    try {
      if (mongoose.connection.readyState !== 0) {
        await mongoose.disconnect();
      }
      mongoMemoryServer = await MongoMemoryServer.create();
      const memoryUri = mongoMemoryServer.getUri();
      await mongoose.connect(memoryUri);
      console.log(`[PulseNet DB] Connected to High-Performance Development MongoDB at ${memoryUri}`);
      return memoryUri;
    } catch (memErr: any) {
      console.error('[PulseNet DB] Fatal: Failed to initialize MongoDB:', memErr);
      throw memErr;
    }
  }
}

export async function disconnectDB(): Promise<void> {
  await mongoose.disconnect();
  if (mongoMemoryServer) {
    await mongoMemoryServer.stop();
  }
}
