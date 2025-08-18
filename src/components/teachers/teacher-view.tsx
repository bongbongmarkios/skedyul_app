

'use client';

import { TeacherItem } from '@/lib/types';
import useLocalStorage from '@/hooks/use-local-storage';
import { TeacherCard } from './teacher-card';

interface TeacherViewProps {
    teachers: TeacherItem[];
    onEditTeacher: (teacher: TeacherItem) => void;
    onDeleteTeacher: (id: string) => void;
}

export function TeacherView({ teachers, onEditTeacher, onDeleteTeacher }: TeacherViewProps) {
    const [,setTeachers] = useLocalStorage<TeacherItem[]>('teachers', []);

    if (teachers.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground p-8">
                <p className="text-lg font-semibold">No teachers yet.</p>
                <p>Click the button below to add a new teacher.</p>
            </div>
        );
    }
    
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
       {teachers.map(teacher => (
           <TeacherCard 
            key={teacher.id} 
            teacher={teacher} 
            onEdit={onEditTeacher}
            onDelete={onDeleteTeacher}
            />
       ))}
    </div>
  );
}
