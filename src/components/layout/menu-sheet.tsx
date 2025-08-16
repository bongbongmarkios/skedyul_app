
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { User, BookUser, GraduationCap, Settings, X, LogOut } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';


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
      <SheetContent 
        side="bottom" 
        className="rounded-t-2xl h-auto bg-card/95 backdrop-blur-sm"
      >
        <SheetHeader className="text-center">
          <SheetTitle className="text-lg">Menu</SheetTitle>
        </SheetHeader>
        <div 
            className="grid grid-cols-2 gap-3 py-4"
        >
          {menuItems.map((item, index) => (
             <div key={item.href}>
                <Button
                    variant={pathname === item.href ? 'default' : 'outline'}
                    asChild
                    onClick={() => setIsOpen(false)}
                    className="w-full h-24"
                >
                    <Link href={item.href} className="flex flex-col justify-center items-center gap-2">
                        <item.icon className="h-6 w-6" />
                        <span className="text-sm">{item.label}</span>
                    </Link>
                </Button>
            </div>
          ))}
        </div>
      </SheetContent>
    </Sheet>
  );
}
