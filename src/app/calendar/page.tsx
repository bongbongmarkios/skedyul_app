
'use client';

import * as React from 'react';
import { addDays, format, getDay, isSameDay, parseISO } from 'date-fns';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScheduleItemCard } from '@/components/timetable/schedule-item-card';
import useLocalStorage from '@/hooks/use-local-storage';
import { ScheduleItem, daysOfWeek, TaskItem } from '@/lib/types';
import { ScrollArea } from '@/components/ui/scroll-area';
import { CalendarTaskItemCard } from '@/components/calendar/calendar-task-item-card';

type CalendarDisplayItem = 
    | { type: 'event'; data: ScheduleItem }
    | { type: 'task'; data: TaskItem };


export default function CalendarPage() {
  const [date, setDate] = React.useState<Date | undefined>(new Date());
  const [schedule, setSchedule] = useLocalStorage<ScheduleItem[]>('schedule', []);
  const [tasks, setTasks] = useLocalStorage<TaskItem[]>('tasks', []);
  const [selectedDayItems, setSelectedDayItems] = React.useState<CalendarDisplayItem[]>([]);
  const [isClient, setIsClient] = React.useState(false);

  React.useEffect(() => {
    setIsClient(true);
  }, []);

  React.useEffect(() => {
    if (!date || !isClient) {
      setSelectedDayItems([]);
      return;
    }

    // Get schedule items for the day of the week
    const dayName = daysOfWeek[(getDay(date) + 6) % 7];
    const eventsForDay: CalendarDisplayItem[] = schedule
      .filter((item) => item.day === dayName)
      .map(item => ({ type: 'event', data: item }));

    // Get tasks for the specific date
    const tasksForDay: CalendarDisplayItem[] = tasks
      .filter((task) => task.dueDate && isSameDay(parseISO(task.dueDate), date))
      .map(task => ({ type: 'task', data: task }));

    const combinedItems = [...eventsForDay, ...tasksForDay];
    
    combinedItems.sort((a, b) => {
        const timeA = a.type === 'event' ? a.data.startTime : '00:00'; // Tasks can be considered all-day
        const timeB = b.type === 'event' ? b.data.startTime : '00:00';
        return timeA.localeCompare(timeB);
    });
      
    setSelectedDayItems(combinedItems);
  }, [date, schedule, tasks, isClient]);

  const handleDeleteScheduleItem = (id: string) => {
    setSchedule(schedule.filter((item) => item.id !== id));
  };
  
  const handleEditScheduleItem = (item: ScheduleItem) => {
    console.log("Editing is best done from the Timetable view.", item);
  };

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
                        Schedule for {date ? format(date, 'PPP') : '...'}
                    </CardTitle>
                </CardHeader>
                <CardContent className="flex-grow overflow-hidden">
                    <ScrollArea className="h-full">
                        <div className="space-y-4 pr-6">
                        {selectedDayItems.length > 0 ? (
                            selectedDayItems.map(item => {
                                if (item.type === 'event') {
                                    return <ScheduleItemCard key={`event-${item.data.id}`} item={item.data} onDelete={handleDeleteScheduleItem} onEdit={handleEditScheduleItem} />
                                } else {
                                    return <CalendarTaskItemCard key={`task-${item.data.id}`} task={item.data} onToggleComplete={handleToggleTaskComplete} />
                                }
                            })
                        ) : (
                            <p className="text-sm text-muted-foreground">No events or tasks scheduled for this day.</p>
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
