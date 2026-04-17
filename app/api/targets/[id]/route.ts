import { NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
    try {
        const { id } = params;
        await prisma.target.delete({
            where: { id }
        });
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting target:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function GET(request: Request, { params }: { params: { id: string } }) {
    try {
        const { id } = params;
        const target = await prisma.target.findUnique({
            where: { id },
            include: {
                checks: {
                    orderBy: { createdAt: 'desc' },
                    take: 50
                }
            }
        });

        if (!target) {
            return NextResponse.json({ error: 'Not found' }, { status: 404 });
        }

        return NextResponse.json(target);
    } catch (error) {
        console.error('Error fetching target:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
