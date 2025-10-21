import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import dotenv from "dotenv";    
dotenv.config();

// files
import authroutes from "./routes/authroutes.js";
import tranroutes from "./routes/tranroutes.js";
import { authMiddleware } from "./middelware/authmiddelware.js";
const app=express();

// middleware

app.use(cors({origin:'http://localhost:5173'}));
app.use(express.json());

// routes
app.use(authroutes);
app.use(tranroutes);

// db connect and server start
console.log("Connecting to MongoDB...");
console.log("Using connection string:", process.env.MONGO_URL ? 
  process.env.MONGO_URL.replace(/:([^:]+)@/, ':***@') : 'Not found');

mongoose
  .connect(process.env.MONGO_URL, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
  })
  .then(() => {
    console.log("✅ MongoDB connected successfully");
    app.listen(8000, '0.0.0.0', () => {
      console.log(`🚀 Server is running on port 8000`);
      console.log(`🌐 Access the API at: http://localhost:8000`);
    });
  })
  .catch((err) => {
    console.error("❌ MongoDB connection error:");
    console.error(err.message);
    console.log("\nTroubleshooting steps:");
    console.log("1. Check your internet connection");
    console.log("2. Verify MongoDB Atlas credentials in .env");
    console.log("3. Make sure your IP is whitelisted in MongoDB Atlas");
    console.log("4. Check if MongoDB Atlas cluster is running");
    process.exit(1);
  });
