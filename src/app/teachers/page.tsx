
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { PlusCircle, ChevronLeft } from 'lucide-react';
import { TeacherView } from '@/components/teachers/teacher-view';
import { AddTeacherDialog } from '@/components/teachers/add-teacher-dialog';
import { TeacherItem } from '@/lib/types';
import useLocalStorage from '@/hooks/use-local-storage';
import { useRouter } from 'next/navigation';

export default function TeachersPage({ params, searchParams }: { params: any, searchParams: any }) {
  const router = useRouter();
  const [teachers, setTeachers] = useLocalStorage<TeacherItem[]>('teachers', []);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<TeacherItem | null>(null);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleOpenAddDialog = () => {
    setEditingTeacher(null);
    setIsDialogOpen(true);
  };
  
  return (
    <div className="flex flex-col h-full">
      <header className="p-4 border-b flex items-center justify-between relative">
        <Button 
            variant="ghost" 
            size="icon" 
            className="md:left-4" 
            onClick={() => router.back()}
            aria-label="Go back"
        >
            <ChevronLeft className="w-6 h-6" />
        </Button>
        <h1 className="text-xl font-bold font-headline absolute left-1/2 -translate-x-1/2">Teachers</h1>
        {/* Empty div for spacing to keep title centered */}
        <div></div>
      </header>
      <main className="flex-1 p-4 overflow-auto">
        {isClient ? (
            <TeacherView teachers={teachers} setEditingTeacher={setEditingTeacher} setIsDialogOpen={setIsDialogOpen} />
        ) : (
            <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground p-8">
                <p className="text-lg font-semibold">Loading teachers...</p>
            </div>
        )}
      </main>
      <Button 
        onClick={handleOpenAddDialog} 
        className="fixed bottom-20 right-4 md:bottom-8 md:right-8 h-14 w-14 rounded-full shadow-lg z-50 bg-primary hover:bg-primary/90 text-primary-foreground"
        size="icon"
        aria-label="Add teacher"
      >
        <PlusCircle className="h-6 w-6" />
      </Button>
       <AddTeacherDialog
        isOpen={isDialogOpen}
        setIsOpen={setIsDialogOpen}
        teachers={teachers}
        setTeachers={setTeachers}
        editingTeacher={editingTeacher}
        setEditingTeacher={setEditingTeacher}
      />
    </div>
  );
}
