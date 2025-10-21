import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

console.log("🔍 Testing MongoDB Connection...");
console.log("Using connection string:", 
  process.env.MONGO_URL ? 
  process.env.MONGO_URL.replace(/:([^:]+)@/, ':***@') : 
  'MONGO_URL not found in .env');

const testConnection = async () => {
  try {
    console.log("\n1. Attempting to connect to MongoDB...");
    await mongoose.connect(process.env.MONGO_URL, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000,
    });
    
    console.log("✅ Successfully connected to MongoDB!");
    
    // Test if we can list databases (requires proper permissions)
    console.log("\n2. Testing database access...");
    const adminDb = mongoose.connection.db.admin();
    const result = await adminDb.command({ listDatabases: 1 });
    console.log("✅ Successfully listed databases:", 
      result.databases.map(db => db.name).join(', '));
    
  } catch (error) {
    console.error("\n❌ Connection failed:");
    console.error(error.message);
    
    if (error.name === 'MongooseServerSelectionError') {
      console.log("\n🔧 Possible solutions:");
      console.log("1. Check your internet connection");
      console.log("2. Verify your .env file has the correct MONGO_URL");
      console.log("3. Make sure your IP is whitelisted in MongoDB Atlas");
      console.log("4. Check if your MongoDB Atlas cluster is running");
      console.log("5. Try connecting with MongoDB Compass to test the connection string");
    }
  } finally {
    await mongoose.connection.close();
    process.exit(0);
  }
};

testConnection();
