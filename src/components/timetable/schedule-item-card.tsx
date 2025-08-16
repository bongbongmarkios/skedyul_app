'use client';

import type { ScheduleItem } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Edit, Trash2, Clock, StickyNote } from 'lucide-react';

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
      <div className="flex-grow">
        <h3 className="font-bold text-sm truncate">{item.subject}</h3>
        <p className="text-xs flex items-center gap-1 opacity-90">
          <Clock className="w-3 h-3" />
          {item.startTime} - {item.endTime}
        </p>
        {item.notes && (
           <p className="text-xs flex items-start gap-1 opacity-90 mt-2">
            <StickyNote className="w-3 h-3 mt-0.5 shrink-0" />
            <span className="break-words">{item.notes}</span>
          </p>
        )}
      </div>
      <div className="flex justify-end gap-1 mt-2">
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6 text-white hover:bg-white/20"
          onClick={() => onEdit(item)}
        >
          <Edit className="h-3 w-3" />
          <span className="sr-only">Edit</span>
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6 text-white hover:bg-white/20"
          onClick={() => onDelete(item.id)}
        >
          <Trash2 className="h-3 w-3" />
          <span className="sr-only">Delete</span>
        </Button>
      </div>
    </div>
  );
}
