
'use client';

import { useState, useEffect } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Edit, Trash2 } from 'lucide-react';
import type { TaskItem } from '@/lib/types';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '../ui/alert-dialog';

interface TaskActionSheetProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  task: TaskItem | null;
  onEdit: (task: TaskItem) => void;
  onDelete: (id: string) => void;
}

export function TaskActionSheet({ isOpen, setIsOpen, task, onEdit, onDelete }: TaskActionSheetProps) {
  const [isAlertOpen, setIsAlertOpen] = useState(false);

  useEffect(() => {
    // If the sheet is closed, also close the alert dialog
    if (!isOpen) {
      setIsAlertOpen(false);
    }
  }, [isOpen]);

  if (!task) return null;

  const handleEditClick = () => {
    onEdit(task);
    setIsOpen(false);
  };

  const handleDeleteClick = () => {
    setIsAlertOpen(true);
  };

  const confirmDelete = () => {
    onDelete(task.id);
    setIsAlertOpen(false);
    setIsOpen(false);
  };

  return (
    <>
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetContent 
          side="bottom" 
          className="rounded-t-2xl h-auto bg-card/95 backdrop-blur-sm flex flex-col p-4 gap-2"
        >
          <SheetHeader className="text-center flex-shrink-0 mb-2">
            <SheetTitle className="text-lg truncate">{task.title}</SheetTitle>
          </SheetHeader>
          <div className="flex flex-col gap-2">
            <Button
                variant="outline"
                onClick={handleEditClick}
                className="w-full h-12 text-base"
            >
                <Edit className="mr-2 h-5 w-5" />
                Edit Task
            </Button>
            <Button
                variant="destructive"
                onClick={handleDeleteClick}
                className="w-full h-12 text-base"
            >
                <Trash2 className="mr-2 h-5 w-5" />
                Delete Task
            </Button>
             <Button
                variant="ghost"
                onClick={() => setIsOpen(false)}
                className="w-full h-12 text-base mt-2"
            >
                Cancel
            </Button>
          </div>
        </SheetContent>
      </Sheet>
      
      <AlertDialog open={isAlertOpen} onOpenChange={setIsAlertOpen}>
        <AlertDialogContent>
            <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
                This action cannot be undone. This will permanently delete this task from your list.
            </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>Continue</AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>
    </>
  );
}
