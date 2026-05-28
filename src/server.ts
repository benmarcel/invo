import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { globalErrorHandler } from "./middlewares/error/global-error-handler";
import connectDb from "./config/connect.db";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

connectDb();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Welcome to the Grader API");
});

app.use(globalErrorHandler);

export function startServer() {
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
}