export const dynamic = 'force-dynamic';

import { getPublicIp } from '@/lib/network/ip';
import os from 'os';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default async function DebugPage() {
    const publicIp = await getPublicIp();

    const sysInfo = {
        platform: os.platform(),
        release: os.release(),
        arch: os.arch(),
        uptime: os.uptime(),
        nodeVersion: process.version,
        env: process.env.NODE_ENV,
        publicIp
    };

    return (
        <main className="container mx-auto max-w-4xl p-4 py-8">
            <Link href="/" className="mb-6 inline-flex items-center gap-2 text-sm text-blue-500 hover:underline">
                <ArrowLeft className="h-4 w-4" /> Back to Dashboard
            </Link>

            <h1 className="mb-6 text-2xl font-bold tracking-tight">System & Debug Information</h1>
            <p className="mb-8 text-muted-foreground">This info is helpful for troubleshooting the Devcontainer environment.</p>

            <div className="rounded-lg border bg-card p-6 shadow-sm">
                <h2 className="mb-4 text-xl font-semibold">Environment Settings</h2>

                <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
                    {Object.entries(sysInfo).map(([key, value]) => (
                        <div key={key} className="sm:col-span-1">
                            <dt className="text-sm font-medium text-muted-foreground uppercase">{key}</dt>
                            <dd className="mt-1 text-sm font-mono text-foreground">{value as string | number}</dd>
                        </div>
                    ))}
                </dl>
            </div>

            <div className="mt-6 rounded-lg border bg-blue-50 p-6 dark:bg-blue-950/20 text-blue-800 dark:text-blue-300">
                <h2 className="mb-2 text-lg font-semibold">Troubleshooting Tips</h2>
                <ul className="list-disc pl-5 space-y-1 text-sm">
                    <li><strong>PING Checks Missing:</strong> If ICMP is blocked (missing permissions), the app auto-falls back to Port 80 checks.</li>
                    <li><strong>DNS Issues:</strong> Verify the devcontainer resolver is functioning properly.</li>
                    <li><strong>Database Errors:</strong> Run <code>npx prisma db push</code> inside the container to sync schema.</li>
                </ul>
            </div>
        </main>
    );
}
