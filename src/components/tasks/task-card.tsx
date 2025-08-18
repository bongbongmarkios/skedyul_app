
'use client';

import { useRef } from 'react';
import { TaskItem } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Calendar, Book } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format, parseISO } from 'date-fns';

interface TaskCardProps {
    task: TaskItem;
    onToggleComplete: (id: string) => void;
    onLongPress: (task: TaskItem) => void;
}

const priorityColors = {
    'Low': 'bg-green-500',
    'Medium': 'bg-yellow-500',
    'High': 'bg-red-500',
};

export function TaskCard({ task, onToggleComplete, onLongPress }: TaskCardProps) {
  const longPressTimer = useRef<NodeJS.Timeout | null>(null);

  const handleMouseDown = () => {
    longPressTimer.current = setTimeout(() => {
        onLongPress(task);
    }, 500); // 500ms for long press
  };

  const handleMouseUp = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
    }
  };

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
    </Card>
    </>
  );
}
