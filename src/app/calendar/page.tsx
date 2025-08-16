
'use client';

import * as React from 'react';
import { addDays, format, getDay, isSameDay, parseISO } from 'date-fns';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import useLocalStorage from '@/hooks/use-local-storage';
import { ScheduleItem, daysOfWeek, TaskItem } from '@/lib/types';
import { ScrollArea } from '@/components/ui/scroll-area';
import { CalendarTaskItemCard } from '@/components/calendar/calendar-task-item-card';
import { AddTaskDialog } from '@/components/tasks/add-task-dialog';
import { AddScheduleDialog } from '@/components/timetable/add-schedule-dialog';
import { Button } from '@/components/ui/button';
import { Plus, Calendar as CalendarIcon, ListTodo } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ScheduleItemCard } from '@/components/timetable/schedule-item-card';

export default function CalendarPage() {
  const [date, setDate] = React.useState<Date | undefined>(new Date());
  const [tasks, setTasks] = useLocalStorage<TaskItem[]>('tasks', []);
  const [schedule, setSchedule] = useLocalStorage<ScheduleItem[]>('schedule', []);

  const [isTaskDialogOpen, setIsTaskDialogOpen] = React.useState(false);
  const [editingTask, setEditingTask] = React.useState<TaskItem | null>(null);

  const [isScheduleDialogOpen, setIsScheduleDialogOpen] = React.useState(false);
  const [editingScheduleItem, setEditingScheduleItem] = React.useState<ScheduleItem | null>(null);

  const [isFabOpen, setIsFabOpen] = React.useState(false);

  const [selectedDayItems, setSelectedDayItems] = React.useState<(TaskItem | ScheduleItem)[]>([]);
  const [isClient, setIsClient] = React.useState(false);

  React.useEffect(() => {
    setIsClient(true);
  }, []);

  React.useEffect(() => {
    if (!date || !isClient) {
      setSelectedDayItems([]);
      return;
    }

    const tasksForDay: TaskItem[] = tasks.filter(
      (task) => task.dueDate && isSameDay(parseISO(task.dueDate), date)
    );

    // For the calendar view, we should only show schedule items that have a specific date.
    // The current ScheduleItem doesn't have a date field, so we are filtering by day of the week.
    // This is not ideal for a calendar view. We'll filter only tasks for now.
    // A better implementation would add a `date` field to ScheduleItem for one-off events.
    const scheduleForDay: ScheduleItem[] = schedule.filter((item) => {
        // This logic shows recurring weekly items, which we want to avoid in this view.
        // A proper implementation would require a 'date' field on ScheduleItem for one-off events.
        // For now, we will only show tasks. If we want to show one-off events, we'd add them differently.
        const dayName = daysOfWeek[(getDay(date) + 6) % 7];
        return item.day === dayName;
    });

    const combined = [...tasksForDay, ...scheduleForDay].sort((a, b) => {
        if ('startTime' in a && 'startTime' in b) {
            return a.startTime.localeCompare(b.startTime);
        }
        if ('startTime' in a) return -1; // tasks first
        if ('startTime' in b) return 1;
        return 0; // Should not happen if types are correct
    });
      
    setSelectedDayItems(combined);
  }, [date, tasks, schedule, isClient]);

  const handleToggleTaskComplete = (id: string) => {
    setTasks(currentTasks => 
        currentTasks.map(task => 
            task.id === id ? { ...task, completed: !task.completed } : task
        )
    );
  };

  const handleEditScheduleItem = (item: ScheduleItem) => {
    setEditingScheduleItem(item);
    setIsScheduleDialogOpen(true);
  };

  const handleDeleteScheduleItem = (id: string) => {
    setSchedule(schedule.filter((item) => item.id !== id));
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
                            selectedDayItems.map(item =>
                                'dueDate' in item ? ( // This is a TaskItem
                                    <CalendarTaskItemCard key={`task-${item.id}`} task={item} onToggleComplete={handleToggleTaskComplete} />
                                ) : ( // This is a ScheduleItem
                                    <ScheduleItemCard key={`schedule-${item.id}`} item={item} onEdit={handleEditScheduleItem} onDelete={handleDeleteScheduleItem} />
                                )
                            )
                        ) : (
                            <p className="text-sm text-muted-foreground">No tasks or events scheduled for this day.</p>
                        )}
                        </div>
                    </ScrollArea>
                </CardContent>
            </Card>
        </div>
      </main>

       {/* Floating Action Button */}
      <div className="fixed bottom-20 right-4 md:bottom-8 md:right-8 z-50 flex flex-col items-center gap-2">
            {isFabOpen && (
                <div className="flex flex-col items-center gap-2 transition-all duration-300">
                    <Button
                        onClick={() => { setIsTaskDialogOpen(true); setEditingTask(null); setIsFabOpen(false); }}
                        className="h-12 w-12 rounded-full shadow-lg"
                        size="icon"
                        aria-label="Add Task"
                        title="Add Task"
                    >
                        <ListTodo className="h-5 w-5" />
                    </Button>
                     <Button
                        onClick={() => { setIsScheduleDialogOpen(true); setEditingScheduleItem(null); setIsFabOpen(false); }}
                        className="h-12 w-12 rounded-full shadow-lg"
                        size="icon"
                        aria-label="Add Event"
                        title="Add Event"
                    >
                        <CalendarIcon className="h-5 w-5" />
                    </Button>
                </div>
            )}
            <Button
                onClick={() => setIsFabOpen(!isFabOpen)}
                className={cn(
                    "h-14 w-14 rounded-full shadow-lg transition-transform duration-300",
                    isFabOpen && "rotate-45"
                )}
                size="icon"
                aria-label="Toggle Add Options"
            >
                <Plus className="h-6 w-6" />
            </Button>
        </div>


      <AddTaskDialog
        isOpen={isTaskDialogOpen}
        setIsOpen={setIsTaskDialogOpen}
        tasks={tasks}
        setTasks={setTasks}
        editingTask={editingTask}
        setEditingTask={setEditingTask}
      />
       <AddScheduleDialog
        isOpen={isScheduleDialogOpen}
        setIsOpen={setIsScheduleDialogOpen}
        schedule={schedule}
        setSchedule={setSchedule}
        editingItem={editingScheduleItem}
        setEditingItem={setEditingScheduleItem}
      />
    </div>
  );
}
