import { connect } from "mongoose";


export const connectDB = async (): Promise<void> => {
  try {
    await connect(process.env.MONGO_URI as string);
    console.log("Connected to MongoDB");
  } catch (error) {
    console.log(error);
  }
};
