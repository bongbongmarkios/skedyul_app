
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
import { TaskActionSheet } from '@/components/tasks/task-action-sheet';

const quickTaskSchema = z.object({
  title: z.string().min(1, { message: 'Title is required.' }),
});

type QuickTaskFormValues = z.infer<typeof quickTaskSchema>;

export default function TasksPage({ params, searchParams }: { params: any, searchParams: any }) {
  const [tasks, setTasks] = useLocalStorage<TaskItem[]>('tasks', []);
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const { toast } = useToast();

  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskItem | null>(null);

  const [isActionSheetOpen, setIsActionSheetOpen] = useState(false);
  const [selectedTaskForAction, setSelectedTaskForAction] = useState<TaskItem | null>(null);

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

  const handleLongPressTask = (task: TaskItem) => {
    setSelectedTaskForAction(task);
    setIsActionSheetOpen(true);
  };

  const handleDeleteTask = (id: string) => {
    setTasks(currentTasks => currentTasks.filter(task => task.id !== id));
  };
  
  return (
    <div className="flex flex-col h-full">
      <header className="p-4 border-b">
        <h1 className="text-2xl font-bold font-headline">Tasks</h1>
        <p className="text-muted-foreground">Manage your tasks here.</p>
      </header>
      <main className="flex-1 p-4 overflow-auto">
        {isClient ? (
            <TaskView tasks={tasks} onLongPressTask={handleLongPressTask} />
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
       <TaskActionSheet
        isOpen={isActionSheetOpen}
        setIsOpen={setIsActionSheetOpen}
        task={selectedTaskForAction}
        onEdit={handleEditTask}
        onDelete={handleDeleteTask}
      />
    </div>
  );
}
