import { Schema, model } from "mongoose";
import { v7 as uuidv7 } from "uuid";
export interface IAuthProvider {
  provider: "local" | "google" | "apple";
  providerId?: string;
  passwordHash?: string;
}

export interface ITenantMembership {
  tenantId: Schema.Types.UUID;
  role: "owner" | "admin" | "viewer";
}

export interface IUser  {
  _id: Schema.Types.UUID;
  name: string;
  email: string;
  authProviders: IAuthProvider[];
  memberships?: ITenantMembership[];
  activeTenantId: Schema.Types.UUID;
  createdAt: Date;
}

const UserSchema = new Schema<IUser>({
  _id: { type: Schema.Types.UUID, default: () => uuidv7() },
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  authProviders: [
    {
      provider: {
        type: String,
        enum: ["local", "google", "apple"],
        required: true,
      },
      providerId: { type: String },
      passwordHash: { type: String },
    },
  ],
    memberships: [
    {
      tenantId: { type: Schema.Types.UUID, ref: "Tenant", required: true },
      role: {
        type: String,
        enum: ["owner", "admin", "viewer"],
        required: true,
      },
    }, 
  ],
  activeTenantId: { type: Schema.Types.UUID, ref: "Tenant", index: true },
  createdAt: { type: Date, default: Date.now },
});

export default model<IUser>("User", UserSchema);
