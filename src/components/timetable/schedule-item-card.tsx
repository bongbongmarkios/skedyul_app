
'use client';

import { useState, useEffect } from 'react';
import type { ScheduleItem } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Edit, Trash2, Clock, StickyNote, User, MapPin, Info, BookOpen, ChevronDown, Hourglass, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { differenceInMinutes, parse, format, differenceInSeconds, isPast } from 'date-fns';

interface ScheduleItemCardProps {
  item: ScheduleItem;
  onEdit: (item: ScheduleItem) => void;
  onDelete: (id: string) => void;
}

const formatDuration = (minutes: number) => {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    let result = '';
    if (h > 0) result += `${h}h `;
    if (m > 0) result += `${m}m`;
    return result.trim();
}

const formatCountdown = (seconds: number) => {
    if (seconds < 0) return 'In Progress';
    const h = Math.floor(seconds / 3600).toString().padStart(2, '0');
    const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${h}:${m}:${s}`;
}


export function ScheduleItemCard({ item, onEdit, onDelete }: ScheduleItemCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [countdown, setCountdown] = useState('');
  const [isDone, setIsDone] = useState(false);

  useEffect(() => {
    const now = new Date();
    // We have to set a date, so we use today. This is fine because we only care about time diffs.
    const startTime = parse(item.startTime, 'HH:mm', now);
    const endTime = parse(item.endTime, 'HH:mm', now);

    // This is a client-side only check
    if (isPast(endTime)) {
        setIsDone(true);
        setCountdown('Done');
        return;
    }

    const timer = setInterval(() => {
        const currentTime = new Date();
        if (isPast(endTime)) {
            setIsDone(true);
            setCountdown('Done');
            clearInterval(timer);
            return;
        }
        const secondsUntilStart = differenceInSeconds(startTime, currentTime);
        setCountdown(formatCountdown(secondsUntilStart));
    }, 1000);

    return () => clearInterval(timer);
  }, [item.startTime, item.endTime]);


  const handleEditClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onEdit(item);
  };
  
  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete(item.id);
  };

  const durationMinutes = differenceInMinutes(
    parse(item.endTime, 'HH:mm', new Date()),
    parse(item.startTime, 'HH:mm', new Date())
  );

  return (
    <div
      className="rounded-lg flex text-white shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden"
      style={{ backgroundColor: item.color }}
    >
        <div className="p-2 w-20 flex flex-col items-center justify-center text-center bg-black bg-opacity-20 shrink-0">
            <p className="text-xs opacity-80">Duration</p>
            <p className="font-bold text-base mb-1">{formatDuration(durationMinutes)}</p>
            <div className="w-full h-px bg-white/30 my-1"></div>
            <p className="text-xs opacity-80">Starts In</p>
            {isDone ? (
                 <div className="flex items-center gap-1 font-semibold text-xs">
                    <CheckCircle className="w-3.5 h-3.5"/>
                    <span>Done</span>
                </div>
            ) : (
                <p className="font-mono font-semibold text-xs tracking-tighter">{countdown}</p>
            )}
        </div>
        <div
            className="p-3 flex flex-col h-full flex-grow cursor-pointer min-w-0"
            onClick={() => setIsExpanded(!isExpanded)}
        >
            <div className="flex-grow space-y-1">
                <div className="flex justify-between items-start">
                    <h3 className="font-bold text-base truncate pr-2">{item.subject}</h3>
                    <ChevronDown className={cn("w-5 h-5 shrink-0 transition-transform duration-300", isExpanded && "rotate-180")} />
                </div>
                <p className="text-xs flex items-center gap-1.5 opacity-90">
                <Clock className="w-3.5 h-3.5 shrink-0" />
                {item.startTime} - {item.endTime}
                </p>

                {isExpanded && (
                <div className="space-y-1.5 pt-2">
                    {item.details && (
                    <p className="text-xs flex items-center gap-1.5 opacity-90">
                        <Info className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{item.details}</span>
                    </p>
                    )}
                    <p className="text-xs flex items-center gap-1.5 opacity-90">
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{item.room}</span>
                    </p>
                    <p className="text-xs flex items-center gap-1.5 opacity-90">
                    <User className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{item.teacher}</span>
                    </p>
                    <p className="text-xs flex items-center gap-1.5 opacity-90">
                        <BookOpen className="w-3.5 h-3.5 shrink-0" />
                        <span>{item.semester} Semester</span>
                    </p>
                    {item.notes && (
                    <p className="text-xs flex items-start gap-1.5 opacity-90 mt-2">
                        <StickyNote className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                        <span className="break-words">{item.notes}</span>
                    </p>
                    )}
                </div>
                )}
            </div>

            <div className={cn("flex justify-end gap-1 mt-2 transition-all", isExpanded ? "opacity-100 h-auto" : "opacity-0 h-0 overflow-hidden")}>
                <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-white hover:bg-white/20"
                onClick={handleEditClick}
                >
                <Edit className="h-4 w-4" />
                <span className="sr-only">Edit</span>
                </Button>
                <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-white hover:bg-white/20"
                onClick={handleDeleteClick}
                >
                <Trash2 className="h-4 w-4" />
                <span className="sr-only">Delete</span>
                </Button>
            </div>
        </div>
    </div>
  );
}
