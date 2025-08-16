'use client';

import { useState } from 'react';
import type { ScheduleItem } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Edit, Trash2, Clock, StickyNote, User, MapPin, Info, BookOpen, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ScheduleItemCardProps {
  item: ScheduleItem;
  onEdit: (item: ScheduleItem) => void;
  onDelete: (id: string) => void;
}

export function ScheduleItemCard({ item, onEdit, onDelete }: ScheduleItemCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  
  const handleEditClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onEdit(item);
  };
  
  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete(item.id);
  };

  return (
    <div
      className="p-3 rounded-lg flex flex-col h-full text-white shadow-md hover:shadow-lg transition-all duration-300 cursor-pointer"
      style={{ backgroundColor: item.color }}
      onClick={() => setIsExpanded(!isExpanded)}
    >
      <div className="flex-grow space-y-1.5">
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
  );
}