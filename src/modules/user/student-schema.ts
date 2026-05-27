import { Schema, model } from "mongoose";
import { v7 as uuidv7 } from "uuid";

export interface IStudent {
  _id?: Schema.Types.UUID;
  institutionId: string; 
  schoolId: string; 
  firstName: string;
  lastName: string;
  email: string;
  gender: "male" | "female" | "other";
  faculty: string;
  department: string;
  currentLevel: number; 
  admissionYear: number;
}

const studentSchema = new Schema<IStudent>({
  _id: { type: Schema.Types.UUID, default: () => uuidv7() },
  firstName: { type: String, required: true },
  institutionId: {type: String, required: true, index: true},
  lastName: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  schoolId: { type: String, required: true, unique: true, index: true },
  gender: { type: String, enum: ["male", "female", "other"], required: true },
  faculty: { type: String, required: true },
  department: { type: String, required: true },
  currentLevel: { type: Number, required: true },
  admissionYear: { type: Number, required: true },
});

export default model<IStudent>("Student", studentSchema);
