
'use client';

import * as React from 'react';
import { addDays, format, getDay, isSameDay } from 'date-fns';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScheduleItemCard } from '@/components/timetable/schedule-item-card';
import useLocalStorage from '@/hooks/use-local-storage';
import { ScheduleItem, daysOfWeek } from '@/lib/types';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function CalendarPage() {
  const [date, setDate] = React.useState<Date | undefined>(new Date());
  const [schedule, setSchedule] = useLocalStorage<ScheduleItem[]>('schedule', []);
  const [selectedDayEvents, setSelectedDayEvents] = React.useState<ScheduleItem[]>([]);
  const [isClient, setIsClient] = React.useState(false);

  React.useEffect(() => {
    setIsClient(true);
  }, []);

  React.useEffect(() => {
    if (!date) {
      setSelectedDayEvents([]);
      return;
    }

    const dayName = daysOfWeek[(getDay(date) + 6) % 7];
    const events = schedule
      .filter((item) => item.day === dayName)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
    setSelectedDayEvents(events);
  }, [date, schedule]);

  const handleDelete = (id: string) => {
    setSchedule(schedule.filter((item) => item.id !== id));
  };
  
  const handleEdit = (item: ScheduleItem) => {
    console.log("Editing is best done from the Timetable view.", item);
  };
  
  if (!isClient) {
    return (
        <div className="flex flex-col h-full">
            <header className="p-4 border-b">
                <h1 className="text-2xl font-bold font-headline">Calendar</h1>
                <p className="text-muted-foreground">Your calendar view.</p>
            </header>
            <main className="flex-1 p-4 overflow-auto flex items-center justify-center">
                <p>Loading Calendar...</p>
            </main>
        </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      <header className="p-4 border-b">
        <h1 className="text-2xl font-bold font-headline">Calendar</h1>
        <p className="text-muted-foreground">Your calendar view.</p>
      </header>
      <main className="flex-1 overflow-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 p-4 h-full">
            <div className="flex items-center justify-center">
                <Calendar
                    mode="single"
                    selected={date}
                    onSelect={setDate}
                    className="rounded-md border w-auto"
                />
            </div>
            <Card className="flex flex-col">
                <CardHeader>
                    <CardTitle>
                        Events for {date ? format(date, 'PPP') : '...'}
                    </CardTitle>
                </CardHeader>
                <CardContent className="flex-grow overflow-hidden">
                    <ScrollArea className="h-full">
                        <div className="space-y-4 pr-6">
                        {selectedDayEvents.length > 0 ? (
                            selectedDayEvents.map(item => (
                                <ScheduleItemCard key={item.id} item={item} onDelete={handleDelete} onEdit={handleEdit} />
                            ))
                        ) : (
                            <p className="text-sm text-muted-foreground">No events scheduled for this day.</p>
                        )}
                        </div>
                    </ScrollArea>
                </CardContent>
            </Card>
        </div>
      </main>
    </div>
  );
}
