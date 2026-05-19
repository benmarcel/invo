import { Schema, model } from "mongoose";
import { v7 as uuidv7 } from "uuid";

export interface IInvoiceItem {
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface IInvoice {
  _id: Schema.Types.UUID;
  tenantId: Schema.Types.UUID;
  invoiceNumber: string;
  customerEmail: string;
  customerName: string;
  items: IInvoiceItem[];
  subTotal: number;
  tax: number;
  grandTotal: number;
  status: "draft" | "pending" | "paid" | "failed";
  dueDate: string;
  createdAt: Date;
}

const InvoiceSchema = new Schema<IInvoice>({
  _id: { type: Schema.Types.UUID, default: () => uuidv7() },
  tenantId: { type: Schema.Types.UUID, ref: "Tenant", required: true },
  invoiceNumber: { type: String, required: true },
  customerEmail: { type: String, required: true },
  customerName: { type: String, required: true },
  items: [
    {
      description: { type: String },
      quantity: { type: Number, required: true },
      unitPrice: { type: Number, required: true },
      total: { type: Number, required: true },
    },
  ],
  subTotal: { type: Number, required: true },
  tax: { type: Number },
  grandTotal: { type: Number, required: true },
  status: {
    type: String,
    enum: ["draft", "pending", "paid", "failed"],
    required: true,
  },
  dueDate: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

export default model<IInvoice>("Invoice", InvoiceSchema);
