'use client';

import type { ScheduleItem } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Edit, Trash2, Clock, StickyNote, User, MapPin, Info, BookOpen } from 'lucide-react';

interface ScheduleItemCardProps {
  item: ScheduleItem;
  onEdit: (item: ScheduleItem) => void;
  onDelete: (id: string) => void;
}

export function ScheduleItemCard({ item, onEdit, onDelete }: ScheduleItemCardProps) {
  return (
    <div
      className="p-3 rounded-lg flex flex-col h-full text-white shadow-md hover:shadow-lg transition-shadow duration-300"
      style={{ backgroundColor: item.color }}
    >
      <div className="flex-grow space-y-1.5">
        <h3 className="font-bold text-base truncate">{item.subject}</h3>
        {item.details && (
           <p className="text-xs flex items-center gap-1.5 opacity-90">
            <Info className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{item.details}</span>
          </p>
        )}
        <p className="text-xs flex items-center gap-1.5 opacity-90">
          <Clock className="w-3.5 h-3.5 shrink-0" />
          {item.startTime} - {item.endTime}
        </p>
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
      <div className="flex justify-end gap-1 mt-2">
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 text-white hover:bg-white/20"
          onClick={() => onEdit(item)}
        >
          <Edit className="h-4 w-4" />
          <span className="sr-only">Edit</span>
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 text-white hover:bg-white/20"
          onClick={() => onDelete(item.id)}
        >
          <Trash2 className="h-4 w-4" />
          <span className="sr-only">Delete</span>
        </Button>
      </div>
    </div>
  );
}
