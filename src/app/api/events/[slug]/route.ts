import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/prisma';

type RouteContext = {
    params: Promise<{ slug: string }>;
};
// ==========================================
// GET /api/events/[slug] - Fetch Single Event
// ==========================================
export async function GET(_req: NextRequest, { params }: RouteContext) {
    try {
        const { slug } = await params;

        const event = await db.orm.public.Event.where({ slug }).first();

        if (!event) {
            return NextResponse.json({ message: 'Event not found' }, { status: 404 });
        }

        return NextResponse.json({ event }, { status: 200 });
    } catch (e) {
        console.error('[GET /api/events/[slug]] Error:', e);
        return NextResponse.json(
            { message: 'Failed to fetch event details' },
            { status: 500 }
        );
    }
}

// ==========================================
// DELETE /api/events/[slug] - Delete Single Event
// ==========================================
export async function DELETE(_req: NextRequest, { params }: RouteContext) {
    try {
        //TODO:
        // Optional: keep Clerk auth check if only signed-in staff can create dogs
        // const { userId } = await auth();
        // if (!userId) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

        const { slug } = await params;

        const deletedEvent = await db.orm.public.Event.where({ slug }).deleteFirst();

        if (!deletedEvent) {
            return NextResponse.json({ message: 'Event not found' }, { status: 404 });
        }

        return NextResponse.json(
            {
                message: `Event "${deletedEvent.title}" deleted successfully`,
                event: deletedEvent,
            },
            { status: 200 }
        );
    } catch (e) {
        console.error('[DELETE /api/events/[slug]] Error:', e);
        return NextResponse.json(
            {
                message: 'Failed to delete event',
                error: e instanceof Error ? e.message : 'Unknown',
            },
            { status: 500 }
        );
    }
}
