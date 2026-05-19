import { Schema, model} from "mongoose";
import { v7 as uuidv7 } from "uuid";

export interface ITenant  {
  _id: Schema.Types.UUID;
  companyName: string;
  plan: "free" | "premium";
  currency: string;
  createdAt: Date;
}

const TenantSchema = new Schema<ITenant>({
  _id: {
    type: Schema.Types.UUID,
    default: () => uuidv7(),
  },
  companyName: { type: String, required: true },
  plan: { type: String, enum: ["free", "premium"], default: "free" },
  currency: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

export default model<ITenant>("Tenant", TenantSchema);
