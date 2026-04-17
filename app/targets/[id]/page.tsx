'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { StatusBadge } from '@/components/StatusBadge';
import { formatDate } from '@/lib/utils';
import { ArrowLeft, Trash2 } from 'lucide-react';
import Link from 'next/link';

export default function TargetDetailsPage({ params }: { params: { id: string } }) {
    const router = useRouter();
    const [target, setTarget] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        fetch(`/api/targets/${params.id}`)
            .then(res => res.json())
            .then(data => setTarget(data))
            .catch(err => console.error(err))
            .finally(() => setLoading(false));
    }, [params.id]);

    const handleDelete = async () => {
        if (!confirm('Are you sure you want to delete this target?')) return;
        setDeleting(true);
        try {
            await fetch(`/api/targets/${params.id}`, { method: 'DELETE' });
            router.push('/');
        } catch (err) {
            console.error(err);
            setDeleting(false);
        }
    };

    if (loading) {
        return (
            <div className="container mx-auto p-8">
                <div className="h-8 w-1/4 animate-pulse rounded bg-muted"></div>
                <div className="mt-8 h-64 w-full animate-pulse rounded bg-muted"></div>
            </div>
        );
    }

    if (!target || target.error) {
        return (
            <div className="container mx-auto p-8 text-center">
                <h1 className="text-2xl font-bold">Target not found</h1>
                <Link href="/" className="mt-4 text-blue-500 hover:underline">Return Home</Link>
            </div>
        );
    }

    return (
        <main className="container mx-auto max-w-5xl p-4 py-8">
            <Link href="/" className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
                <ArrowLeft className="h-4 w-4" /> Back to Dashboard
            </Link>

            <div className="flex items-start justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">{target.name || target.host}</h1>
                    <p className="text-lg text-muted-foreground">{target.name ? target.host : ''}</p>
                </div>
                <button
                    onClick={handleDelete}
                    disabled={deleting}
                    className="flex items-center gap-2 rounded-md bg-destructive px-4 py-2 text-sm font-medium text-destructive-foreground hover:bg-destructive/90 disabled:opacity-50"
                >
                    <Trash2 className="h-4 w-4" />
                    {deleting ? 'Deleting...' : 'Delete Target'}
                </button>
            </div>

            <div className="mt-8">
                <h2 className="mb-4 text-xl font-semibold">Check History</h2>

                {target.checks && target.checks.length > 0 ? (
                    <div className="rounded-md border">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b bg-muted/50 text-xs uppercase text-muted-foreground">
                                <tr>
                                    <th className="px-4 py-3">Time</th>
                                    <th className="px-4 py-3">Type</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3">Latency</th>
                                    <th className="px-4 py-3">Details</th>
                                </tr>
                            </thead>
                            <tbody>
                                {target.checks.map((check: any) => (
                                    <tr key={check.id} className="border-b last:border-0 hover:bg-muted/50">
                                        <td className="whitespace-nowrap px-4 py-3">{formatDate(check.createdAt)}</td>
                                        <td className="px-4 py-3 font-medium">{check.type}</td>
                                        <td className="px-4 py-3"><StatusBadge status={check.status} /></td>
                                        <td className="px-4 py-3">{check.latencyMs ? `${check.latencyMs} ms` : '-'}</td>
                                        <td className="px-4 py-3 text-muted-foreground">{check.details}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="rounded-lg border border-dashed py-8 text-center text-muted-foreground">
                        No history available. Run checks from the dashboard to see results.
                    </div>
                )}
            </div>
        </main>
    );
}
