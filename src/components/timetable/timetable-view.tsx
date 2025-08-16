// src/components/timetable/timetable-view.tsx
'use client';

import { useState, useMemo, useEffect } from 'react';
import useLocalStorage from '@/hooks/use-local-storage';
import type { ScheduleItem } from '@/lib/types';
import { daysOfWeek } from '@/lib/types';
import { AddScheduleDialog } from './add-schedule-dialog';
import { ScheduleItemCard } from './schedule-item-card';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';
import { format, getDay } from 'date-fns';
import { cn } from '@/lib/utils';
import { ScrollArea } from '../ui/scroll-area';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useIsMobile } from '@/hooks/use-mobile';


export function TimetableView() {
  const [schedule, setSchedule] = useLocalStorage<ScheduleItem[]>('schedule', []);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ScheduleItem | null>(null);
  const isMobile = useIsMobile();
  
  const [selectedDay, setSelectedDay] = useState<ScheduleItem['day']>(() => {
    const todayIndex = (getDay(new Date()) + 6) % 7; // Monday is 0
    return daysOfWeek[todayIndex];
  });
  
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

  const filteredSchedule = useMemo(() => {
    return schedule
      .filter(item => item.day === selectedDay)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  }, [schedule, selectedDay]);

  return (
    <div className="bg-card p-2 sm:p-4 rounded-lg shadow-sm flex flex-col h-full">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-4">
        
        {isMobile ? (
          <div className="w-full px-2">
            <Select onValueChange={(value: ScheduleItem['day']) => setSelectedDay(value)} defaultValue={selectedDay}>
              <SelectTrigger>
                <SelectValue placeholder="Select a day" />
              </SelectTrigger>
              <SelectContent>
                {daysOfWeek.map(day => (
                  <SelectItem key={day} value={day}>{day}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ) : (
          <div className="flex items-center gap-2 overflow-x-auto pb-2">
              {daysOfWeek.map((day) => (
                  <Button 
                      key={day} 
                      variant={selectedDay === day ? 'default' : 'outline'}
                      onClick={() => setSelectedDay(day)}
                      className="shrink-0"
                  >
                      {day}
                  </Button>
              ))}
          </div>
        )}

        <Button onClick={handleOpenAddDialog} className="w-full sm:w-auto shrink-0">
          <PlusCircle className="mr-2 h-4 w-4" />
          Add Item
        </Button>
      </div>

      <ScrollArea className="flex-1">
        <div className="h-full px-2 sm:px-0">
            {filteredSchedule.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredSchedule.map((item) => (
                        <ScheduleItemCard 
                            key={item.id} 
                            item={item} 
                            onEdit={handleEdit} 
                            onDelete={handleDelete} 
                        />
                    ))}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground p-8">
                    <p className="text-lg font-semibold">No events scheduled for {selectedDay}.</p>
                    <p>Click "Add Item" to add a new event to your schedule.</p>
                </div>
            )}
        </div>
      </ScrollArea>
      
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
