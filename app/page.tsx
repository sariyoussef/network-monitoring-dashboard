'use client';

import { useState, useEffect } from 'react';
import { AddTargetForm } from '@/components/AddTargetForm';
import { TargetCard } from '@/components/TargetCard';
import { Activity } from 'lucide-react';
import Link from 'next/link';

export default function DashboardPage() {
    const [targets, setTargets] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchTargets = async () => {
        try {
            const res = await fetch('/api/targets');
            const data = await res.json();
            setTargets(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTargets();
    }, []);

    return (
        <main className="container mx-auto max-w-5xl p-4 py-8">
            <header className="mb-8 flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Network Monitoring Dashboard</h1>
                    <p className="text-muted-foreground">Monitor reachability and health of your services.</p>
                </div>
                <Link href="/debug" className="text-sm text-blue-500 hover:underline">
                    View Debug Info
                </Link>
            </header>

            <AddTargetForm onAdded={fetchTargets} />

            <div className="mt-8">
                <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-xl font-semibold">Targets ({targets.length})</h2>
                    <button
                        onClick={fetchTargets}
                        className="flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm font-medium hover:bg-muted"
                    >
                        <Activity className="h-4 w-4" />
                        Refresh Data
                    </button>
                </div>

                {loading ? (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="h-40 animate-pulse rounded-lg border bg-muted/50" />
                        ))}
                    </div>
                ) : targets.length === 0 ? (
                    <div className="rounded-lg border border-dashed p-12 text-center">
                        <h3 className="text-lg font-medium">No targets yet</h3>
                        <p className="mt-1 text-sm text-muted-foreground">Add a target above to start monitoring.</p>
                    </div>
                ) : (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {targets.map(t => (
                            <TargetCard key={t.id} target={t} onUpdate={fetchTargets} />
                        ))}
                    </div>
                )}
            </div>
        </main>
    );
}
