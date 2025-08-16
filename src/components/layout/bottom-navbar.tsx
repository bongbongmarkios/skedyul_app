
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, ListTodo, CalendarDays, Calendar, Menu } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSidebar } from '../ui/sidebar';

export function BottomNavbar() {
    const pathname = usePathname();
    const { isMobile, toggleSidebar } = useSidebar();
    const [isVisible, setIsVisible] = useState(true);
    const [lastScrollY, setLastScrollY] = useState(0);
    
    useEffect(() => {
        const handleScroll = () => {
            const currentScrollY = window.scrollY;
            if (currentScrollY > lastScrollY && currentScrollY > 56) { // 56 is navbar height (h-16)
                setIsVisible(false);
            } else {
                setIsVisible(true);
            }
            setLastScrollY(currentScrollY);
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, [lastScrollY]);
    
    if (!isMobile) {
        return null;
    }

    const navItems = [
        { href: '/', label: 'Home', icon: Home },
        { href: '/tasks', label: 'Tasks', icon: ListTodo },
        { href: '/timetable', label: 'Schedule', icon: CalendarDays },
        { href: '/calendar', label: 'Calendar', icon: Calendar },
    ];

    return (
        <div className={cn(
            "fixed bottom-0 left-0 z-50 w-full h-16 bg-card border-t border-border md:hidden transition-transform duration-300",
            isVisible ? "translate-y-0" : "translate-y-full"
        )}>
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
