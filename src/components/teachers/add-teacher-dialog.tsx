
'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { v4 as uuidv4 } from 'uuid';
import type { TeacherItem } from '@/lib/types';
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
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from '@/components/ui/scroll-area';

const teacherSchema = z.object({
  name: z.string().min(1, { message: 'Teacher name is required.' }),
  room: z.string().min(1, { message: 'Room number is required.' }),
  email: z.string().email({ message: 'Invalid email address.' }).optional().or(z.literal('')),
  phone: z.string().optional(),
});

type TeacherFormValues = z.infer<typeof teacherSchema>;

interface AddTeacherDialogProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  teachers: TeacherItem[];
  setTeachers: React.Dispatch<React.SetStateAction<TeacherItem[]>>;
  editingTeacher: TeacherItem | null;
  setEditingTeacher: (item: TeacherItem | null) => void;
}

export function AddTeacherDialog({ isOpen, setIsOpen, teachers, setTeachers, editingTeacher, setEditingTeacher }: AddTeacherDialogProps) {
  const { toast } = useToast();
  const form = useForm<TeacherFormValues>({
    resolver: zodResolver(teacherSchema),
    defaultValues: {
      name: '',
      room: '',
      email: '',
      phone: '',
    },
  });

  useEffect(() => {
    if (editingTeacher) {
      form.reset(editingTeacher);
    } else {
      form.reset({
        name: '',
        room: '',
        email: '',
        phone: '',
      });
    }
  }, [editingTeacher, form, isOpen]);

  const onSubmit = (data: TeacherFormValues) => {
    if (editingTeacher) {
      const updatedTeachers = teachers.map((teacher) =>
        teacher.id === editingTeacher.id ? { ...teacher, ...data } : teacher
      );
      setTeachers(updatedTeachers);
      toast({ title: 'Success', description: 'Teacher details updated.' });
    } else {
      setTeachers([...teachers, { id: uuidv4(), ...data }]);
      toast({ title: 'Success', description: 'Teacher added.' });
    }
    setIsOpen(false);
    setEditingTeacher(null);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
        setIsOpen(open);
        if (!open) {
          setEditingTeacher(null);
        }
    }}>
      <DialogContent className="sm:max-w-[425px] grid-rows-[auto_minmax(0,1fr)_auto] max-h-[90svh] p-0">
        <DialogHeader className="p-6 pb-0">
          <DialogTitle>{editingTeacher ? 'Edit' : 'Add'} Teacher</DialogTitle>
          <DialogDescription>
            {editingTeacher ? 'Update the details of your teacher.' : 'Fill in the details for a new teacher.'}
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="overflow-y-auto">
            <div className="p-6">
                <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                          <FormItem>
                          <FormLabel>Full Name</FormLabel>
                          <FormControl>
                              <Input placeholder="e.g. John Doe" {...field} />
                          </FormControl>
                          <FormMessage />
                          </FormItem>
                      )}
                    />
                     <FormField
                      control={form.control}
                      name="room"
                      render={({ field }) => (
                          <FormItem>
                          <FormLabel>Room Number</FormLabel>
                           <FormControl>
                            <Input placeholder="e.g. C-204" {...field} />
                          </FormControl>
                          <FormMessage />
                          </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                          <FormItem>
                          <FormLabel>Email (Optional)</FormLabel>
                           <FormControl>
                            <Input placeholder="e.g. john.doe@example.com" {...field} />
                          </FormControl>
                          <FormMessage />
                          </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="phone"
                      render={({ field }) => (
                          <FormItem>
                          <FormLabel>Phone (Optional)</FormLabel>
                           <FormControl>
                            <Input placeholder="e.g. (123) 456-7890" {...field} />
                          </FormControl>
                          <FormMessage />
                          </FormItem>
                      )}
                    />
                    <DialogFooter className="pt-4 p-0">
                        <Button type="submit">{editingTeacher ? 'Save Changes' : 'Add Teacher'}</Button>
                    </DialogFooter>
                </form>
                </Form>
            </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
