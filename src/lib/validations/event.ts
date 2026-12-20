import { z } from 'zod';


function normalizeDate(dateString: string): string {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
        throw new Error('Invalid date format');
    }
    return date.toISOString().split('T')[0]; // YYYY-MM-DD
}

function normalizeTime(timeString: string): string {
    const timeRegex = /^(\d{1,2}):(\d{2})(\s*(AM|PM))?$/i;
    const match = timeString.trim().match(timeRegex);

    if (!match) {
        throw new Error('Invalid time format. Use HH:MM or HH:MM AM/PM');
    }

    let hours = parseInt(match[1], 10);
    const minutes = match[2];
    const period = match[4]?.toUpperCase();

    if (period) {
        if (period === 'PM' && hours !== 12) hours += 12;
        if (period === 'AM' && hours === 12) hours = 0;
    }

    if (hours < 0 || hours > 23 || parseInt(minutes, 10) < 0 || parseInt(minutes, 10) > 59) {
        throw new Error('Invalid time values');
    }

    return `${hours.toString().padStart(2, '0')}:${minutes}`;
}
export const createEventSchema = z.object({
    title: z.string().trim().min(1, 'Title is required').max(100),
    description: z.string().trim().min(1, 'Description is required').max(1000),
    overview: z.string().trim().min(1, 'Overview is required').max(500),
    image: z.string().trim().min(1, 'Image URL is required'),
    venue: z.string().trim().min(1, 'Venue is required'),
    location: z.string().trim().min(1, 'Location is required'),
    dateLabel: z.string().trim().min(1, 'Date is required').transform(normalizeDate),
    timeLabel: z.string().trim().min(1, 'Time is required').transform(normalizeTime),
    mode: z
        .string().trim().min(1, 'Mode is required')
        .transform((val) => val.toUpperCase().trim()),
    audience: z.string().trim().min(1, 'Audience is required'),
    agenda: z.array(z.string().trim().min(1)).min(1, 'At least one agenda item is required'),
    organizer: z.string().trim().min(1, 'Organizer is required'),
    tags: z.array(z.string().trim().min(1)).min(1, 'At least one tag is required'),
    isPublished: z
        .union([z.boolean(), z.string()])
        .optional()
        .default(true)
        .transform((val) => {
            if (typeof val === 'boolean') return val;
            return val.toLowerCase().trim() === 'true';
        }),
});
export type CreateEventInput = z.infer<typeof createEventSchema>;
