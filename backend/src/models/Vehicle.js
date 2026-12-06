import mongoose from 'mongoose';

const vehicleSchema = new mongoose.Schema(
  {
    make: { type: String, required: true, trim: true },
    model: { type: String, required: true, trim: true },
    color: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true, uppercase: true },
    licensePlate: { type: String, required: true, trim: true, uppercase: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
  },
  { timestamps: true },
);

// State + plate identify a vehicle. The service checks first; this index guards against races.
vehicleSchema.index({ state: 1, licensePlate: 1 }, { unique: true });

export const Vehicle = mongoose.model('Vehicle', vehicleSchema);
