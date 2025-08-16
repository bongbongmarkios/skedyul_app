
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';
import { TeacherView } from '@/components/teachers/teacher-view';
import { AddTeacherDialog } from '@/components/teachers/add-teacher-dialog';
import { TeacherItem } from '@/lib/types';
import useLocalStorage from '@/hooks/use-local-storage';

export default function TeachersPage({ params, searchParams }: { params: any, searchParams: any }) {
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
      <header className="p-4 border-b">
        <h1 className="text-2xl font-bold font-headline">Teachers</h1>
        <p className="text-muted-foreground">Manage your teacher information.</p>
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
        className="fixed bottom-20 right-4 md:bottom-8 md:right-8 h-14 w-14 rounded-full shadow-lg z-50"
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
