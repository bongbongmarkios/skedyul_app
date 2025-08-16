'use client';

import React, { useState, useMemo } from 'react';
import useLocalStorage from '@/hooks/use-local-storage';
import type { ScheduleItem } from '@/lib/types';
import { daysOfWeek } from '@/lib/types';
import { AddScheduleDialog } from './add-schedule-dialog';
import { ScheduleItemCard } from './schedule-item-card';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

const timeToMinutes = (time: string) => {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

const generateColor = (str: string) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const c = (hash & 0x00FFFFFF)
    .toString(16)
    .toUpperCase();
  return "#" + "00000".substring(0, 6 - c.length) + c;
};

export function TimetableView() {
  const [schedule, setSchedule] = useLocalStorage<ScheduleItem[]>('schedule', []);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ScheduleItem | null>(null);

  const timeSlots = useMemo(() => {
    return Array.from({ length: (22 - 7) * 2 + 1 }, (_, i) => {
      const hours = 7 + Math.floor(i / 2);
      const minutes = i % 2 === 0 ? '00' : '30';
      return `${String(hours).padStart(2, '0')}:${minutes}`;
    });
  }, []);

  const handleEdit = (item: ScheduleItem) => {
    setEditingItem(item);
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    setSchedule(schedule.filter((item) => item.id !== id));
  };
  
  const handleOpenAddDialog = () => {
    setEditingItem(null);
    setIsDialogOpen(true);
  };
  
  const subjectColors = useMemo(() => {
    const colors = new Map<string, string>();
    schedule.forEach(item => {
        if (!colors.has(item.subject)) {
            colors.set(item.subject, generateColor(item.subject));
        }
    });
    return colors;
  }, [schedule]);
  
  const getGridPosition = (item: ScheduleItem) => {
    const dayIndex = daysOfWeek.indexOf(item.day) + 2;
    const startTimeInMinutes = timeToMinutes(item.startTime);
    const endTimeInMinutes = timeToMinutes(item.endTime);
    const gridStartRow = (startTimeInMinutes - timeToMinutes(timeSlots[0])) / 30 + 1;
    const gridEndRow = (endTimeInMinutes - timeToMinutes(timeSlots[0])) / 30 + 1;
    
    return {
      gridColumn: dayIndex,
      gridRow: `${Math.max(1, Math.round(gridStartRow))} / ${Math.min(timeSlots.length + 1, Math.round(gridEndRow))}`,
    };
  }

  return (
    <div className="bg-card p-4 rounded-lg shadow-sm">
      <div className="flex justify-end mb-4">
        <Button onClick={handleOpenAddDialog}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Add Schedule Item
        </Button>
      </div>

      <div className="grid gap-1" style={{ gridTemplateColumns: '50px repeat(7, 1fr)', gridTemplateRows: `repeat(${timeSlots.length}, 40px)` }}>
        {/* Empty top-left cell */}
        <div />
        
        {/* Day headers */}
        {daysOfWeek.map((day) => (
          <div key={day} className="font-bold text-center text-sm text-muted-foreground p-2">
            {day}
          </div>
        ))}
        
        {/* Time slots and grid lines */}
        {timeSlots.map((time, index) => (
          <React.Fragment key={time}>
            <div className="text-xs text-muted-foreground text-right pr-2 -translate-y-2">
              {time.endsWith('00') && time}
            </div>
            <div className="col-span-7 border-t border-dashed" style={{gridColumn: '2 / 9', gridRow: index+1}} />
          </React.Fragment>
        ))}

        {/* Schedule items */}
        {schedule.map((item) => {
          const position = getGridPosition(item);
          return (
             <div key={item.id} style={{ gridColumn: position.gridColumn, gridRow: position.gridRow, zIndex: 10 }}>
              <ScheduleItemCard
                item={{...item, color: item.color || subjectColors.get(item.subject) || '#A080C0'}}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            </div>
          )
        })}
      </div>
      
      <AddScheduleDialog
        isOpen={isDialogOpen}
        setIsOpen={setIsDialogOpen}
        schedule={schedule}
        setSchedule={setSchedule}
        editingItem={editingItem}
        setEditingItem={setEditingItem}
      />
    </div>
  );
}
