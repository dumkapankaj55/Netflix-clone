const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongoServer;

async function connectDB() {
  const mongoUri = process.env.MONGO_URI;

  if (mongoUri) {
    await mongoose.connect(mongoUri);
    console.log(`Connected to MongoDB: ${mongoUri}`);
    return;
  }

  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri('netflixclone');
  await mongoose.connect(uri);
  console.log(`Connected to in-memory MongoDB: ${uri}`);
}

async function disconnectDB() {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
}

module.exports = { connectDB, disconnectDB };
