'use client';

import { useState } from 'react';
import { TargetInput, TargetSchema } from '@/lib/validators/target';

export function AddTargetForm({ onAdded }: { onAdded: () => void }) {
    const [host, setHost] = useState('');
    const [name, setName] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        const parsed = TargetSchema.safeParse({ host, name });
        if (!parsed.success) {
            setError(parsed.error.errors[0].message);
            return;
        }

        setLoading(true);
        try {
            const res = await fetch('/api/targets', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(parsed.data),
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || 'Failed to add target');
            }

            setHost('');
            setName('');
            onAdded();
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="rounded-lg border bg-card p-4 shadow-sm">
            <h3 className="mb-4 text-lg font-medium">Add New Target</h3>

            <div className="flex flex-col gap-4 sm:flex-row">
                <div className="flex-1">
                    <label className="mb-1 block text-sm font-medium" htmlFor="targetHost">
                        Hostname or IP
                    </label>
                    <input
                        id="targetHost"
                        type="text"
                        placeholder="e.g. example.com or 1.1.1.1"
                        className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                        value={host}
                        onChange={(e) => setHost(e.target.value)}
                        disabled={loading}
                    />
                </div>
                <div className="flex-1">
                    <label className="mb-1 block text-sm font-medium" htmlFor="targetName">
                        Name (Optional)
                    </label>
                    <input
                        id="targetName"
                        type="text"
                        placeholder="e.g. Production API"
                        className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        disabled={loading}
                    />
                </div>
                <div className="flex items-end">
                    <button
                        type="submit"
                        disabled={loading}
                        className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                        {loading ? 'Adding...' : 'Add Target'}
                    </button>
                </div>
            </div>
            {error && <p className="mt-2 text-sm text-destructive">{error}</p>}
        </form>
    );
}
