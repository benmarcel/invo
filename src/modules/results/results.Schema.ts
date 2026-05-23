import { Schema, model } from "mongoose";
import { v7 as uuidv7 } from "uuid";

export interface Result {
   _id: Schema.Types.UUID;
  universityId: Schema.Types.UUID;  
  studentId: Schema.Types.UUID; 
  courseCode: string;      // e.g., "CSC 301"
  courseTitle: string;
  creditUnits: number;
  caScore: number;         // Continuous Assessment
  examScore: number;
  totalScore: number;      // caScore + examScore
  grade: 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
  academicYear: string;    // e.g., "2025/2026"
  semester: 1 | 2;
  uploadedBy: Schema.Types.UUID;    // Link to Lecturer who uploaded the result
}

const ResultSchema = new Schema<Result>({
  _id: { type: Schema.Types.UUID, default: () => uuidv7() },
  universityId: { type: Schema.Types.UUID, required: true, ref: "Institution" },
  studentId: { type: Schema.Types.UUID, required: true, ref: "User", index: true },
  courseCode: { type: String, required: true },
  courseTitle: { type: String, required: true },
  creditUnits: { type: Number, required: true },
  caScore: { type: Number, required: true },
  examScore: { type: Number, required: true },
  totalScore: { type: Number, required: true },
  grade: { type: String, enum: ['A', 'B', 'C', 'D', 'E', 'F'], required: true },
  academicYear: { type: String, required: true, index: true }, // Index for faster queries by academic year
  semester: { type: Number, enum: [1, 2], required: true },
  uploadedBy: { type: Schema.Types.UUID, required: true, ref: "User" },
}, {timestamps: true});

export default model<Result>("Result", ResultSchema);

