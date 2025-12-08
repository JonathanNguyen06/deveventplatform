import mongoose, { Document, Model, Schema } from 'mongoose';

// Core Event shape used across the app
export interface Event {
    title: string;
    slug: string;
    description: string;
    overview: string;
    image: string;
    venue: string;
    location: string;
    date: string; // normalized as YYYY-MM-DD
    time: string; // normalized as HH:MM (24-hour)
    mode: string;
    audience: string;
    agenda: string[];
    organizer: string;
    tags: string[];
    createdAt: Date;
    updatedAt: Date;
}

export interface EventDocument extends Event, Document {}
export interface EventModel extends Model<EventDocument> {}

// Simple, dependency-free slug generator
const generateSlug = (title: string): string => {
    return title
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, '') // remove non-alphanumeric chars
        .replace(/\s+/g, '-') // spaces -> hyphens
        .replace(/-+/g, '-'); // collapse multiple hyphens
};

const eventSchema = new Schema<EventDocument, EventModel>(
    {
        title: { type: String, required: true, trim: true },
        slug: { type: String, required: true, unique: true, index: true },
        description: { type: String, required: true, trim: true },
        overview: { type: String, required: true, trim: true },
        image: { type: String, required: true, trim: true },
        venue: { type: String, required: true, trim: true },
        location: { type: String, required: true, trim: true },
        date: { type: String, required: true, trim: true },
        time: { type: String, required: true, trim: true },
        mode: { type: String, required: true, trim: true },
        audience: { type: String, required: true, trim: true },
        agenda: { type: [String], required: true, default: [] },
        organizer: { type: String, required: true, trim: true },
        tags: { type: [String], required: true, default: [] },
    },
    {
        timestamps: true, // automatically manages createdAt/updatedAt
    }
);

// Ensure slug uniqueness at the DB level
eventSchema.index({ slug: 1 }, { unique: true });

// Pre-save hook: validate fields, normalize date/time, and generate slug
eventSchema.pre('save', async function (this: EventDocument) {
    // Validate non-empty required string fields beyond basic Mongoose "required"
    const requiredStringFields: (keyof Event)[] = [
        'title',
        'description',
        'overview',
        'image',
        'venue',
        'location',
        'date',
        'time',
        'mode',
        'audience',
        'organizer',
    ];

    for (const field of requiredStringFields) {
        const value = (this as any)[field] as unknown;
        if (typeof value !== 'string' || value.trim().length === 0) {
            throw new Error(`Field "${field}" is required and cannot be empty.`);
        }
    }

    const requiredArrayFields: (keyof Event)[] = ['agenda', 'tags'];
    for (const field of requiredArrayFields) {
        const value = (this as any)[field] as unknown;
        if (!Array.isArray(value) || value.length === 0) {
            throw new Error(`Field "${field}" is required and cannot be empty.`);
        }
        if (value.some((item) => typeof item !== 'string' || item.trim().length === 0)) {
            throw new Error(`Field "${field}" cannot contain empty values.`);
        }
    }

    // Generate URL-friendly slug from title only when title changes
    if (this.isModified('title') || !this.slug) {
        this.slug = generateSlug(this.title);
    }

    // Normalize date to ISO format (YYYY-MM-DD)
    const parsedDate = new Date(this.date);
    if (Number.isNaN(parsedDate.getTime())) {
        throw new Error('Invalid date format. Expected a valid date string.');
    }
    this.date = parsedDate.toISOString().split('T')[0];

    // Normalize time to HH:MM (24-hour)
    const rawTime = this.time.trim();
    const timeMatch = /^(\d{1,2}):(\d{1,2})$/.exec(rawTime);
    if (!timeMatch) {
        throw new Error('Invalid time format. Expected "HH:MM" (24-hour).');
    }

    const hour = Number(timeMatch[1]);
    const minute = Number(timeMatch[2]);
    if (hour < 0 || hour > 23 || minute < 0 || minute > 59) {
        throw new Error('Invalid time value. Hour must be 0-23 and minute 0-59.');
    }

    this.time = `${hour.toString().padStart(2, '0')}:${minute
        .toString()
        .padStart(2, '0')}`;
});

// Use existing model in dev/hot-reload environments to avoid OverwriteModelError
export const Event: EventModel =
    (mongoose.models.Event as EventModel) ||
    mongoose.model<EventDocument, EventModel>('Event', eventSchema);
