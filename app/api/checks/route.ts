import { NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';
import { runPingCheck } from '@/lib/network/ping';
import { runPortCheck } from '@/lib/network/port';
import { runHttpCheck } from '@/lib/network/http';
import { runDnsCheck } from '@/lib/network/dns';

export async function POST(request: Request) {
    try {
        const { targetId, checkType, port } = await request.json();

        if (!targetId || !checkType) {
            return NextResponse.json({ error: 'targetId and checkType are required' }, { status: 400 });
        }

        const target = await prisma.target.findUnique({ where: { id: targetId } });
        if (!target) {
            return NextResponse.json({ error: 'Target not found' }, { status: 404 });
        }

        let status = 'ERROR';
        let latencyMs: number | null = null;
        let detailsStr = '';

        // Route to appropriate check
        if (checkType === 'PING') {
            const res = await runPingCheck(target.host);
            status = res.alive ? 'UP' : 'DOWN';
            latencyMs = res.latencyMs;
            detailsStr = res.usedFallback ? 'Used TCP fallback' : 'ICMP Ping';
        }
        else if (checkType === 'PORT') {
            const targetPort = port ? parseInt(port, 10) : 80;
            const res = await runPortCheck(target.host, targetPort);
            status = res.isOpen ? 'UP' : 'DOWN';
            latencyMs = res.latencyMs;
            detailsStr = `Checked port ${targetPort}`;
        }
        else if (checkType === 'HTTP') {
            const res = await runHttpCheck(target.host);
            status = res.isUp ? 'UP' : 'DOWN';
            latencyMs = res.latencyMs;
            detailsStr = `Status: ${res.status} (${res.details})`;
        }
        else if (checkType === 'DNS') {
            const res = await runDnsCheck(target.host);
            status = res.resolved ? 'UP' : 'DOWN';
            latencyMs = res.latencyMs;
            detailsStr = res.details;
        }
        else {
            return NextResponse.json({ error: 'Invalid checkType' }, { status: 400 });
        }

        // Save result
        const checkResult = await prisma.checkResult.create({
            data: {
                targetId: target.id,
                type: checkType,
                status,
                latencyMs,
                details: detailsStr
            }
        });

        return NextResponse.json(checkResult, { status: 201 });
    } catch (error: any) {
        console.error('Error running check:', error);
        return NextResponse.json({ error: 'Internal Server Error', details: error.message }, { status: 500 });
    }
}
