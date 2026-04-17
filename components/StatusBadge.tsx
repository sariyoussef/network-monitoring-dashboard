'use client';

import { Activity, CheckCircle2, XCircle, Clock } from 'lucide-react';

interface StatusBadgeProps {
    status: string;
}

export function StatusBadge({ status }: StatusBadgeProps) {
    if (status === 'UP') {
        return (
            <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-1 text-xs font-semibold text-green-700 dark:bg-green-900/30 dark:text-green-400">
                <CheckCircle2 className="h-3 w-3" />
                {status}
            </span>
        );
    }

    if (status === 'DOWN') {
        return (
            <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-1 text-xs font-semibold text-red-700 dark:bg-red-900/30 dark:text-red-400">
                <XCircle className="h-3 w-3" />
                {status}
            </span>
        );
    }

    if (status === 'LOADING') {
        return (
            <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                <Activity className="h-3 w-3 animate-spin" />
                LOADING
            </span>
        );
    }

    return (
        <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2 py-1 text-xs font-semibold text-gray-700 dark:bg-gray-800 dark:text-gray-300">
            <Clock className="h-3 w-3" />
            {status || 'UNKNOWN'}
        </span>
    );
}
