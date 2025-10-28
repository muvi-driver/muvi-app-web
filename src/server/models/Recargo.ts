import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IRecargo extends Document {
  planId: string;
  demoraMinutes: number; // minutos de demora acumulados
  paradasCount: number;  // cantidad de paradas
  peajesTotal: number;   // monto total de peajes
  total: number;         // total de recargos calculado
}

const RecargoSchema = new Schema<IRecargo>({
  planId: { type: String, required: true, index: true, unique: true },
  demoraMinutes: { type: Number, default: 0 },
  paradasCount: { type: Number, default: 0 },
  peajesTotal: { type: Number, default: 0 },
  total: { type: Number, default: 0 },
}, { timestamps: true });

export const Recargo: Model<IRecargo> = mongoose.models.Recargo || mongoose.model<IRecargo>('Recargo', RecargoSchema);
