import mongoose from "mongoose";

const connectDB = async () => {
    try {
      const MONGO_URI = process.env.MONGO_URI as string;
    if (!MONGO_URI) {
      console.error("MONGO_URI is not defined in environment variables");
      return;
    }
    await mongoose.connect(MONGO_URI);
    console.log("MongoDB connected");
  } catch (error) {
    console.error("MongoDB connection error:", error);
  }
};

export default connectDB;
