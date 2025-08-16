
'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { v4 as uuidv4 } from 'uuid';
import type { ScheduleItem } from '@/lib/types';
import { daysOfWeek, semesters } from '@/lib/types';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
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
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from '@/components/ui/scroll-area';

const scheduleSchema = z.object({
  subject: z.string().min(1, { message: 'Subject is required.' }),
  details: z.string().optional(),
  room: z.string().min(1, { message: 'Room is required.' }),
  teacher: z.string().min(1, { message: 'Teacher is required.' }),
  semester: z.enum(semesters, { required_error: 'Please select a semester.' }),
  day: z.enum(daysOfWeek, { required_error: 'Please select a day.' }),
  startTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'Invalid time format.'),
  endTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'Invalid time format.'),
  notes: z.string().optional(),
  color: z.string().optional(),
}).refine(data => data.startTime < data.endTime, {
  message: 'End time must be after start time.',
  path: ['endTime'],
});

type ScheduleFormValues = z.infer<typeof scheduleSchema>;

interface AddScheduleDialogProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  schedule: ScheduleItem[];
  setSchedule: React.Dispatch<React.SetStateAction<ScheduleItem[]>>;
  editingItem: ScheduleItem | null;
  setEditingItem: (item: ScheduleItem | null) => void;
}

const generateColor = (str: string) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const c = (hash & 0x00FFFFFF)
    .toString(16)
    .toUpperCase();
  return "#" + "00000".substring(0, 6 - c.length) + c;
};

export function AddScheduleDialog({ isOpen, setIsOpen, schedule, setSchedule, editingItem, setEditingItem }: AddScheduleDialogProps) {
  const { toast } = useToast();
  const form = useForm<ScheduleFormValues>({
    resolver: zodResolver(scheduleSchema),
    defaultValues: {
      subject: '',
      details: '',
      room: '',
      teacher: '',
      semester: 'First',
      day: 'Monday',
      startTime: '',
      endTime: '',
      notes: '',
      color: '',
    },
  });

  useEffect(() => {
    if (editingItem) {
      form.reset(editingItem);
    } else {
      form.reset({
        subject: '',
        details: '',
        room: '',
        teacher: '',
        semester: 'First',
        day: 'Monday',
        startTime: '',
        endTime: '',
        notes: '',
        color: '',
      });
    }
  }, [editingItem, form, isOpen]);

  const onSubmit = (data: ScheduleFormValues) => {
    if (editingItem) {
      const updatedSchedule = schedule.map((item) =>
        item.id === editingItem.id ? { ...item, ...data } : item
      );
      setSchedule(updatedSchedule);
      toast({ title: 'Success', description: 'Schedule item updated.' });
    } else {
      const newColor = data.color || generateColor(data.subject);
      setSchedule([...schedule, { id: uuidv4(), ...data, color: newColor }]);
      toast({ title: 'Success', description: 'Schedule item added.' });
    }
    setIsOpen(false);
    setEditingItem(null);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
        setIsOpen(open);
        if (!open) {
          setEditingItem(null);
        }
    }}>
      <DialogContent className="sm:max-w-[425px] grid-rows-[auto_minmax(0,1fr)_auto] max-h-[90svh] p-0">
        <DialogHeader className="p-6 pb-0">
          <DialogTitle>{editingItem ? 'Edit' : 'Add'} Schedule Item</DialogTitle>
          <DialogDescription>
            {editingItem ? 'Update the details of your schedule item.' : 'Fill in the details for a new schedule item.'}
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="overflow-y-auto">
            <div className="p-6">
                <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <FormField
                      control={form.control}
                      name="subject"
                      render={({ field }) => (
                          <FormItem>
                          <FormLabel>Subject</FormLabel>
                          <FormControl>
                              <Input placeholder="e.g. Mathematics" {...field} />
                          </FormControl>
                          <FormMessage />
                          </FormItem>
                      )}
                    />
                     <FormField
                      control={form.control}
                      name="details"
                      render={({ field }) => (
                          <FormItem>
                          <FormLabel>Details (Optional)</FormLabel>
                          <FormControl>
                              <Input placeholder="e.g. Final exam" {...field} />
                          </FormControl>
                          <FormMessage />
                          </FormItem>
                      )}
                    />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                          control={form.control}
                          name="room"
                          render={({ field }) => (
                              <FormItem>
                              <FormLabel>Room</FormLabel>
                              <FormControl>
                                  <Input placeholder="e.g. Room 101" {...field} />
                              </FormControl>
                              <FormMessage />
                              </FormItem>
                          )}
                      />
                      <FormField
                          control={form.control}
                          name="teacher"
                          render={({ field }) => (
                              <FormItem>
                              <FormLabel>Teacher</FormLabel>
                              <FormControl>
                                  <Input placeholder="e.g. Mr. Smith" {...field} />
                              </FormControl>
                              <FormMessage />
                              </FormItem>
                          )}
                      />
                    </div>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                            control={form.control}
                            name="semester"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Semester</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select a semester" />
                                    </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                    {semesters.map(semester => (
                                        <SelectItem key={semester} value={semester}>{semester}</SelectItem>
                                    ))}
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                         <FormField
                            control={form.control}
                            name="day"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Day of Week</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select a day" />
                                    </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                    {daysOfWeek.map(day => (
                                        <SelectItem key={day} value={day}>{day}</SelectItem>
                                    ))}
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                            control={form.control}
                            name="startTime"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Start Time</FormLabel>
                                <FormControl>
                                <Input type="time" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="endTime"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>End Time</FormLabel>
                                <FormControl>
                                <Input type="time" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                    </div>
                     <FormField
                        control={form.control}
                        name="color"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Color</FormLabel>
                            <FormControl>
                                <Input type="color" {...field} value={field.value ?? '#000000'} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                        />
                    <FormField
                    control={form.control}
                    name="notes"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Notes</FormLabel>
                        <FormControl>
                            <Textarea placeholder="e.g. Chapter 5 revision" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                    <DialogFooter className="pt-4 p-0">
                        <Button type="submit">{editingItem ? 'Save Changes' : 'Add Item'}</Button>
                    </DialogFooter>
                </form>
                </Form>
            </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
