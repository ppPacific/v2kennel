import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/prisma';
type RouteContext = {
    params: Promise<{ slug: string }>;
};
// ==========================================
// GET /api/dogs/[slug] - Fetch Single Dog
// ==========================================
export async function GET(_req: NextRequest, { params }: RouteContext) {
    try {
        const { slug } = await params;
        // Validate slug parameter
        // if (!slug || typeof slug !== 'string' || slug.trim() === '') {
        //     return NextResponse.json(
        //         { message: 'Invalid or missing slug parameter' },
        //         { status: 400 }
        //     );
        // }
        const dog = await db.orm.public.Dog.where({ slug }).first();

        if (!dog) {
            return NextResponse.json({ message: 'Dog not found' }, { status: 404 });
        }

        return NextResponse.json({ dog }, { status: 200 });
    } catch (e) {
        console.error('[GET /api/dogs/[slug]] Error:', e);
        return NextResponse.json(
            { message: 'Failed to fetch dog details' },
            { status: 500 }
        );
    }
}
// ==========================================
// DELETE /api/dogs/[slug] - Delete Single Dog
// ==========================================
export async function DELETE(_req: NextRequest, { params }: RouteContext) {
    try {
        //TODO:
        // Optional: keep Clerk auth check if only signed-in staff can create dogs
        // const { userId } = await auth();
        // if (!userId) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

        const { slug } = await params;

        const existing = await db.orm.public.Dog.where({ slug }).first();

        if (!existing) {
            return NextResponse.json({ message: 'Dog not found' }, { status: 404 });
        }

        await db.orm.public.Dog.where({ slug }).deleteFirst();

        return NextResponse.json(
            { message: `Dog "${existing.name}" deleted successfully` },
            { status: 200 }
        );
    } catch (e) {
        console.error('[DELETE /api/dogs/[slug]] Error:', e);
        return NextResponse.json(
            {
                message: 'Failed to delete dog',
                error: e instanceof Error ? e.message : 'Unknown',
            },
            { status: 500 }
        );
    }
}
