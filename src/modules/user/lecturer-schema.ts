import { Schema, model } from "mongoose";
import { v7 as uuidv7 } from "uuid";


export interface ILecturer {
    _id: Schema.Types.UUID;
    institutionId: string;
    staffId: string;
    firstName: string;
    lastName: string;
    email: string;
    gender: "male" | "female" | "other";
    faculty: string;
    department: string;
}

const lecturerSchema = new Schema<ILecturer>({
    _id: { type: Schema.Types.UUID, default: () => uuidv7() },
    institutionId: { type: String, required: true, index: true },
    staffId: { type: String, required: true, unique: true, index: true },
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    gender: { type: String, enum: ["male", "female", "other"], required: true },
    faculty: { type: String, required: true },
    department: { type: String, required: true },
});

export default model<ILecturer>("Lecturer", lecturerSchema);
