
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { User, BookUser, GraduationCap, Settings, X } from 'lucide-react';

interface MenuSheetProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

export function MenuSheet({ isOpen, setIsOpen }: MenuSheetProps) {
  const pathname = usePathname();

  const menuItems = [
    { href: '/profile', label: 'Profile', icon: User },
    { href: '/teachers', label: 'Teachers', icon: BookUser },
    { href: '/grade', label: 'Grade', icon: GraduationCap },
    { href: '/settings', label: 'Settings', icon: Settings },
  ];

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetContent side="bottom" className="rounded-t-lg">
        <SheetHeader>
          <SheetTitle>Menu</SheetTitle>
        </SheetHeader>
        <div className="grid gap-2 py-4">
          {menuItems.map((item) => (
            <Button
              key={item.href}
              variant={pathname === item.href ? 'default' : 'outline'}
              asChild
              onClick={() => setIsOpen(false)}
            >
              <Link href={item.href} className="flex justify-start items-center gap-3">
                <item.icon className="h-5 w-5" />
                <span>{item.label}</span>
              </Link>
            </Button>
          ))}
        </div>
      </SheetContent>
    </Sheet>
  );
}
