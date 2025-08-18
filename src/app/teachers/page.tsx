
'use client';

import { useState, useEffect } from 'react';
import useLocalStorage from '@/hooks/use-local-storage';
import { TeacherItem, ScheduleItem } from '@/lib/types';
import { TeacherView } from '@/components/teachers/teacher-view';
import { Button } from '@/components/ui/button';
import { Plus, UserPlus } from 'lucide-react';
import { AddTeacherDialog } from '@/components/teachers/add-teacher-dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { useRouter } from 'next/navigation';
import { ChevronLeft } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { v4 as uuidv4 } from 'uuid';

export default function TeachersPage({ params, searchParams }: { params: any, searchParams: any }) {
  const router = useRouter();
  const [teachers, setTeachers] = useLocalStorage<TeacherItem[]>('teachers', []);
  const [schedule] = useLocalStorage<ScheduleItem[]>('schedule', []);
  const [isClient, setIsClient] = useState(false);
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<TeacherItem | null>(null);

  const [isAlertOpen, setIsAlertOpen] = useState(false);
  const [teacherToDelete, setTeacherToDelete] = useState<string | null>(null);
  const { toast } = useToast();


  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleEditTeacher = (teacher: TeacherItem) => {
    setEditingTeacher(teacher);
    setIsDialogOpen(true);
  };

  const handleDeleteRequest = (id: string) => {
    setTeacherToDelete(id);
    setIsAlertOpen(true);
  };

  const confirmDelete = () => {
    if (teacherToDelete) {
      setTeachers(currentTeachers => currentTeachers.filter(task => task.id !== teacherToDelete));
      setTeacherToDelete(null);
    }
    setIsAlertOpen(false);
  };

  const handleImportFromSchedule = () => {
    const teachersFromSchedule = schedule
      .map(item => item.teacher)
      .filter((name): name is string => !!name && name.trim() !== '');

    const uniqueTeacherNames = [...new Set(teachersFromSchedule)];

    let newTeachersAdded = 0;
    const newTeacherList = [...teachers];

    uniqueTeacherNames.forEach(name => {
      const teacherExists = newTeacherList.some(
        t => t.name.toLowerCase() === name.toLowerCase()
      );

      if (!teacherExists) {
        newTeachersAdded++;
        newTeacherList.push({
          id: uuidv4(),
          name: name,
          room: 'N/A',
          email: '',
          phone: '',
          avatarUrl: null,
        });
      }
    });

    if (newTeachersAdded > 0) {
      setTeachers(newTeacherList);
      toast({
        title: 'Import Successful',
        description: `${newTeachersAdded} new teacher(s) imported from your schedule.`,
      });
    } else {
      toast({
        title: 'No New Teachers Found',
        description: 'All teachers in your schedule are already in your list.',
      });
    }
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
        <Button variant="outline" size="icon" onClick={handleImportFromSchedule}>
            <UserPlus className="h-4 w-4" />
            <span className="sr-only">Import from Schedule</span>
        </Button>
      </header>
      <main className="flex-1 p-4 overflow-auto">
        {isClient ? (
            <TeacherView 
              teachers={teachers} 
              onEditTeacher={handleEditTeacher}
              onDeleteTeacher={handleDeleteRequest}
            />
        ) : (
            <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground p-8">
                <p className="text-lg font-semibold">Loading teachers...</p>
            </div>
        )}
      </main>

      <Button 
        onClick={() => { setEditingTeacher(null); setIsDialogOpen(true); }}
        className="fixed bottom-20 right-4 md:bottom-8 md:right-8 h-14 w-14 rounded-full shadow-lg z-50 bg-primary hover:bg-primary/90 text-primary-foreground"
        size="icon"
        aria-label="Add teacher"
      >
        <Plus className="h-6 w-6" />
      </Button>
      
      <AddTeacherDialog
        isOpen={isDialogOpen}
        setIsOpen={setIsDialogOpen}
        teachers={teachers}
        setTeachers={setTeachers}
        editingTeacher={editingTeacher}
        setEditingTeacher={setEditingTeacher}
      />
      <AlertDialog open={isAlertOpen} onOpenChange={setIsAlertOpen}>
        <AlertDialogContent>
            <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
                This action cannot be undone. This will permanently delete this teacher from your list.
            </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setTeacherToDelete(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>Continue</AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>
    </div>
  );
}
