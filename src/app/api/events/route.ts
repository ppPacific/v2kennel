import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/prisma'
import {createEventSchema} from "@/lib/validations/event";
import { or } from '@prisma/orm-postgres/orm-client'
async function createUniqueEventSlug(title: string): Promise<string> {
    const baseSlug = title
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '');

    const existing = await db.orm.public.Event.where({ slug: baseSlug }).first();
    if (!existing) return baseSlug;

    const suffix = Math.random().toString(36).substring(2, 6);
    return `${baseSlug}-${suffix}`;
}


export async function POST(req: NextRequest) {
    try {
        //TODO:
        // Optional: keep Clerk auth check if only signed-in staff can create dogs
        // const { userId } = await auth();
        // if (!userId) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

        const formData = await req.formData();

        let parsedAgenda: unknown = [];
        let parsedTags: unknown = [];

        try {
            const rawAgenda = formData.get('agenda');
            if (rawAgenda) parsedAgenda = JSON.parse(rawAgenda as string);

            const rawTags = formData.get('tags');
            if (rawTags) parsedTags = JSON.parse(rawTags as string);
        } catch {
            return NextResponse.json(
                { message: 'Invalid JSON format in agenda or tags fields' },
                { status: 400 }
            );
        }

        const rawPayload = {
            ...Object.fromEntries(formData.entries()),
            agenda: parsedAgenda,
            tags: parsedTags,
        };

        const validated = createEventSchema.safeParse(rawPayload);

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
        const slug = await createUniqueEventSlug(data.title);

        const createdEvent = await db.orm.public.Event.create({
            title: data.title,
            slug,
            description: data.description,
            overview: data.overview,
            image: data.image,
            venue: data.venue,
            location: data.location,
            dateLabel: data.dateLabel,
            timeLabel: data.timeLabel,
            mode: data.mode,
            audience: data.audience,
            agenda: data.agenda,
            organizer: data.organizer,
            tags: data.tags,
            isPublished: data.isPublished,
        });

        return NextResponse.json(
            { message: 'Event created successfully', event: createdEvent },
            { status: 201 }
        );
    } catch (e) {
        console.error('[POST /api/events] Error:', e);
        return NextResponse.json(
            {
                message: 'Event record creation failed.',
                error: e instanceof Error ? e.message : 'Unknown',
            },
            { status: 500 }
        );
    }
}

export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);

        const keyword = searchParams.get('q')?.trim() || '';
        const mode = searchParams.get('mode')?.toUpperCase();
        const tagsParam = searchParams.get('tags');

        const selectedTags = tagsParam
            ? tagsParam.split(',').map((t) => t.trim()).filter(Boolean)
            : [];

        let query = db.orm.public.Event.where({ isPublished: true });

        if (mode && ['ONLINE', 'OFFLINE', 'HYBRID'].includes(mode)) {
            query = query.where({
                mode: mode as 'ONLINE' | 'OFFLINE' | 'HYBRID',
            });
        }

        if (keyword) {
            query = query.where((e) =>
                or(
                    e.title.ilike(`%${keyword}%`),
                    e.description.ilike(`%${keyword}%`),
                    e.location.ilike(`%${keyword}%`),
                    e.venue.ilike(`%${keyword}%`)
                )
            );
        }

        let events = await query.orderBy((e) => e.dateLabel.asc()).all();

        if (selectedTags.length > 0) {
            events = events.filter((event) =>
                selectedTags.every((tag) => event.tags.includes(tag))
            );
        }

        return NextResponse.json({ events }, { status: 200 });
    } catch (e) {
        console.error('[GET /api/events] Error:', e);
        return NextResponse.json(
            { message: 'Failed to fetch events.' },
            { status: 500 }
        );
    }
}
