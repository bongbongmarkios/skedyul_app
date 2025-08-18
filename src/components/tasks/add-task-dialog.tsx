
'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { v4 as uuidv4 } from 'uuid';
import type { TaskItem } from '@/lib/types';
import { taskPriorities } from '@/lib/types';
import { format } from 'date-fns';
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
import { ScrollArea } from '../ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';
import { cn } from '@/lib/utils';

const taskSchema = z.object({
  title: z.string().min(1, { message: 'Title is required.' }),
  completed: z.boolean().default(false),
  priority: z.enum(taskPriorities),
  dueDate: z.string().optional(),
});

type TaskFormValues = z.infer<typeof taskSchema>;

interface AddTaskDialogProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  tasks: TaskItem[];
  setTasks: React.Dispatch<React.SetStateAction<TaskItem[]>>;
  editingTask: TaskItem | null;
  setEditingTask: (item: TaskItem | null) => void;
  itemType?: 'Task' | 'Reminder';
  defaultDate?: Date;
}

const colorPalette = [
    '#F44336', '#E91E63', '#9C27B0', '#673AB7', '#3F51B5',
    '#2196F3', '#03A9F4', '#00BCD4', '#009688', '#4CAF50',
    '#8BC34A', '#CDDC39', '#FFEB3B', '#FFC107', '#FF9800',
    '#FF5722', '#795548', '#9E9E9E', '#607D8B'
];

const getRandomColor = () => {
  return colorPalette[Math.floor(Math.random() * colorPalette.length)];
};


export function AddTaskDialog({ 
  isOpen, 
  setIsOpen, 
  tasks, 
  setTasks, 
  editingTask, 
  setEditingTask, 
  itemType = 'Task',
  defaultDate
}: AddTaskDialogProps) {
  const { toast } = useToast();
  const form = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: '',
      completed: false,
      priority: 'Medium',
      dueDate: '',
    },
  });

  useEffect(() => {
    if (editingTask) {
      form.reset({
        title: editingTask.title,
        completed: editingTask.completed,
        priority: editingTask.priority,
        dueDate: editingTask.dueDate ? format(new Date(editingTask.dueDate), 'yyyy-MM-dd') : '',
      });
    } else {
      form.reset({
        title: '',
        completed: false,
        priority: 'Medium',
        dueDate: defaultDate ? format(defaultDate, 'yyyy-MM-dd') : '',
      });
    }
  }, [editingTask, form, isOpen, defaultDate]);

  const onSubmit = (data: TaskFormValues) => {
    const itemTypeLower = itemType.toLowerCase();
    if (editingTask) {
      const updatedTasks = tasks.map((task) =>
        task.id === editingTask.id ? { ...task, ...data, color: task.color || getRandomColor() } : task
      );
      setTasks(updatedTasks);
      toast({ title: 'Success', description: `${itemType} updated.` });
    } else {
      const newTask: TaskItem = {
        id: uuidv4(),
        ...data,
        color: getRandomColor(),
      };
      setTasks(prevTasks => [newTask, ...prevTasks]);
      toast({ title: 'Success', description: `${itemType} added.` });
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
      <SheetContent side="bottom" className="rounded-t-2xl h-[90vh] bg-card/95 backdrop-blur-sm flex flex-col p-0">
        <SheetHeader className="p-4 text-center flex-shrink-0">
          <SheetTitle>{editingTask ? 'Edit' : 'Add'} {itemType}</SheetTitle>
          <SheetDescription>
            {editingTask ? `Update the details of your ${itemType.toLowerCase()}.` : `Fill in the details for a new ${itemType.toLowerCase()}.`}
          </SheetDescription>
        </SheetHeader>
        <ScrollArea className="flex-grow">
            <div className="p-4">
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
                     {editingTask && (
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
                    )}
                    <FormField
                        control={form.control}
                        name="dueDate"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Due Date</FormLabel>
                            <FormControl>
                            <Input type="date" {...field} value={field.value || ''} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                    <FormField
                      control={form.control}
                      name="priority"
                      render={({ field }) => (
                        <FormItem className="space-y-3">
                          <FormLabel>Priority</FormLabel>
                          <FormControl>
                            <RadioGroup
                              onValueChange={field.onChange}
                              defaultValue={field.value}
                              className="grid grid-cols-3 gap-2"
                            >
                              {taskPriorities.map((priority) => (
                                <FormItem key={priority} className="flex items-center space-x-2 space-y-0">
                                  <FormControl>
                                    <RadioGroupItem value={priority} id={priority} className="sr-only" />
                                  </FormControl>
                                  <FormLabel
                                    htmlFor={priority}
                                    className={cn(
                                        "flex-1 justify-center text-center p-2 border rounded-md cursor-pointer",
                                        "hover:bg-accent hover:text-accent-foreground",
                                        field.value === priority && "bg-primary text-primary-foreground"
                                    )}
                                  >
                                    {priority}
                                  </FormLabel>
                                </FormItem>
                              ))}
                            </RadioGroup>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                </form>
                </Form>
            </div>
        </ScrollArea>
        <SheetFooter className="p-4 border-t mt-auto">
            <Button type="button" variant="ghost" onClick={() => setIsOpen(false)}>Cancel</Button>
            <Button type="submit" onClick={form.handleSubmit(onSubmit)}>{editingTask ? 'Save Changes' : `Add ${itemType}`}</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
