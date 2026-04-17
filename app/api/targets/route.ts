import { NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';
import { TargetSchema } from '@/lib/validators/target';

export async function GET() {
    try {
        const targets = await prisma.target.findMany({
            orderBy: { createdAt: 'desc' },
            include: {
                checks: {
                    orderBy: { createdAt: 'desc' },
                    take: 1
                }
            }
        });
        return NextResponse.json(targets);
    } catch (error) {
        console.error('Error fetching targets:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();

        // Validate
        const parsed = TargetSchema.safeParse(body);
        if (!parsed.success) {
            return NextResponse.json({ error: 'Validation failed', issues: parsed.error.issues }, { status: 400 });
        }

        const target = await prisma.target.create({
            data: {
                host: parsed.data.host,
                name: parsed.data.name
            }
        });

        return NextResponse.json(target, { status: 201 });
    } catch (error) {
        console.error('Error creating target:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
