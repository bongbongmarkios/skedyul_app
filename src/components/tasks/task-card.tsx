
'use client';

import { useRef, useState } from 'react';
import { TaskItem } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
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
  const [isAlertOpen, setIsAlertOpen] = useState(false);
  const [showActions, setShowActions] = useState(false);
  const longPressTimer = useRef<NodeJS.Timeout | null>(null);

  const handleMouseDown = () => {
    longPressTimer.current = setTimeout(() => {
        setShowActions(true);
    }, 500); // 500ms for long press
  };

  const handleMouseUp = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
    }
  };

  const handleCardClick = () => {
      if (showActions) {
          setShowActions(false);
      }
  }
  
  const handleEditClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onEdit(task);
  }

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsAlertOpen(true);
  }

  const confirmDelete = () => {
    onDelete(task.id);
    setIsAlertOpen(false);
  }

  return (
    <>
    <Card 
        className={cn(
            "flex flex-col h-full transition-all duration-200 relative overflow-hidden", 
            task.completed ? 'bg-muted/50 text-muted-foreground' : 'bg-card'
        )}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onTouchStart={handleMouseDown}
        onTouchEnd={handleMouseUp}
        onClick={handleCardClick}
    >
      <CardHeader className="p-4 flex-grow">
        <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3 flex-1">
                 <Checkbox 
                    id={`task-${task.id}`} 
                    checked={task.completed} 
                    onCheckedChange={() => onToggleComplete(task.id)} 
                    className="mt-1"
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
            <CardContent className="px-4 pt-0 pb-4 space-y-2 text-xs text-muted-foreground">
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
            </CardContent>
      )}

      {/* Action Buttons Overlay */}
       <div className={cn("absolute inset-0 bg-card/70 backdrop-blur-sm flex items-center justify-center gap-4 transition-opacity duration-300",
        showActions ? "opacity-100" : "opacity-0 pointer-events-none"
      )}>
            <div className="flex flex-col items-center gap-2">
                <Button variant="outline" size="icon" className="h-12 w-12 rounded-full" onClick={handleEditClick}>
                    <Edit className="h-5 w-5" />
                </Button>
                <span className="text-xs font-medium text-foreground">Edit Task</span>
            </div>
            <div className="flex flex-col items-center gap-2">
                <Button variant="destructive" size="icon" className="h-12 w-12 rounded-full" onClick={handleDeleteClick}>
                    <Trash2 className="h-5 w-5" />
                </Button>
                 <span className="text-xs font-medium text-destructive">Delete Task</span>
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
