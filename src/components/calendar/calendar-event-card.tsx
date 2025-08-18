
'use client';

import { ScheduleItem } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Clock, Edit, StickyNote, Trash2 } from 'lucide-react';
import { parse, format, differenceInSeconds, isPast, isFuture } from 'date-fns';
import { useState, useEffect, useMemo } from 'react';
import { cn } from '@/lib/utils';


interface CalendarEventCardProps {
  event: ScheduleItem;
  onEdit: (event: ScheduleItem) => void;
  onDelete: (id: string) => void;
}

export function CalendarEventCard({ event, onEdit, onDelete }: CalendarEventCardProps) {
  const [progress, setProgress] = useState(0);
  const [isClient, setIsClient] = useState(false);
  const [progressColor, setProgressColor] = useState('hsl(var(--primary))');

  useEffect(() => {
    setIsClient(true);
  }, []);

  const { startTime, endTime } = useMemo(() => {
    if (!isClient || !event.date) return { startTime: null, endTime: null };
    
    const eventDateStr = `${event.date}T00:00:00`;
    const eventDate = new Date(eventDateStr);
    
    const start = parse(event.startTime, 'HH:mm', eventDate);
    const end = parse(event.endTime, 'HH:mm', eventDate);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return { startTime: null, endTime: null };
    }
    return { startTime: start, endTime: end };
  }, [event.date, event.startTime, event.endTime, isClient]);

  useEffect(() => {
    if (!startTime || !endTime) return;

    const timer = setInterval(() => {
      const now = new Date();

      if (isFuture(startTime)) {
        setProgress(0);
        setProgressColor('#81C784'); // Green for upcoming
      } else if (isPast(endTime)) {
        setProgress(100);
        setProgressColor('hsl(var(--destructive))'); // Red for done
        clearInterval(timer);
      } else { // In progress
        const totalDurationSecs = differenceInSeconds(endTime, startTime);
        const secondsSinceStart = differenceInSeconds(now, startTime);
        const elapsedPercentage = totalDurationSecs > 0 
            ? Math.min(100, (secondsSinceStart / totalDurationSecs) * 100) 
            : 0;
        setProgress(elapsedPercentage);
        setProgressColor(event.color || 'hsl(var(--primary))');
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [startTime, endTime, event.color]);


  const formatTime12h = (time: string) => {
    if (!time) return '';
    const date = parse(time, 'HH:mm', new Date());
    if (isNaN(date.getTime())) return time; // Fallback for invalid time
    return format(date, 'h:mm a');
  };
  
  const safeProgress = Number.isNaN(progress) ? 0 : progress;


  return (
    <Card className="flex overflow-hidden transition-all hover:shadow-md relative bg-card">
        <div 
          className="absolute top-0 left-0 h-full transition-colors duration-500"
          style={{ width: `${safeProgress}%`, backgroundColor: progressColor }}
        />
        <div className="absolute w-2 shrink-0 h-full" style={{ backgroundColor: event.color }} />
        <div className="p-3 pl-4 flex-grow min-w-0 relative z-10">
            <div className="flex justify-between items-start gap-2">
                <div>
                    <h3 className="font-semibold break-words text-card-foreground">{event.subject}</h3>
                    <p className="text-xs text-card-foreground/80 flex items-center gap-1.5 mt-1">
                        <Clock className="w-3 h-3" />
                        <span>{formatTime12h(event.startTime)} - {formatTime12h(event.endTime)}</span>
                    </p>
                </div>
                 <div className="flex-shrink-0 flex gap-1">
                    <Button variant="ghost" size="icon" className="h-7 w-7 text-card-foreground/80 hover:text-card-foreground hover:bg-black/10 dark:hover:bg-white/10" onClick={() => onEdit(event)}>
                        <Edit className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive/80 hover:text-destructive hover:bg-destructive/10" onClick={() => onDelete(event.id)}>
                        <Trash2 className="w-4 h-4" />
                    </Button>
                </div>
            </div>
             {event.notes && (
                <div className="text-xs text-card-foreground/80 flex items-start gap-1.5 mt-2 pt-2 border-t border-card-foreground/20">
                    <StickyNote className="w-3 h-3 mt-0.5 shrink-0"/>
                    <p className="break-words">{event.notes}</p>
                </div>
            )}
        </div>
    </Card>
  );
}
