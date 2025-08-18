
'use client';

import { ScheduleItem } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Clock, Edit, StickyNote, Trash2 } from 'lucide-react';
import { parse, format } from 'date-fns';

interface CalendarEventCardProps {
  event: ScheduleItem;
  onEdit: (event: ScheduleItem) => void;
  onDelete: (id: string) => void;
}

export function CalendarEventCard({ event, onEdit, onDelete }: CalendarEventCardProps) {

  const formatTime12h = (time: string) => {
    if (!time) return '';
    const date = parse(time, 'HH:mm', new Date());
    if (isNaN(date.getTime())) return time; // Fallback for invalid time
    return format(date, 'h:mm a');
  };

  return (
    <Card className="flex overflow-hidden transition-all hover:shadow-md">
        <div className="w-2 shrink-0" style={{ backgroundColor: event.color }} />
        <div className="p-3 flex-grow min-w-0">
            <div className="flex justify-between items-start gap-2">
                <div>
                    <h3 className="font-semibold break-words">{event.subject}</h3>
                    <p className="text-xs text-muted-foreground flex items-center gap-1.5 mt-1">
                        <Clock className="w-3 h-3" />
                        <span>{formatTime12h(event.startTime)} - {formatTime12h(event.endTime)}</span>
                    </p>
                </div>
                 <div className="flex-shrink-0 flex gap-1">
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onEdit(event)}>
                        <Edit className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => onDelete(event.id)}>
                        <Trash2 className="w-4 h-4" />
                    </Button>
                </div>
            </div>
             {event.notes && (
                <div className="text-xs text-muted-foreground flex items-start gap-1.5 mt-2 pt-2 border-t">
                    <StickyNote className="w-3 h-3 mt-0.5 shrink-0"/>
                    <p className="break-words">{event.notes}</p>
                </div>
            )}
        </div>
    </Card>
  );
}
