import { Schema, model} from "mongoose";
import { v7 as uuidv7 } from "uuid";

export interface Institution  {
  _id: Schema.Types.UUID;
  institutionName: string;
  institutionType: "college" | "university" | "polytechnic";
  location: string;
}

const InstitutionSchema = new Schema<Institution>({
  _id: {
    type: Schema.Types.UUID,
    default: () => uuidv7(),
  },
  institutionName: { type: String, required: true },
  institutionType: { type: String, enum: ["college", "university", "polytechnic"], required: true },
  location: { type: String, required: true },
}, { timestamps: true });

export default model<Institution>("Institution", InstitutionSchema);
