
'use client';

import { useRef, useState } from 'react';
import { TaskItem } from '@/lib/types';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Book, Edit, Trash2, Circle, Check } from 'lucide-react';
import { Button } from '../ui/button';

interface CalendarTaskItemCardProps {
    task: TaskItem;
    onToggleComplete: (id: string) => void;
    onEdit: (task: TaskItem) => void;
    onDelete: (id: string) => void;
    onClick: () => void;
}

const priorityColors: { [key in TaskItem['priority']]: string } = {
    'Low': 'bg-yellow-500',
    'Medium': 'bg-green-500',
    'High': 'bg-red-500',
};

const FilledCircle = (props: React.SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <circle cx="12" cy="12" r="10" />
    </svg>
);

export function CalendarTaskItemCard({ task, onToggleComplete, onEdit, onDelete, onClick }: CalendarTaskItemCardProps) {
  const longPressTimer = useRef<NodeJS.Timeout | null>(null);
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);
  const [isSwiped, setIsSwiped] = useState(false);
  
  const handlePressStart = (e: React.TouchEvent) => {
    touchStartX.current = e.targetTouches[0].clientX;
    touchEndX.current = e.targetTouches[0].clientX;
    longPressTimer.current = setTimeout(() => {
        setIsSwiped(true);
    }, 300); // 300ms for long press
  };

  const handlePressMove = (e: React.TouchEvent) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const handlePressEnd = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
    }
    if (touchStartX.current && touchEndX.current) {
        const diff = touchEndX.current - touchStartX.current;
        if (diff > 50) { // Swiped right
            setIsSwiped(true);
        } else if (diff < -50) { // Swiped left
            setIsSwiped(false);
        }
    }
  };
  
  const handleCardClick = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('[data-action-area]') || (e.target as HTMLElement).closest('[data-checkbox-area]') ) {
        return;
    }
    if(isSwiped) {
      e.stopPropagation();
      e.preventDefault();
      setIsSwiped(false);
    } else {
        onClick();
    }
  }

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete(task.id);
  }

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleComplete(task.id);
  }

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    onEdit(task);
  }

  return (
     <Card 
        className="relative overflow-hidden transition-all duration-200"
        onTouchStart={handlePressStart}
        onTouchMove={handlePressMove}
        onTouchEnd={handlePressEnd}
        onClick={handleCardClick}
    >
      <div 
        data-action-area
        className="absolute top-0 left-0 h-full flex items-center justify-center transition-transform duration-300"
        style={{ transform: isSwiped ? 'translateX(0)' : `translateX(calc(-100% - 1px))` }}
      >
        <Button variant="default" size="icon" className="w-16 h-full rounded-none bg-blue-500 hover:bg-blue-600" onClick={handleToggle}>
            <Check className="w-5 h-5"/>
        </Button>
        <Button variant="destructive" size="icon" className="w-16 h-full rounded-none" onClick={handleDelete}>
            <Trash2 className="w-5 h-5"/>
        </Button>
      </div>
      <div className={cn(
        "flex items-center p-3 transition-transform duration-300 w-full h-full", 
        task.completed ? 'bg-muted/50 text-muted-foreground' : 'bg-card',
        isSwiped && 'translate-x-[128px]'
       )}>
          <div data-checkbox-area className="flex items-center space-x-3 flex-shrink-0 pr-2" onClick={(e) => { e.stopPropagation(); onToggleComplete(task.id); }}>
              {task.completed ? (
                  <FilledCircle className="w-5 h-5 text-primary" />
              ) : (
                  <Circle className="w-5 h-5 text-muted-foreground" />
              )}
          </div>
          <div className="flex-grow mx-1 min-w-0">
              <p className={cn("font-semibold break-words", task.completed && "line-through")}>
                  {task.title}
              </p>
              {task.subject && (
                  <div className="flex items-center text-xs text-muted-foreground mt-1">
                      <Book className="mr-1.5 h-3 w-3" />
                      <span>{task.subject}</span>
                  </div>
              )}
          </div>
          <div className="flex-shrink-0">
              <Badge variant={task.completed ? 'outline' : 'default'} className={cn(
                  !task.completed && priorityColors[task.priority],
                  !task.completed && 'text-white'
              )}>
                  {task.priority}
              </Badge>
          </div>
      </div>
    </Card>
  );
}
