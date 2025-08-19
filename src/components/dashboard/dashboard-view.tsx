
// src/components/dashboard/dashboard-view.tsx
'use client';

import { useState, useEffect } from 'react';
import useLocalStorage from '@/hooks/use-local-storage';
import { ScheduleItem, daysOfWeek } from '@/lib/types';
import { ScheduleItemCard } from '@/components/timetable/schedule-item-card';
import { getDay, parse, format, addDays, isToday, isTomorrow, isAfter, isPast } from 'date-fns';
import { Skeleton } from '../ui/skeleton';
import { Separator } from '../ui/separator';

export function DashboardView() {
  const [schedule, setSchedule] = useLocalStorage<ScheduleItem[]>('schedule', []);
  const [todayEvents, setTodayEvents] = useState<ScheduleItem[]>([]);
  const [tomorrowEvents, setTomorrowEvents] = useState<ScheduleItem[]>([]);
  const [upcomingEvents, setUpcomingEvents] = useState<ScheduleItem[]>([]);
  const [isClient, setIsClient] = useState(false);
  const [todayFormatted, setTodayFormatted] = useState('');
  const [tomorrowFormatted, setTomorrowFormatted] = useState('');

  // These are client-side only operations
  useEffect(() => {
    setIsClient(true);
  }, []);
  
  useEffect(() => {
    if (!isClient) return;

    const now = new Date();
    setTodayFormatted(format(now, 'eeee, MMMM do'));
    setTomorrowFormatted(format(addDays(now, 1), 'eeee, MMMM do'));
    
    const currentDayIndex = getDay(now); // Sunday is 0, Monday is 1...
    const currentDayName = daysOfWeek[(currentDayIndex + 6) % 7]; // Adjust to match our daysOfWeek array (Monday starts)

    const today = schedule
      .filter(item => {
        if (item.date || item.day !== currentDayName) {
            return false;
        }
        const endTime = parse(item.endTime, 'HH:mm', now);
        return !isPast(endTime);
      })
      .sort((a, b) => a.startTime.localeCompare(b.startTime));

    const tomorrowDayIndex = (currentDayIndex + 1) % 7;
    const tomorrowDayName = daysOfWeek[(tomorrowDayIndex + 6) % 7];
    const tomorrow = schedule
      .filter(item => !item.date && item.day === tomorrowDayName)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));

    const upcomingDays: ScheduleItem['day'][] = [];
    for (let i = 2; i < 7; i++) {
        const dayIndex = (currentDayIndex + i) % 7;
        upcomingDays.push(daysOfWeek[(dayIndex + 6) % 7]);
    }
    
    const upcoming = schedule
        .filter(item => !item.date && upcomingDays.includes(item.day))
        .sort((a, b) => {
            const dayComparison = daysOfWeek.indexOf(a.day) - daysOfWeek.indexOf(b.day);
            if (dayComparison !== 0) return dayComparison;
            return a.startTime.localeCompare(b.startTime);
        });

    setTodayEvents(today);
    setTomorrowEvents(tomorrow);
    setUpcomingEvents(upcoming);

  }, [schedule, isClient]);


  const handleDelete = (id: string) => {
    setSchedule(schedule.filter((item) => item.id !== id));
  };
  
  // We won't implement edit here as it requires dialogs and state management that belongs in the timetable view.
  const handleEdit = (item: ScheduleItem) => {
    // For now, we can just log this. A full implementation would open the edit dialog.
    console.log("Editing is best done from the Timetable view.", item);
  };

  const renderEventList = (events: ScheduleItem[], title: string, subtitle: string) => (
    <div className="space-y-4">
      <div className="px-1">
        <h2 className="text-xl font-bold">{title}</h2>
        <div className="text-sm text-muted-foreground">{isClient ? subtitle : <Skeleton className="h-4 w-32" />}</div>
      </div>
      <div className="grid gap-4">
        {isClient ? (
          events.length > 0 ? (
            events.map(item => (
              <ScheduleItemCard key={item.id} item={item} onDelete={handleDelete} onEdit={handleEdit} />
            ))
          ) : (
            <p className="text-sm text-muted-foreground px-1">No events scheduled.</p>
          )
        ) : (
            <div className="space-y-4">
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-24 w-full" />
            </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {renderEventList(todayEvents, 'Today', todayFormatted)}
      <Separator />
      {renderEventList(tomorrowEvents, 'Tomorrow', tomorrowFormatted)}
      <Separator />
      {renderEventList(upcomingEvents, 'Upcoming this week', 'The rest of your scheduled events.')}
    </div>
  );
}
