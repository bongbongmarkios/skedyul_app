
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

// This page is deprecated and redirects to the new settings page.
export default function NotificationsPage() {
    const router = useRouter();

    useEffect(() => {
        router.replace('/settings');
    }, [router]);

    return (
        <div className="flex flex-col h-full items-center justify-center">
            <p>Redirecting to settings...</p>
        </div>
    );
}
