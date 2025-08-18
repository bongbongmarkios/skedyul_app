
'use client';

import { useRef, useState } from 'react';
import { TaskItem } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Edit, Trash2, Calendar, Book } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format, parseISO } from 'date-fns';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '../ui/alert-dialog';

interface TaskCardProps {
    task: TaskItem;
    onToggleComplete: (id: string) => void;
    onEdit: (task: TaskItem) => void;
    onDelete: (id: string) => void;
}

const priorityColors = {
    'Low': 'bg-green-500',
    'Medium': 'bg-yellow-500',
    'High': 'bg-red-500',
};

export function TaskCard({ task, onToggleComplete, onEdit, onDelete }: TaskCardProps) {
  const [showActions, setShowActions] = useState(false);
  const [isAlertOpen, setIsAlertOpen] = useState(false);
  const pressTimer = useRef<NodeJS.Timeout>();

  const handlePressStart = () => {
    pressTimer.current = setTimeout(() => {
        setShowActions(true);
    }, 500); // 500ms for a long press
  };

  const handlePressEnd = () => {
    clearTimeout(pressTimer.current);
  };
  
  const handleCardClick = () => {
      if (showActions) {
          setShowActions(false);
      }
  }

  const handleEditClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onEdit(task);
    setShowActions(false);
  }

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsAlertOpen(true);
  }

  const confirmDelete = () => {
    onDelete(task.id);
    setShowActions(false);
    setIsAlertOpen(false);
  }

  const handleCheckboxClick = (e: React.MouseEvent) => {
    // Prevent the card's click handler from firing when the checkbox is clicked.
    e.stopPropagation();
    onToggleComplete(task.id);
  };


  return (
    <>
    <Card 
        className={cn(
            "flex flex-col h-full transition-all duration-200 relative overflow-hidden", 
            task.completed ? 'bg-muted/50 text-muted-foreground' : 'bg-card'
        )}
        onClick={handleCardClick}
        onTouchStart={handlePressStart}
        onTouchEnd={handlePressEnd}
        onMouseDown={handlePressStart}
        onMouseUp={handlePressEnd}
        onMouseLeave={handlePressEnd}
    >
      <CardHeader className="p-4">
        <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3 flex-1">
                 <Checkbox 
                    id={`task-${task.id}`} 
                    checked={task.completed} 
                    onCheckedChange={() => onToggleComplete(task.id)} 
                    className="mt-1"
                    onClick={handleCheckboxClick}
                 />
                 <div className="flex-1">
                    <CardTitle className={cn("text-base", task.completed && "line-through")}>{task.title}</CardTitle>
                    {task.description && <CardDescription className={cn("mt-1 text-xs", task.completed && "line-through")}>{task.description}</CardDescription>}
                 </div>
            </div>
            <Badge variant={task.completed ? 'outline' : 'default'} className={cn(
                "shrink-0",
                !task.completed && priorityColors[task.priority],
                !task.completed && 'text-white'
            )}>
                {task.priority}
            </Badge>
        </div>
      </CardHeader>
      {(task.dueDate || task.subject) && (
        <CardContent className="p-4 pt-0">
            <div className="space-y-2 text-xs ml-7">
                {task.dueDate && (
                    <div className="flex items-center">
                        <Calendar className="mr-2 h-3.5 w-3.5" />
                        <span>Due: {format(parseISO(task.dueDate), 'PPP')}</span>
                    </div>
                )}
                {task.subject && (
                    <div className="flex items-center">
                        <Book className="mr-2 h-3.5 w-3.5" />
                        <span>{task.subject}</span>
                    </div>
                )}
            </div>
      </CardContent>
      )}
      
       {/* Action Buttons Overlay */}
       <div className={cn(
            "absolute inset-0 bg-background/70 backdrop-blur-sm z-10 flex items-center justify-center gap-8 transition-opacity",
            showActions ? "opacity-100" : "opacity-0 pointer-events-none"
       )}>
            <div className="flex flex-col items-center gap-2">
                <Button variant="outline" size="icon" className="rounded-full h-12 w-12" onClick={handleEditClick}>
                    <Edit className="h-5 w-5" />
                    <span className="sr-only">Edit Task</span>
                </Button>
                <span className="text-xs font-medium">Edit</span>
            </div>
            <div className="flex flex-col items-center gap-2">
                <Button variant="destructive" size="icon" className="rounded-full h-12 w-12" onClick={handleDeleteClick}>
                    <Trash2 className="h-5 w-5" />
                    <span className="sr-only">Delete Task</span>
                </Button>
                <span className="text-xs font-medium text-destructive">Delete</span>
            </div>
       </div>
    </Card>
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
