
'use client';

import * as React from 'react';
import { addDays, format, getDay, isSameDay, parse, parseISO } from 'date-fns';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import useLocalStorage from '@/hooks/use-local-storage';
import { ScheduleItem, daysOfWeek, TaskItem } from '@/lib/types';
import { ScrollArea } from '@/components/ui/scroll-area';
import { CalendarTaskItemCard } from '@/components/calendar/calendar-task-item-card';
import { AddTaskDialog } from '@/components/tasks/add-task-dialog';
import { AddScheduleDialog } from '@/components/timetable/add-schedule-dialog';
import { Button } from '@/components/ui/button';
import { Plus, Calendar as CalendarIcon, ListTodo, Bell } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { TaskActionSheet } from '@/components/tasks/task-action-sheet';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { CalendarEventCard } from '@/components/calendar/calendar-event-card';
import { Separator } from '@/components/ui/separator';


export default function CalendarPage({ params, searchParams }: { params: any, searchParams: any }) {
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
  
  const { toast } = useToast();
  const [isActionSheetOpen, setIsActionSheetOpen] = React.useState(false);
  const [selectedTaskForAction, setSelectedTaskForAction] = React.useState<TaskItem | null>(null);
  const [isAlertOpen, setIsAlertOpen] = React.useState(false);
  const [itemToDelete, setItemToDelete] = React.useState<{type: 'task' | 'schedule', id: string} | null>(null);

  React.useEffect(() => {
    setIsClient(true);
  }, []);

  const { eventDays, reminderDays } = React.useMemo(() => {
    if (!isClient) return { eventDays: [], reminderDays: [] };
    
    const eventDates = new Set<string>();
    schedule.forEach(item => {
        if (item.date) {
            eventDates.add(item.date);
        }
    });

    const reminderDates = new Set<string>();
    tasks.forEach(task => {
        if (task.dueDate) {
            reminderDates.add(task.dueDate);
        }
    });

    return {
        eventDays: Array.from(eventDates).map(dateStr => parseISO(dateStr)),
        reminderDays: Array.from(reminderDates).map(dateStr => parseISO(dateStr))
    };
  }, [schedule, tasks, isClient]);


  React.useEffect(() => {
    if (!date || !isClient) {
      setSelectedDayItems([]);
      return;
    }
    
    const tasksForDay: TaskItem[] = tasks.filter(
      (task) => task.dueDate && isSameDay(parseISO(task.dueDate), date)
    );
      
    // Only show schedule items with a specific date (i.e., events)
    const eventsForDay: ScheduleItem[] = schedule.filter(item => {
        return item.date && isSameDay(parseISO(item.date), date);
    });
    
    const combinedItems = [...tasksForDay, ...eventsForDay].sort((a, b) => {
        const timeA = 'startTime' in a && a.startTime ? a.startTime : ('completed' in a ? '23:59' : '00:00');
        const timeB = 'startTime' in b && b.startTime ? b.startTime : ('completed' in b ? '23:59' : '00:00');
        
        if (timeA && timeB) {
            return timeA.localeCompare(timeB);
        }
        return 0;
    });

    setSelectedDayItems(combinedItems);
  }, [date, tasks, schedule, isClient]);

  const handleToggleTaskComplete = (id: string) => {
    setTasks(currentTasks => 
        currentTasks.map(task => 
            task.id === id ? { ...task, completed: !task.completed } : task
        )
    );
  };

  const handleToggleEventComplete = (id: string) => {
    setSchedule(currentSchedule => 
        currentSchedule.map(item => 
            item.id === id ? { ...item, completed: !item.completed } : item
        )
    );
  };
  
  const handleEditTask = (task: TaskItem) => {
    setEditingTask(task);
    setIsTaskDialogOpen(true);
  };

  const handleEditScheduleItem = (item: ScheduleItem) => {
    setEditingScheduleItem(item);
    setIsScheduleDialogOpen(true);
  };

  const handleDeleteRequest = (type: 'task' | 'schedule', id: string) => {
    setItemToDelete({ type, id });
    setIsAlertOpen(true);
  };

  const confirmDelete = () => {
    if (itemToDelete) {
        if (itemToDelete.type === 'task') {
            setTasks(currentTasks => currentTasks.filter(task => task.id !== itemToDelete.id));
            toast({ title: 'Success', description: 'Reminder deleted.' });
        } else {
            setSchedule(currentSchedule => currentSchedule.filter(item => item.id !== itemToDelete.id));
            toast({ title: 'Success', description: 'Event deleted.' });
        }
        setItemToDelete(null);
    }
    setIsAlertOpen(false);
  };

  const handleCardClick = (item: TaskItem | ScheduleItem) => {
    if ('title' in item) { // It's a TaskItem
      handleEditTask(item);
    } else { // It's a ScheduleItem
      handleEditScheduleItem(item);
    }
  }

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
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 h-full">
            <div className="p-0 sm:p-4">
                <Calendar
                    mode="single"
                    selected={date}
                    onSelect={setDate}
                    className="w-full"
                    modifiers={{ events: eventDays, reminders: reminderDays }}
                    modifiersClassNames={{ 
                        events: 'has-event',
                        reminders: 'has-reminder'
                    }}
                />
            </div>
            <div className="flex flex-col h-full p-4">
                <div className="mb-4">
                    <Separator className="mb-4 lg:hidden bg-foreground h-0.5" />
                    <h2 className="text-xl font-bold">
                        Tasks & Events for {date ? format(date, 'PPP') : '...'}
                    </h2>
                </div>
                <div className="flex-grow overflow-hidden">
                    <ScrollArea className="h-full">
                        <div className="space-y-4 pr-6">
                        {selectedDayItems.length > 0 ? (
                            selectedDayItems.map(item =>
                                'title' in item ? (
                                    <CalendarTaskItemCard 
                                      key={`task-${item.id}`} 
                                      task={item} 
                                      onToggleComplete={handleToggleTaskComplete}
                                      onEdit={handleEditTask}
                                      onDelete={(id) => handleDeleteRequest('task', id)}
                                      onClick={() => handleCardClick(item)}
                                    />
                                ) : (
                                    <CalendarEventCard 
                                      key={`schedule-${item.id}`} 
                                      event={item} 
                                      onDelete={(id) => handleDeleteRequest('schedule', id)} 
                                      onEdit={handleEditScheduleItem}
                                      onClick={() => handleCardClick(item)}
                                      onToggleComplete={handleToggleEventComplete}
                                    />
                                )
                            )
                        ) : (
                            <p className="text-sm text-muted-foreground">No tasks or events scheduled for this day.</p>
                        )}
                        </div>
                    </ScrollArea>
                </div>
            </div>
        </div>
      </main>

      {/* Overlay */}
      {isFabOpen && (
        <div 
          className="fixed inset-0 bg-background/60 backdrop-blur-sm z-40" 
          onClick={() => setIsFabOpen(false)}
        />
      )}

       {/* Floating Action Button */}
       <div className="fixed bottom-20 right-4 md:bottom-8 md:right-8 z-50 flex flex-col items-end gap-4">
            <div className={cn("flex flex-col items-end gap-4", !isFabOpen && "hidden")}>
                <div className="flex items-center gap-3">
                    <span className="bg-card text-card-foreground rounded-md px-3 py-2 text-sm font-medium shadow-lg">Add Event</span>
                    <Button
                        onClick={() => { setIsScheduleDialogOpen(true); setEditingScheduleItem(null); setIsFabOpen(false); }}
                        className="h-12 w-12 rounded-full shadow-lg bg-primary hover:bg-primary/90 text-primary-foreground"
                        size="icon"
                        aria-label="Add Event"
                        title="Add Event"
                    >
                        <CalendarIcon className="h-5 w-5" />
                    </Button>
                </div>
                 <div className="flex items-center gap-3">
                    <span className="bg-card text-card-foreground rounded-md px-3 py-2 text-sm font-medium shadow-lg">Add Reminder</span>
                    <Button
                        onClick={() => { setIsTaskDialogOpen(true); setEditingTask(null); setIsFabOpen(false); }}
                        className="h-12 w-12 rounded-full shadow-lg bg-primary hover:bg-primary/90 text-primary-foreground"
                        size="icon"
                        aria-label="Add Reminder"
                        title="Add Reminder"
                    >
                        <Bell className="h-5 w-5" />
                    </Button>
                </div>
            </div>
            <Button
                onClick={() => setIsFabOpen(!isFabOpen)}
                className={cn(
                    "h-14 w-14 rounded-full shadow-lg transition-transform duration-300 bg-primary hover:bg-primary/90 text-primary-foreground",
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
        itemType="Reminder"
        defaultDate={date}
      />
       <AddScheduleDialog
        isOpen={isScheduleDialogOpen}
        setIsOpen={setIsScheduleDialogOpen}
        schedule={schedule}
        setSchedule={setSchedule}
        editingItem={editingScheduleItem}
        setEditingItem={setEditingScheduleItem}
        defaultDate={date}
        isEventMode={true}
      />
       <TaskActionSheet
          isOpen={isActionSheetOpen}
          setIsOpen={setIsActionSheetOpen}
          task={selectedTaskForAction}
          onEdit={(task) => {
              setIsActionSheetOpen(false);
              handleEditTask(task);
          }}
          onDelete={(id) => {
              setIsActionSheetOpen(false);
              handleDeleteRequest('task', id);
          }}
      />
       <AlertDialog open={isAlertOpen} onOpenChange={setIsAlertOpen}>
        <AlertDialogContent>
            <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
                This action cannot be undone. This will permanently delete this item.
            </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setItemToDelete(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>Continue</AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>
    </div>
  );
}
