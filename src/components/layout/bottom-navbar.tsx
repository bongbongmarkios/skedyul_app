// src/components/layout/bottom-navbar.tsx
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, ListTodo, CalendarDays, Calendar, Menu } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSidebar } from '../ui/sidebar';

export function BottomNavbar() {
    const pathname = usePathname();
    const { isMobile, toggleSidebar } = useSidebar();
    
    if (!isMobile) {
        return null;
    }

    const navItems = [
        { href: '/', label: 'Home', icon: Home },
        { href: '/tasks', label: 'Tasks', icon: ListTodo },
        { href: '/', label: 'Schedule', icon: CalendarDays },
        { href: '/calendar', label: 'Calendar', icon: Calendar },
    ];

    return (
        <div className="fixed bottom-0 left-0 z-50 w-full h-16 bg-card border-t border-border md:hidden">
            <div className="grid h-full max-w-lg grid-cols-5 mx-auto font-medium">
                {navItems.map((item) => (
                    <Link
                        key={item.label}
                        href={item.href}
                        className={cn(
                            'inline-flex flex-col items-center justify-center px-5 hover:bg-muted-foreground/10 group',
                            pathname === item.href ? 'text-primary' : 'text-muted-foreground'
                        )}
                    >
                        <item.icon className="w-5 h-5 mb-1" />
                        <span className="text-xs">{item.label}</span>
                    </Link>
                ))}
                <button
                    onClick={toggleSidebar}
                    type="button"
                    className="inline-flex flex-col items-center justify-center px-5 text-muted-foreground hover:bg-muted-foreground/10 group"
                >
                    <Menu className="w-5 h-5 mb-1" />
                    <span className="text-xs">Menu</span>
                </button>
            </div>
        </div>
    );
}
