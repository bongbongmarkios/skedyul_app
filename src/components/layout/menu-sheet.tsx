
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

  const sheetVariants = {
      hidden: { opacity: 0 },
      visible: { 
          opacity: 1,
          transition: { 
              when: "beforeChildren",
              staggerChildren: 0.1 
          }
      },
  };

  const itemVariants = {
      hidden: { opacity: 0, y: 20 },
      visible: { 
          opacity: 1, 
          y: 0,
          transition: {
              type: 'spring',
              stiffness: 300,
              damping: 24,
          }
      }
  };


  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetContent 
        side="bottom" 
        className="rounded-t-2xl h-auto bg-card/95 backdrop-blur-sm"
      >
        <SheetHeader className="text-center">
          <SheetTitle className="text-lg">Menu</SheetTitle>
        </SheetHeader>
        <motion.div 
            className="grid grid-cols-2 gap-3 py-4"
            variants={sheetVariants}
            initial="hidden"
            animate={isOpen ? "visible" : "hidden"}
        >
          {menuItems.map((item, index) => (
             <motion.div key={item.href} variants={itemVariants}>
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
            </motion.div>
          ))}
        </motion.div>
      </SheetContent>
    </Sheet>
  );
}
