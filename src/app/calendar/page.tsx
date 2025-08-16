
'use client';

import * as React from 'react';
import { addDays, format, getDay, isSameDay, parseISO } from 'date-fns';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import useLocalStorage from '@/hooks/use-local-storage';
import { ScheduleItem, daysOfWeek, TaskItem } from '@/lib/types';
import { ScrollArea } from '@/components/ui/scroll-area';
import { CalendarTaskItemCard } from '@/components/calendar/calendar-task-item-card';

export default function CalendarPage() {
  const [date, setDate] = React.useState<Date | undefined>(new Date());
  const [tasks, setTasks] = useLocalStorage<TaskItem[]>('tasks', []);
  const [selectedDayItems, setSelectedDayItems] = React.useState<TaskItem[]>([]);
  const [isClient, setIsClient] = React.useState(false);

  React.useEffect(() => {
    setIsClient(true);
  }, []);

  React.useEffect(() => {
    if (!date || !isClient) {
      setSelectedDayItems([]);
      return;
    }

    // Get tasks for the specific date
    const tasksForDay: TaskItem[] = tasks
      .filter((task) => task.dueDate && isSameDay(parseISO(task.dueDate), date));
      
    setSelectedDayItems(tasksForDay);
  }, [date, tasks, isClient]);

  const handleToggleTaskComplete = (id: string) => {
    setTasks(currentTasks => 
        currentTasks.map(task => 
            task.id === id ? { ...task, completed: !task.completed } : task
        )
    );
  };
  
  if (!isClient) {
    return (
        <div className="flex flex-col h-full">
            <header className="p-4 border-b">
                <h1 className="text-2xl font-bold font-headline">Calendar</h1>
                <p className="text-muted-foreground">Your calendar view.</p>
            </header>
            <main className="flex-1 p-4 overflow-auto flex items-center justify-center">
                <p>Loading Calendar...</p>
            </main>
        </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      <header className="p-4 border-b">
        <h1 className="text-2xl font-bold font-headline">Calendar</h1>
        <p className="text-muted-foreground">Your calendar view.</p>
      </header>
      <main className="flex-1 overflow-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 p-4 h-full">
            <div className="flex items-center justify-center">
                <Calendar
                    mode="single"
                    selected={date}
                    onSelect={setDate}
                    className="rounded-md border w-auto"
                />
            </div>
            <Card className="flex flex-col">
                <CardHeader>
                    <CardTitle>
                        Tasks & Events for {date ? format(date, 'PPP') : '...'}
                    </CardTitle>
                </CardHeader>
                <CardContent className="flex-grow overflow-hidden">
                    <ScrollArea className="h-full">
                        <div className="space-y-4 pr-6">
                        {selectedDayItems.length > 0 ? (
                            selectedDayItems.map(task => (
                                <CalendarTaskItemCard key={`task-${task.id}`} task={task} onToggleComplete={handleToggleTaskComplete} />
                            ))
                        ) : (
                            <p className="text-sm text-muted-foreground">No tasks or events scheduled for this day.</p>
                        )}
                        </div>
                    </ScrollArea>
                </CardContent>
            </Card>
        </div>
      </main>
    </div>
  );
}
