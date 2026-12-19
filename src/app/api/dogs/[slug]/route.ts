import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/prisma';
type RouteContext = {
    params: Promise<{ slug: string }>;
};

// ==========================================
// DELETE /api/dogs/[slug] - Delete Single Dog
// ==========================================
export async function DELETE(_req: NextRequest, { params }: RouteContext) {
    try {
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
