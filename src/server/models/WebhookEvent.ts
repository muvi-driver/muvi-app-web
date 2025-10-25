import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IWebhookEvent extends Document {
  provider: 'MP';
  eventId: string;
}

const WebhookEventSchema = new Schema<IWebhookEvent>({
  provider: { type: String, required: true },
  eventId: { type: String, required: true, unique: true, index: true },
}, { timestamps: true });

export const WebhookEvent: Model<IWebhookEvent> = mongoose.models.WebhookEvent || mongoose.model<IWebhookEvent>('WebhookEvent', WebhookEventSchema);
