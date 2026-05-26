import { Schema, model } from "mongoose";
import { v7 as uuidv7 } from "uuid";

export interface IStudent {
  _id: Schema.Types.UUID;
  institutionId: Schema.Types.UUID; // The Tenant wall
  schoolId: string; // Can be Matric No, Staff ID, or Admin ID
  firstName: string;
  lastName: string;
  email: string;
  gender: "male" | "female" | "other";
  faculty: string;
  department: string;
  currentLevel: number; 
  admissionYear: string;
}

const studentSchema = new Schema<IStudent>({
  _id: { type: Schema.Types.UUID, default: () => uuidv7() },
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  schoolId: { type: String, required: true, unique: true },
  gender: { type: String, enum: ["male", "female", "other"], required: true },
  faculty: { type: String, required: true },
  department: { type: String, required: true },
  currentLevel: { type: Number, required: true },
  admissionYear: { type: String, required: true },
});

export default model<IStudent>("Student", studentSchema);
