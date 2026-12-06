import mongoose from 'mongoose';

const customerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['customer'], default: 'customer', immutable: true },
    vehicles: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle' }],
    repairs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Repair' }],
  },
  { timestamps: true },
);

export const Customer = mongoose.model('Customer', customerSchema);
