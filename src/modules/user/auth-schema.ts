import { Schema, model } from "mongoose";
import { v7 as uuidv7 } from "uuid";

export interface IAuth {
  _id: Schema.Types.UUID;
  institutionId: Schema.Types.UUID;
  authId: string;
  passwordHash: string;
  role: "student" | "lecturer" | "admin";
}

const authSchema = new Schema<IAuth>({
  _id: { type: Schema.Types.UUID, default: () => uuidv7() },
  institutionId: {
    type: Schema.Types.UUID,
    required: true,
    ref: "Institution",
  },
  authId: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  role: {
    type: String,
    enum: ["student", "lecturer", "admin"],
    required: true,
  },
});

export default model<IAuth>("Auth", authSchema);
