
'use client';

import * as React from "react"
import { Calendar } from "@/components/ui/calendar"
import { Card } from "@/components/ui/card";

export default function CalendarPage() {
  const [date, setDate] = React.useState<Date | undefined>(new Date())

  return (
    <div className="flex flex-col h-full">
      <header className="p-4 border-b">
        <h1 className="text-2xl font-bold font-headline">Calendar</h1>
        <p className="text-muted-foreground">Your calendar view.</p>
      </header>
      <main className="flex-1 p-4 overflow-auto flex items-center justify-center">
        <Card>
            <Calendar
            mode="single"
            selected={date}
            onSelect={setDate}
            />
        </Card>
      </main>
    </div>
  );
}
