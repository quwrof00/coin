import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let cached = (global as any).mongoose;

if (!cached) {
  cached = (global as any).mongoose = { conn: null, promise: null, mongod: null };
}

async function dbConnect() {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
    };

    cached.promise = (async () => {
      console.log('Starting in-memory MongoDB Server...');
      // Spin up an in-memory mongo instance
      const mongod = await MongoMemoryServer.create();
      const uri = mongod.getUri();
      cached.mongod = mongod;
      
      console.log(`Connected to in-memory MongoDB at ${uri}`);
      return mongoose.connect(uri, opts);
    })();
  }
  
  cached.conn = await cached.promise;
  return cached.conn;
}

export default dbConnect;
