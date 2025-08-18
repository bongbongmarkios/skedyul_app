
'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { v4 as uuidv4 } from 'uuid';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Plus } from 'lucide-react';
import { TaskView } from '@/components/tasks/task-view';
import { TaskItem } from '@/lib/types';
import useLocalStorage from '@/hooks/use-local-storage';
import { useToast } from '@/hooks/use-toast';
import { AddTaskDialog } from '@/components/tasks/add-task-dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';


const quickTaskSchema = z.object({
  title: z.string().min(1, { message: 'Title is required.' }),
});

type QuickTaskFormValues = z.infer<typeof quickTaskSchema>;

const colorPalette = [
    '#F44336', '#E91E63', '#9C27B0', '#673AB7', '#3F51B5',
    '#2196F3', '#03A9F4', '#00BCD4', '#009688', '#4CAF50',
    '#8BC34A', '#CDDC39', '#FFEB3B', '#FFC107', '#FF9800',
    '#FF5722', '#795548', '#9E9E9E', '#607D8B'
];

const getRandomColor = () => {
  return colorPalette[Math.floor(Math.random() * colorPalette.length)];
};


export default function TasksPage({ params, searchParams }: { params: any, searchParams: any }) {
  const [tasks, setTasks] = useLocalStorage<TaskItem[]>('tasks', []);
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const { toast } = useToast();

  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskItem | null>(null);

  const [isAlertOpen, setIsAlertOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState<string | null>(null);


  useEffect(() => {
    setIsClient(true);
  }, []);

  const form = useForm<QuickTaskFormValues>({
    resolver: zodResolver(quickTaskSchema),
    defaultValues: {
      title: '',
    },
  });

  const onQuickSubmit = (data: QuickTaskFormValues) => {
    const newTask: TaskItem = {
      id: uuidv4(),
      title: data.title,
      completed: false,
      priority: 'Medium',
      color: getRandomColor(),
    };
    setTasks(prevTasks => [newTask, ...prevTasks]);
    toast({ title: 'Success', description: 'Task added.' });
    form.reset();
    setIsPopoverOpen(false);
  };

  const handleEditTask = (task: TaskItem) => {
    setEditingTask(task);
    setIsTaskDialogOpen(true);
  };

  const handleDeleteRequest = (id: string) => {
    setTaskToDelete(id);
    setIsAlertOpen(true);
  };

  const confirmDelete = () => {
    if (taskToDelete) {
      setTasks(currentTasks => currentTasks.filter(task => task.id !== taskToDelete));
      setTaskToDelete(null);
      toast({ title: 'Success', description: 'Task deleted.' });
    }
    setIsAlertOpen(false);
  };
  
  return (
    <div className="flex flex-col h-full">
      <header className="p-4 border-b">
        <h1 className="text-2xl font-bold font-headline">Tasks</h1>
        <p className="text-muted-foreground">Manage your tasks here.</p>
      </header>
      <main className="flex-1 p-4 overflow-auto">
        {isClient ? (
            <TaskView 
              tasks={tasks} 
              onEditTask={handleEditTask}
              onDeleteTask={handleDeleteRequest}
            />
        ) : (
            <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground p-8">
                <p className="text-lg font-semibold">Loading tasks...</p>
            </div>
        )}
      </main>

      <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
        <PopoverTrigger asChild>
          <Button 
            className="fixed bottom-20 right-4 md:bottom-8 md:right-8 h-14 w-14 rounded-full shadow-lg z-50 bg-primary hover:bg-primary/90 text-primary-foreground"
            size="icon"
            aria-label="Add task item"
          >
            <Plus className="h-6 w-6" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-80 p-4">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onQuickSubmit)} className="space-y-4">
              <h4 className="font-medium leading-none">Add a new task</h4>
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input placeholder="e.g. Finish math homework" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full">Add Task</Button>
            </form>
          </Form>
        </PopoverContent>
      </Popover>

      <AddTaskDialog
        isOpen={isTaskDialogOpen}
        setIsOpen={setIsTaskDialogOpen}
        tasks={tasks}
        setTasks={setTasks}
        editingTask={editingTask}
        setEditingTask={setEditingTask}
      />
      <AlertDialog open={isAlertOpen} onOpenChange={setIsAlertOpen}>
        <AlertDialogContent>
            <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
                This action cannot be undone. This will permanently delete this task from your list.
            </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setTaskToDelete(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>Continue</AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>
    </div>
  );
}
