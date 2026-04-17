'use client';

import { useState } from 'react';
import { StatusBadge } from './StatusBadge';
import { formatDate } from '@/lib/utils';
import { Play, RotateCw } from 'lucide-react';
import Link from 'next/link';

export function TargetCard({ target, onUpdate }: { target: any, onUpdate: () => void }) {
    const [loading, setLoading] = useState(false);
    const lastCheck = target.checks?.[0]; // assuming latest check is included
    const status = lastCheck ? lastCheck.status : 'UNKNOWN';

    const runAllChecks = async () => {
        setLoading(true);
        try {
            const checks = ['PING', 'HTTP', 'DNS'];
            for (const check of checks) {
                await fetch('/api/checks', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ targetId: target.id, checkType: check })
                });
            }
            onUpdate();
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col justify-between rounded-lg border bg-card p-4 shadow-sm transition-shadow hover:shadow-md">
            <div className="flex items-start justify-between">
                <div>
                    <Link href={`/targets/${target.id}`} className="hover:underline">
                        <h3 className="font-semibold text-lg">{target.name || target.host}</h3>
                    </Link>
                    <p className="text-sm text-muted-foreground">{target.name ? target.host : ''}</p>
                </div>
                <StatusBadge status={loading ? 'LOADING' : status} />
            </div>

            <div className="mt-4 flex flex-col gap-1 text-sm text-muted-foreground">
                <p>Last Checked: {formatDate(lastCheck?.createdAt)}</p>
                {lastCheck?.latencyMs != null && (
                    <p>Latency: {lastCheck.latencyMs} ms</p>
                )}
            </div>

            <div className="mt-4 flex items-center gap-2">
                <button
                    onClick={runAllChecks}
                    disabled={loading}
                    className="flex w-full items-center justify-center gap-2 rounded-md bg-secondary px-3 py-2 text-sm font-medium border hover:bg-muted disabled:opacity-50"
                >
                    {loading ? <RotateCw className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
                    {loading ? 'Running...' : 'Run Checks'}
                </button>
            </div>
        </div>
    );
}
