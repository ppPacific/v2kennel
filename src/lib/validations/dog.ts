// src/lib/validations/dog.ts
import { z } from 'zod';

export const createDogSchema = z.object({
    name: z.string().min(1, 'Name is required').max(100),
    description: z.string().trim().min(1, 'Description is required').max(1000),
    age: z.string().min(1, 'Age is required'), // e.g., "2 years"
    size: z.enum(['SMALL', 'MEDIUM', 'LARGE', 'EXTRA_LARGE']),
    images: z
        .array(
            z.object({
                url: z.string().url('Invalid image URL'),
                altText: z.string().nullable().optional(),
            })
        )
        .default([]),
    breed: z.string().min(1, 'Breed is required'),
    sex: z.enum(['MALE', 'FEMALE']),
    featureTag: z.array(z.string().trim().min(1)).default([]),
    status: z.enum(['AVAILABLE', 'RESERVED', 'ADOPTED', 'MEDICAL_HOLD']).default('AVAILABLE'),
    kennelLocation: z.string().min(1, 'Kennel location is required'),
    isPublished: z
        .union([z.boolean(), z.string()])
        .transform((val) => {
            if (typeof val === 'boolean') return val;
            return val.toLowerCase().trim() === 'true';
        }),
});

export type CreateDogInput = z.infer<typeof createDogSchema>;
