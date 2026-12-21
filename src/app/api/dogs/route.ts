// src/app/api/dogs/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { db } from '@/lib/prisma';
import { createDogSchema } from '@/lib/validations/dog';

async function createUniqueDogSlug(name: string): Promise<string> {
    const baseSlug = name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '');

    // Check if exact slug already exists (e.g., "bella")
    const existing = await db.orm.public.Dog.first(
        (w) => w.slug.eq(baseSlug),
    );

    if (!existing) return baseSlug;

    // If "bella" exists, append short suffix (e.g., "bella-2" or random hex)
    const suffix = Math.random().toString(36).substring(2, 6);
    return `${baseSlug}-${suffix}`;
}


// ==========================================
// POST /api/dogs - Create a New Dog
// ==========================================
export async function POST(req: NextRequest) {
    try {
        //TODO:
        // Optional: keep Clerk auth check if only signed-in staff can create dogs
        // const { userId } = await auth();
        // if (!userId) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

        const formData = await req.formData();

        // Safely parse JSON-stringified arrays from FormData
        let parsedFeatureTag: unknown = [];
        let parsedImages: unknown = [];
        try {
            const rawTags = formData.get('featureTag');
            if (rawTags) parsedFeatureTag = JSON.parse(rawTags as string);

            // Supports both 'image' (your old field name) and 'images' (new Prisma field)
            const rawImages = formData.get('images') ?? formData.get('image');
            if (rawImages) parsedImages = JSON.parse(rawImages as string);
        } catch {
            return NextResponse.json(
                { message: 'Invalid JSON format in featureTag or image fields' },
                { status: 400 }
            );
        }

        // 2. Parse and validate request body
        // const body = await req.json();
        // const parsed = createDogSchema.safeParse(body);
        //
        // if (!parsed.success) {
        //     return NextResponse.json(
        //         { error: 'Validation failed', details: parsed.error.flatten() },
        //         { status: 400 }
        //     );
        // }
        //
        // const data = parsed.data;
        const rawPayload = {
            ...Object.fromEntries(formData.entries()),
            featureTag: parsedFeatureTag,
            images: parsedImages,
        };
        const validated = createDogSchema.safeParse(rawPayload);

        if (!validated.success) {
            return NextResponse.json(
                {
                    message: 'Validation failed',
                    errors: validated.error.flatten().fieldErrors,
                },
                { status: 400 }
            );
        }

        const data = validated.data;
        const slug = await createUniqueDogSlug(data.name);

        // 3. Auto-generate unique slug and insert into Neon
        const newDog = await db.orm.public.Dog.create({

                name: data.name,
                slug,
                description: data.description ?? null,
                age: data.age,
                size: data.size,
                images: data.images,
                breed: data.breed,
                sex: data.sex,
                featureTag: data.featureTag,
                status: data.status,
                kennelLocation: data.kennelLocation,
                isPublished: data.isPublished,
        });

        return NextResponse.json({ message: 'Dog created successfully',dog: newDog }, { status: 201 });
    } catch (error) {
        console.error('[POST /api/dogs] Error:', error);
        return NextResponse.json(
            {
                message: 'Dog record creation failed.',
                error: error instanceof Error ? error.message : 'Unknown',
            },
            { status: 500 }
        );
    }
}

// ==========================================
// GET /api/dogs - Search & Feature Filter
// ==========================================
export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const page = Math.max(1, Number(searchParams.get('page')) || 1);
        const limit = Math.min(50, Math.max(1, Number(searchParams.get('limit')) || 12));

        const keyword = searchParams.get('q')?.trim() || '';
        const tagsParam = searchParams.get('tags');
        const size = searchParams.get('size')?.toUpperCase();
        const sex = searchParams.get('sex')?.toUpperCase();
        const status = (searchParams.get('status') || 'AVAILABLE').toUpperCase();

        const selectedTags = tagsParam
            ? tagsParam.split(',').map((t) => t.trim()).filter(Boolean)
            : [];

        let query = db.orm.public.Dog.where({ isPublished: true });

        if (status && status !== 'ALL') {
            query = query.where({
                status: status as 'AVAILABLE' | 'RESERVED' | 'ADOPTED' | 'MEDICAL_HOLD',
            });
        }

        if (size) {
            query = query.where({
                size: size as 'SMALL' | 'MEDIUM' | 'LARGE' | 'EXTRA_LARGE',
            });
        }

        if (sex) {
            query = query.where({
                sex: sex as 'MALE' | 'FEMALE',
            });
        }

        if (keyword) {
            query = query.where((d) =>
                or(
                    d.name.ilike(`%${keyword}%`),
                    d.breed.ilike(`%${keyword}%`),
                    d.description.ilike(`%${keyword}%`),
                    d.kennelLocation.ilike(`%${keyword}%`)
                )
            );
        }

        let Matchingdogs = await query.orderBy((d) => d.createdAt.desc()).all();

        // Filter dogs that include every selected feature button tag
        if (selectedTags.length > 0) {
            Matchingdogs = Matchingdogs.filter((dog) =>
                selectedTags.every((tag) => dog.featureTag.includes(tag))
            );
        }
        // 2. Calculate pagination totals & slice the final matching list
        const total = Matchingdogs.length;
        const totalPages = Math.max(1, Math.ceil(total / limit));
        const offset = (page - 1) * limit;
        const dogs = Matchingdogs.slice(offset, offset + limit);

        return NextResponse.json(
            {dogs,
            pagination: {
                total,
                page,
                limit,
                totalPages,
                hasNextPage: page < totalPages,
                hasPrevPage: page > 1,
            }
            },
            { status: 200 });
    } catch (e) {
        console.error('[GET /api/dogs] Error:', e);
        return NextResponse.json(
            { message: 'Failed to fetch dogs.' },
            { status: 500 }
        );
    }
}
