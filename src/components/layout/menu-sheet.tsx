
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { User, BookUser, GraduationCap, Settings, X, LogOut } from 'lucide-react';
import { cn } from '@/lib/utils';


interface MenuSheetProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

export function MenuSheet({ isOpen, setIsOpen }: MenuSheetProps) {
  const pathname = usePathname();

  const menuItems = [
    { href: '/profile', label: 'Profile', icon: User, color: 'bg-blue-500/20 text-blue-700 dark:text-blue-400' },
    { href: '/teachers', label: 'Teachers', icon: BookUser, color: 'bg-purple-500/20 text-purple-700 dark:text-purple-400' },
    { href: '/grade', label: 'Grade', icon: GraduationCap, color: 'bg-green-500/20 text-green-700 dark:text-green-400' },
    { href: '/settings', label: 'Settings', icon: Settings, color: 'bg-gray-500/20 text-gray-700 dark:text-gray-400' },
  ];

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetContent 
        side="bottom" 
        className="rounded-t-2xl h-auto bg-card/80 backdrop-blur-lg flex flex-col"
      >
        <SheetHeader className="text-center flex-shrink-0">
          <SheetTitle className="text-lg">Menu</SheetTitle>
        </SheetHeader>
        <div 
            className="grid grid-cols-2 gap-3 py-4 flex-grow"
        >
          {menuItems.map((item, index) => (
             <div key={item.href} className="flex">
                <Button
                    variant={'outline'}
                    asChild
                    onClick={() => setIsOpen(false)}
                    className={cn(
                      "w-full h-full rounded-[50px] border-0 flex flex-col justify-center items-center gap-2 py-4",
                      item.color,
                      pathname === item.href ? "ring-2 ring-primary" : ""
                    )}
                >
                    <Link href={item.href}>
                        <item.icon className="h-8 w-8" />
                        <span className="text-base font-semibold">{item.label}</span>
                    </Link>
                </Button>
            </div>
          ))}
        </div>
      </SheetContent>
    </Sheet>
  );
}

