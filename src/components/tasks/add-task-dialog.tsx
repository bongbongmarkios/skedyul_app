
'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { v4 as uuidv4 } from 'uuid';
import type { TaskItem } from '@/lib/types';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from '@/components/ui/sheet';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Checkbox } from '../ui/checkbox';

const taskSchema = z.object({
  title: z.string().min(1, { message: 'Title is required.' }),
  completed: z.boolean().default(false),
});

type TaskFormValues = z.infer<typeof taskSchema>;

interface AddTaskDialogProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  tasks: TaskItem[];
  setTasks: React.Dispatch<React.SetStateAction<TaskItem[]>>;
  editingTask: TaskItem | null;
  setEditingTask: (item: TaskItem | null) => void;
}

export function AddTaskDialog({ isOpen, setIsOpen, tasks, setTasks, editingTask, setEditingTask }: AddTaskDialogProps) {
  const { toast } = useToast();
  const form = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: '',
      completed: false,
    },
  });

  useEffect(() => {
    if (editingTask) {
      form.reset({
        title: editingTask.title,
        completed: editingTask.completed,
      });
    } else {
      form.reset({
        title: '',
        completed: false,
      });
    }
  }, [editingTask, form, isOpen]);

  const onSubmit = (data: TaskFormValues) => {
    if (editingTask) {
      const updatedTasks = tasks.map((task) =>
        task.id === editingTask.id ? { ...task, ...data } : task
      );
      setTasks(updatedTasks);
      toast({ title: 'Success', description: 'Task updated.' });
    } else {
      // This part is for adding, but the user wants it simplified for editing.
      // We will assume the Add Task Dialog is now only for editing.
      // A new task can be added via the popover.
    }
    setIsOpen(false);
    setEditingTask(null);
  };

  return (
    <Sheet open={isOpen} onOpenChange={(open) => {
        setIsOpen(open);
        if (!open) {
          setEditingTask(null);
        }
    }}>
      <SheetContent side="bottom" className="rounded-t-2xl h-auto bg-card/95 backdrop-blur-sm flex flex-col p-4 gap-2">
        <SheetHeader className="text-center flex-shrink-0 mb-2">
          <SheetTitle>{editingTask ? 'Edit' : 'Add'} Task</SheetTitle>
          <SheetDescription>
            {editingTask ? 'Update the details of your task.' : 'Fill in the details for a new task.'}
          </SheetDescription>
        </SheetHeader>
        <div className="p-2">
            <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                      <FormItem>
                      <FormLabel>Title</FormLabel>
                      <FormControl>
                          <Input placeholder="e.g. Finish math homework" {...field} />
                      </FormControl>
                      <FormMessage />
                      </FormItem>
                  )}
                />
                <FormField
                    control={form.control}
                    name="completed"
                    render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                        <FormControl>
                            <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            />
                        </FormControl>
                        <div className="space-y-1 leading-none">
                            <FormLabel>
                            Mark as completed
                            </FormLabel>
                        </div>
                        </FormItem>
                    )}
                />
                <SheetFooter className="pt-4 p-0">
                    <Button type="button" variant="ghost" onClick={() => setIsOpen(false)}>Cancel</Button>
                    <Button type="submit">{editingTask ? 'Save Changes' : 'Add Task'}</Button>
                </SheetFooter>
            </form>
            </Form>
        </div>
      </SheetContent>
    </Sheet>
  );
}

