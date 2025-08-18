
'use client';

import { ScheduleItem } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Clock, Edit, StickyNote, Trash2, Check, Globe } from 'lucide-react';
import { parse, format, differenceInSeconds, isPast, isFuture } from 'date-fns';
import { useState, useEffect, useMemo, useRef } from 'react';
import { cn } from '@/lib/utils';


interface CalendarEventCardProps {
  event: ScheduleItem;
  onEdit: (event: ScheduleItem) => void;
  onDelete: (id: string) => void;
  onClick: () => void;
  onToggleComplete: (id: string) => void;
}

export function CalendarEventCard({ event, onEdit, onDelete, onClick, onToggleComplete }: CalendarEventCardProps) {
  const [progress, setProgress] = useState(0);
  const [isClient, setIsClient] = useState(false);
  const [progressColor, setProgressColor] = useState('hsl(var(--primary))');

  const longPressTimer = useRef<NodeJS.Timeout | null>(null);
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);
  const [isSwiped, setIsSwiped] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const isAllDay = event.startTime === '00:00' && event.endTime === '23:59';

  const { startTime, endTime } = useMemo(() => {
    if (!isClient || !event.date || isAllDay) return { startTime: null, endTime: null };
    
    const eventDateStr = `${event.date}T00:00:00`;
    const eventDate = new Date(eventDateStr);
    
    const start = parse(event.startTime, 'HH:mm', eventDate);
    const end = parse(event.endTime, 'HH:mm', eventDate);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return { startTime: null, endTime: null };
    }
    return { startTime: start, endTime: end };
  }, [event.date, event.startTime, event.endTime, isClient, isAllDay]);

  useEffect(() => {
    if (!startTime || !endTime || event.completed) {
      if(event.completed) {
        setProgress(100);
        setProgressColor('hsl(var(--primary))');
      }
      return;
    };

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
  }, [startTime, endTime, event.color, event.completed]);


  const formatTime12h = (time: string) => {
    if (!time) return '';
    const date = parse(time, 'HH:mm', new Date());
    if (isNaN(date.getTime())) return time; // Fallback for invalid time
    return format(date, 'h:mm a');
  };
  
  const safeProgress = Number.isNaN(progress) ? 0 : progress;

  const handlePressStart = (e: React.TouchEvent) => {
    touchStartX.current = e.targetTouches[0].clientX;
    touchEndX.current = e.targetTouches[0].clientX;
    longPressTimer.current = setTimeout(() => {
        const diff = touchEndX.current! - touchStartX.current!;
        if (Math.abs(diff) > 20) { // If there's some movement, check direction
            if (diff > 50) setIsSwiped(true); // Swiped right
            if (diff < -50) setIsSwiped(false); // Swiped left
        }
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
    touchStartX.current = null;
    touchEndX.current = null;
  };

  const handleCardClick = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('[data-action-area]')) {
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
    onDelete(event.id);
  }
  
  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleComplete(event.id);
  }

  return (
    <Card 
      className={cn(
        "flex overflow-hidden transition-all hover:shadow-md relative",
        event.completed ? "bg-muted/50" : "bg-card"
      )}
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
       <div className={cn("flex w-full h-full transition-transform duration-300", isSwiped && 'translate-x-[128px]')}>
          { !isAllDay && <div 
            className={cn(
              "absolute top-0 left-0 h-full transition-colors duration-500",
              event.completed && "opacity-50"
            )}
            style={{ width: `${safeProgress}%`, backgroundColor: progressColor }}
          />}
          <div className={cn("absolute w-2 shrink-0 h-full", event.completed && "opacity-50")} style={{ backgroundColor: event.color }} />
          <div className="p-3 pl-4 flex-grow min-w-0 relative z-10">
              <div className="flex justify-between items-start gap-2">
                  <div>
                      <h3 className={cn(
                        "font-semibold break-words", 
                        event.completed ? "text-muted-foreground line-through" : "text-card-foreground"
                      )}>{event.subject}</h3>
                      <p className={cn(
                        "text-xs flex items-center gap-1.5 mt-1",
                         event.completed ? "text-muted-foreground/80" : "text-card-foreground/80"
                      )}>
                          {isAllDay ? (
                            <>
                              <Globe className="w-3 h-3" />
                              <span>All Day</span>
                            </>
                          ) : (
                            <>
                              <Clock className="w-3 h-3" />
                              <span>{formatTime12h(event.startTime)} - {formatTime12h(event.endTime)}</span>
                            </>
                          )}
                      </p>
                  </div>
              </div>
              {event.notes && (
                  <div className={cn(
                    "text-xs flex items-start gap-1.5 mt-2 pt-2 border-t",
                    event.completed ? "text-muted-foreground/80 border-muted-foreground/20" : "text-card-foreground/80 border-card-foreground/20"
                  )}>
                      <StickyNote className="w-3 h-3 mt-0.5 shrink-0"/>
                      <p className="break-words">{event.notes}</p>
                  </div>
              )}
          </div>
        </div>
    </Card>
  );
}
