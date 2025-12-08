import mongoose, { Document, Model, Schema, Types } from 'mongoose';
import { Event, EventDocument } from './event.model';

export interface Booking {
  eventId: Types.ObjectId;
  email: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface BookingDocument extends Booking, Document {}
export interface BookingModel extends Model<BookingDocument> {}

const bookingSchema = new Schema<BookingDocument, BookingModel>(
  {
    eventId: {
      type: Schema.Types.ObjectId,
      ref: 'Event',
      required: true,
      index: true, // index for faster lookups by event
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
  },
  {
    timestamps: true, // automatically manages createdAt/updatedAt
  }
);

// Pre-save hook: validate email format and ensure referenced Event exists
bookingSchema.pre('save', async function (this: BookingDocument) {
    // Basic RFC-ish email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.email)) {
        throw new Error('Invalid email address.');
    }

    // Verify that the referenced Event exists before creating the booking
    const eventExists = await Event.exists({ _id: this.eventId });
    if (!eventExists) {
        throw new Error('Cannot create booking: referenced event does not exist.');
    }
});


// Ensure an explicit index on eventId for query performance
bookingSchema.index({ eventId: 1 });

// Use existing model in dev/hot-reload environments to avoid OverwriteModelError
export const Booking: BookingModel =
  (mongoose.models.Booking as BookingModel) ||
  mongoose.model<BookingDocument, BookingModel>('Booking', bookingSchema);
