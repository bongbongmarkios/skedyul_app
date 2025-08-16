
'use client';

import { useState, useEffect } from 'react';
import useLocalStorage from '@/hooks/use-local-storage';
import { ScheduleItem, TeacherItem } from '@/lib/types';
import { TeacherCard } from '@/components/teachers/teacher-card';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { ChevronLeft } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { BookOpen, MapPin } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface DerivedTeacher {
    name: string;
    subjects: { name: string, room?: string }[];
}

const getInitials = (name: string) => {
    const names = name.split(' ');
    if (names.length > 1) {
        return `${names[0][0]}${names[names.length - 1][0]}`;
    }
    return name.substring(0, 2);
}

export default function TeachersPage({ params, searchParams }: { params: any, searchParams: any }) {
  const router = useRouter();
  const [schedule] = useLocalStorage<ScheduleItem[]>('schedule', []);
  const [derivedTeachers, setDerivedTeachers] = useState<DerivedTeacher[]>([]);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (isClient) {
        const teacherMap = new Map<string, { name: string, subjects: { name: string, room?: string }[] }>();

        schedule.forEach(item => {
            if (item.teacher) {
                if (!teacherMap.has(item.teacher)) {
                    teacherMap.set(item.teacher, { name: item.teacher, subjects: [] });
                }
                const teacherData = teacherMap.get(item.teacher)!;
                
                // Avoid duplicating subjects for the same teacher
                if (!teacherData.subjects.some(s => s.name === item.subject)) {
                     teacherData.subjects.push({ name: item.subject, room: item.room });
                }
            }
        });
        setDerivedTeachers(Array.from(teacherMap.values()));
    }
  }, [schedule, isClient]);
  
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
            derivedTeachers.length > 0 ? (
                 <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {derivedTeachers.map(teacher => (
                         <Card key={teacher.name} className="flex flex-col h-full">
                            <CardHeader className="flex flex-row items-center gap-4">
                                <Avatar className="w-12 h-12">
                                    <AvatarImage src={`https://api.dicebear.com/8.x/initials/svg?seed=${teacher.name}`} alt={teacher.name} />
                                    <AvatarFallback>{getInitials(teacher.name)}</AvatarFallback>
                                </Avatar>
                                <div>
                                    <CardTitle className="text-lg">{teacher.name}</CardTitle>
                                </div>
                            </CardHeader>
                            <CardContent className="flex-grow space-y-3">
                                <h4 className="text-sm font-semibold text-muted-foreground">Subjects Handled</h4>
                                <div className="space-y-2">
                                    {teacher.subjects.map(subject => (
                                        <div key={subject.name} className="p-2 rounded-md bg-muted/50">
                                             <div className="flex items-center text-sm font-medium">
                                                <BookOpen className="mr-2 h-4 w-4" />
                                                <span>{subject.name}</span>
                                            </div>
                                            {subject.room && (
                                                <div className="flex items-center text-xs text-muted-foreground mt-1 pl-6">
                                                     <MapPin className="mr-2 h-3 w-3" />
                                                     <span>Room: {subject.room}</span>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            ) : (
                 <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground p-8">
                    <p className="text-lg font-semibold">No teachers found in your schedule.</p>
                    <p>Add teachers to your subjects in the Timetable to see them here.</p>
                </div>
            )
        ) : (
            <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground p-8">
                <p className="text-lg font-semibold">Loading teachers...</p>
            </div>
        )}
      </main>
    </div>
  );
}
