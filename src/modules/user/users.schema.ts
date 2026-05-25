import { Schema, model} from "mongoose";
import { v7 as uuidv7 } from "uuid";

export interface IUser {
  _id: Schema.Types.UUID;
  institutionId: Schema.Types.UUID; // The Tenant wall
  identificationNumber: string; // Can be Matric No, Staff ID, or Admin ID
  fullName: string;
  email: string;
  gender: "male" | "female" | "other";
  passwordHash: string;
  role: "student" | "lecturer" | "admin";
  createdAt: Date;
  updatedAt: Date;

  // Student-specific data (Only exists if role === 'student')
  studentProfile?: {
    faculty: string;
    department: string;
    currentLevel: number; // e.g., 300
    admissionYear: string; // e.g., "2023/2024"
  };

  // Lecturer-specific data (Only exists if role === 'lecturer')
  lecturerProfile?: {
    faculty: string;
    department: string;
    title: string; // e.g., "Dr.", "Prof."
  };
}

const UserSchema = new Schema<IUser>({
  _id: { type: Schema.Types.UUID, default: () => uuidv7() },
  fullName: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  identificationNumber: { type: String, required: true, unique: true },
  gender: { type: String, enum: ["male", "female", "other"], required: true },
  institutionId: { type: Schema.Types.UUID, required: true, ref: "Institution", index: true },
  role: {
    type: String,
    enum: ["student", "admin", "lecturer"],
    required: true,
  },
  passwordHash: { type: String, required: false },
  studentProfile: {
    faculty: { type: String },
    department: { type: String },
    currentLevel: { type: Number },
    admissionYear: { type: String },
  },
  lecturerProfile: {
    faculty: { type: String },
    department: { type: String },
    title: { type: String },
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
}, { timestamps: true });


export default model<IUser>("User", UserSchema);
