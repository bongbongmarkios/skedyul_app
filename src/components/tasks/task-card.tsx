
'use client';

import { useRef, useState } from 'react';
import { TaskItem } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, Book, Edit, Trash2, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format, parseISO } from 'date-fns';
import { Button } from '../ui/button';

interface TaskCardProps {
    task: TaskItem;
    onToggleComplete: (id: string) => void;
    onEdit: (task: TaskItem) => void;
    onDelete: (id: string) => void;
}

const priorityColors: { [key in TaskItem['priority']]: string } = {
    'Low': 'bg-yellow-500',
    'Medium': 'bg-green-500',
    'High': 'bg-red-500',
};

const isColorLight = (hexColor?: string): boolean => {
    if (!hexColor) return false;
    const color = hexColor.startsWith('#') ? hexColor.substring(1) : hexColor;
    if (color.length < 6) return false;
    const r = parseInt(color.substring(0, 2), 16);
    const g = parseInt(color.substring(2, 4), 16);
    const b = parseInt(color.substring(4, 6), 16);
    // Using the WCAG luminance formula
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b);
    return luminance > 186; // Threshold for light color
};


export function TaskCard({ task, onToggleComplete, onEdit, onDelete }: TaskCardProps) {
  const [isSwiped, setIsSwiped] = useState(false);
  const [showCompleteButton, setShowCompleteButton] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);
  const longPressTimer = useRef<NodeJS.Timeout | null>(null);
  const textColorIsDark = isColorLight(task.color);

  const handlePressStart = (e: React.TouchEvent) => {
    touchStartX.current = e.targetTouches[0].clientX;
    touchEndX.current = e.targetTouches[0].clientX;
    longPressTimer.current = setTimeout(() => {
        // Long press detected
        setShowCompleteButton(true);
        longPressTimer.current = null; // Clear timer ref
    }, 500); // 500ms for long press
  };

  const handlePressMove = (e: React.TouchEvent) => {
    if (longPressTimer.current) {
        clearTimeout(longPressTimer.current);
        longPressTimer.current = null;
    }
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const handlePressEnd = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
      // It's a tap or a short press, not a long press
      if (touchStartX.current && touchEndX.current) {
        const diff = touchEndX.current - touchStartX.current;
        if (Math.abs(diff) < 10) { // It's a tap
            if (!isSwiped) {
              onEdit(task);
            }
        } else if (diff < -50) { // Swiped left
            onToggleComplete(task.id);
        } else if (diff > 50) { // Swiped right
            setIsSwiped(true);
        }
      }
    } else {
        // This means long press was already triggered
        // or it was a swipe. We can reset swipe state here if needed
        setTimeout(() => {
            if (showCompleteButton) setShowCompleteButton(false);
            if (isSwiped) setIsSwiped(false);
        }, 200);
    }
    touchStartX.current = null;
    touchEndX.current = null;
  };
  
  const handleCardClick = (e: React.MouseEvent) => {
    if (showCompleteButton || (e.target as HTMLElement).closest('[data-action-area]')) {
        return;
    }
     if(isSwiped) {
      e.stopPropagation();
      e.preventDefault();
      setIsSwiped(false);
    } else {
        onEdit(task);
    }
  }

  const handleDelete = (e: React.MouseEvent | React.TouchEvent) => {
    e.stopPropagation();
    onDelete(task.id);
  }

  const handleCompleteClick = (e: React.MouseEvent | React.TouchEvent) => {
    e.stopPropagation();
    onToggleComplete(task.id);
    setShowCompleteButton(false);
  }


  return (
    <Card 
        className={cn(
            "h-full transition-all duration-200 relative overflow-hidden",
            !task.completed && (textColorIsDark ? "text-slate-800" : "text-white"),
        )}
        style={{ backgroundColor: task.completed ? undefined : 'hsl(var(--card))' }}
        onTouchStart={handlePressStart}
        onTouchMove={handlePressMove}
        onTouchEnd={handlePressEnd}
        onClick={handleCardClick}
    >
      <div 
        data-action-area
        className="absolute top-0 left-0 h-full flex items-center justify-center transition-transform duration-300 z-20"
        style={{ transform: isSwiped ? 'translateX(0%)' : 'translateX(-100%)' }}
      >
        <Button variant="destructive" size="icon" className="w-16 h-full rounded-none" onClick={handleDelete}>
            <Trash2 className="w-5 h-5"/>
        </Button>
      </div>

      <div
        className={cn(
            "w-full h-full bg-card transition-transform duration-300 relative z-10",
            task.completed ? 'bg-muted/50 text-muted-foreground' : 'bg-transparent',
            isSwiped && 'translate-x-[64px]'
        )}
        style={{ backgroundColor: task.completed ? undefined : task.color }}
      >
        <div className="flex flex-col h-full">
          <CardHeader className="p-4 flex-grow">
            <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 flex-1">
                    <div className="flex-1">
                        <CardTitle className={cn("text-base", task.completed && "line-through")}>{task.title}</CardTitle>
                        {task.description && <CardDescription className={cn("mt-1 text-xs", task.completed && "line-through", textColorIsDark ? "text-black/80" : "text-white/80" )}>{task.description}</CardDescription>}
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
                <CardContent className={cn("px-4 pt-0 pb-4 space-y-2 text-xs", textColorIsDark ? "text-black/80" : "text-white/80")}>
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
        </div>
      </div>
      {showCompleteButton && !task.completed && (
        <div 
            data-action-area
            className="absolute inset-0 bg-black/50 flex items-center justify-center z-30"
            onClick={handleCompleteClick}
        >
            <CheckCircle className="w-16 h-16 text-white" />
        </div>
      )}
    </Card>
  );
}
