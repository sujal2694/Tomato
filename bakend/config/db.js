import mongoose from "mongoose";
import 'dotenv/config';

export const connectDB = async () => {
    const url = process.env.MONGODB_URL;
    if (!url) {
        console.error("Database connection error: MONGODB_URL is not configured.");
        process.exit(1);
    }

    try {
        await mongoose.connect(url);
        console.log("DB connected");
    } catch (error) {
        console.error("Database connection failed:", error.message);
        process.exit(1);
    }
};
