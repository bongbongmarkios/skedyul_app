
'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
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

interface Grade {
    subject: string;
    grade: number;
    credits: number;
}

const gradeSchema = z.object({
    subject: z.string().min(1, { message: 'Subject name is required.' }),
    grade: z.coerce.number().min(0, 'Grade must be a positive number.'),
    credits: z.coerce.number().min(0, 'Credits must be a positive number.'),
});

type GradeFormValues = z.infer<typeof gradeSchema>;

interface AddGradeDialogProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  grades: Grade[];
  setGrades: React.Dispatch<React.SetStateAction<Grade[]>>;
}

export function AddGradeDialog({ isOpen, setIsOpen, grades, setGrades }: AddGradeDialogProps) {
  const { toast } = useToast();
  const form = useForm<GradeFormValues>({
    resolver: zodResolver(gradeSchema),
    defaultValues: {
      subject: '',
      grade: 0,
      credits: 0,
    },
  });
  
  useEffect(() => {
    form.reset();
  }, [isOpen, form]);

  const onSubmit = (data: GradeFormValues) => {
    const existingGrade = grades.find(g => g.subject.toLowerCase() === data.subject.toLowerCase());
    
    if (existingGrade) {
        // Update existing grade
        setGrades(grades.map(g => g.subject.toLowerCase() === data.subject.toLowerCase() ? data : g));
        toast({ title: 'Success', description: `Grade for ${data.subject} updated.` });
    } else {
        // Add new grade
        setGrades([...grades, data]);
        toast({ title: 'Success', description: 'Grade added.' });
    }

    setIsOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add Manual Grade</DialogTitle>
          <DialogDescription>
            Add a grade for a subject not in your current schedule.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
                <FormField
                    control={form.control}
                    name="subject"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Subject Name</FormLabel>
                        <FormControl>
                            <Input placeholder="e.g. History 101" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="grade"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Grade</FormLabel>
                        <FormControl>
                            <Input type="number" placeholder="e.g. 95" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="credits"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Credits</FormLabel>
                        <FormControl>
                            <Input type="number" placeholder="e.g. 3" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
                <DialogFooter>
                    <Button type="submit">Add Grade</Button>
                </DialogFooter>
            </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
