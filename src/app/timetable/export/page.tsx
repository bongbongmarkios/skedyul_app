
'use client';

import { useEffect, useState, useMemo } from 'react';
import useLocalStorage from '@/hooks/use-local-storage';
import { ScheduleItem, daysOfWeek } from '@/lib/types';
import { UserProfile } from '@/app/profile/page';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Printer, Download, Plus } from 'lucide-react';
import { format } from 'date-fns';
import { useSearchParams } from 'next/navigation';
import { cn } from '@/lib/utils';

const timeSlots = [
  '07:00 AM', '07:30 AM', '08:00 AM', '08:30 AM', '09:00 AM', '09:30 AM',
  '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12:00 PM', '12:30 PM',
  '01:00 PM', '01:30 PM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM',
  '04:00 PM', '04:30 PM', '05:00 PM', '05:30 PM',
  '06:00 PM', '06:30 PM', '07:00 PM', '07:30 PM', '08:00 PM', '08:30 PM', '09:00 PM'
];

const parseTime = (time: string) => {
    const [hour, minute] = time.split(':').map(Number);
    return hour * 60 + minute;
};

export default function ExportPage() {
  const [schedule] = useLocalStorage<ScheduleItem[]>('schedule', []);
  const [profile] = useLocalStorage<UserProfile>('userProfile', {
    name: 'Alex Doe',
    program: 'B.S. in Computer Science',
    year: '1st',
    section: 'A-1',
    school: 'University of Skedyul',
    email: 'alex.doe@skedyul.app',
    phone: '(123) 456-7890',
    location: 'San Francisco, CA',
  });
  const [isClient, setIsClient] = useState(false);
  const [isFabOpen, setIsFabOpen] = useState(false);
  const searchParams = useSearchParams();

  useEffect(() => {
    setIsClient(true);
  }, []);

  const uniqueSubjects = useMemo(() => {
    if (!isClient) return [];
    const subjects = schedule
      .filter(item => !item.date)
      .reduce((acc, item) => {
        if (!acc.find(s => s.subject === item.subject)) {
          acc.push(item);
        }
        return acc;
      }, [] as ScheduleItem[]);
    return subjects;
  }, [schedule, isClient]);
  
  const getGridPosition = (item: ScheduleItem) => {
    const startMinutes = parseTime(item.startTime);
    const endMinutes = parseTime(item.endTime);
    
    // Each 30-min slot is one grid row. Time starts at 7:00 AM.
    const startRow = Math.floor((startMinutes - (7 * 60)) / 30) + 2; 
    const durationRows = Math.ceil((endMinutes - startMinutes) / 30);
    
    const dayIndex = daysOfWeek.indexOf(item.day);
    if (dayIndex === -1) return {};

    return {
        gridColumnStart: dayIndex + 2,
        gridRowStart: startRow,
        gridRowEnd: startRow + durationRows,
    };
  };

  if (!isClient) {
    return <div className="p-8 text-center">Loading preview...</div>;
  }
  
  const handlePrint = () => {
    window.print();
    setIsFabOpen(false);
  }

  return (
    <div className="bg-white text-black p-4 sm:p-8 font-sans">
        <style jsx global>{`
            @media print {
                body {
                    -webkit-print-color-adjust: exact;
                    print-color-adjust: exact;
                }
                .print-hidden {
                    display: none;
                }
            }
        `}</style>
      <div className="max-w-4xl mx-auto">
        <header className="flex justify-center items-center text-center mb-4">
          <div className="flex items-center gap-4">
            <Image src="https://placehold.co/80x80.png" alt="University Logo" width={80} height={80} data-ai-hint="university logo"/>
            <div>
              <h1 className="font-bold text-xl">University of Antique</h1>
              <p className="text-sm">OFFICE OF THE REGISTRAR</p>
              <p className="text-xs">Sibalom, Antique</p>
              <p className="text-xs">*Website: antiquespride.edu.ph *Email Address: ua@antiquespride.edu.ph</p>
            </div>
          </div>
        </header>

        <div className="text-center my-4">
          <h2 className="font-bold text-lg">STUDENT CLASS SCHEDULE</h2>
          <p className="text-sm">School Year 2025-2026, First Semester</p>
          <p className="font-bold">{profile.program ? profile.program.toUpperCase() : ''}</p>
        </div>

        <div className="flex justify-between text-sm mb-4">
          <p>Student Name: <span className="font-bold">{profile.name ? profile.name.toUpperCase() : ''}</span></p>
          <p>Student Number: <span className="font-bold">2025-S00008</span></p>
        </div>
        <div className="flex justify-between text-sm mb-4">
          <p>Year Level: <span className="font-bold">{profile.year} Year</span></p>
        </div>

        <table className="w-full border-collapse text-sm mb-4">
          <thead>
            <tr className="border-b-2 border-black">
              <th className="p-1 text-left">#</th>
              <th className="p-1 text-left">Subject Code</th>
              <th className="p-1 text-left">Description</th>
              <th className="p-1 text-center">Lec</th>
              <th className="p-1 text-center">Lab</th>
              <th className="p-1 text-center">Units</th>
              <th className="p-1 text-left">Schedule</th>
            </tr>
          </thead>
          <tbody>
            {uniqueSubjects.map((item, index) => (
              <tr key={item.id}>
                <td className="p-1">{index + 1}</td>
                <td className="p-1">{item.subject}</td>
                <td className="p-1">{item.details}</td>
                <td className="p-1 text-center">3</td>
                <td className="p-1 text-center">0</td>
                <td className="p-1 text-center">3</td>
                <td className="p-1">{`${item.day.substring(0,2).toUpperCase()} ${item.startTime}-${item.endTime} ${item.room}`}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="border-2 border-black relative">
            <div 
                className="grid grid-cols-[auto_repeat(7,1fr)] text-xs"
                style={{ gridTemplateRows: `auto repeat(${timeSlots.length}, 25px)` }}
            >
                <div className="font-bold p-1 border-r border-b border-black flex items-center justify-center sticky top-0 bg-white z-10 row-start-1">TIME</div>
                {daysOfWeek.map((day, i) => <div key={day} className="font-bold p-1 border-r border-b border-black last:border-r-0 flex items-center justify-center sticky top-0 bg-white z-10 row-start-1" style={{gridColumnStart: i + 2}}>{day.toUpperCase()}</div>)}

                <div className="col-start-1 row-start-2 row-span-full flex flex-col">
                  {timeSlots.map((time, i) => (
                      <div key={time} className="text-center border-r border-b border-black flex items-center justify-center px-1" style={{ height: '25px' }}>
                      {time}
                      </div>
                  ))}
                </div>
                
                <div className="col-start-2 col-span-7 row-start-2 row-span-full grid grid-cols-7 relative" style={{ gridTemplateRows: `repeat(${timeSlots.length}, 25px)` }}>
                    {/* Background grid lines */}
                    {Array.from({length: timeSlots.length * 7}).map((_, i) => (
                         <div key={i} className="border-r border-b border-black/20 last:border-r-0"></div>
                    ))}
                    
                    {/* Schedule Items */}
                    {schedule.filter(item => !item.date).map(item => {
                        const start = parseTime(item.startTime);
                        const topOffset = ((start - (7 * 60)) / 30) * 25;
                        const height = ((parseTime(item.endTime) - start) / 30) * 25;

                        return (
                            <div 
                                key={item.id} 
                                className="p-1 text-center text-white rounded-md flex flex-col justify-center items-center m-px absolute w-[calc(100%-2px)]" 
                                style={{
                                    gridColumn: `${daysOfWeek.indexOf(item.day) + 1} / span 1`,
                                    top: `${topOffset}px`,
                                    height: `${height - 2}px`,
                                    backgroundColor: item.color, 
                                    fontSize: '10px', 
                                    lineHeight: '1.2' 
                                }}
                            >
                                <p className="font-bold">{item.subject}</p>
                                <p>{item.details}</p>
                                <p>{item.room}</p>
                            </div>
                        )
                    })}
                </div>
            </div>
        </div>
        <footer className="flex justify-between text-xs pt-2">
            <p>This is a system generated class schedule</p>
            <p>Printed by 2025-S00008/{format(new Date(), 'MM/dd/yyyy/hh:mm a')}</p>
        </footer>
      </div>

       {/* Overlay */}
      {isFabOpen && (
        <div 
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 print-hidden" 
          onClick={() => setIsFabOpen(false)}
        />
      )}

       {/* Floating Action Button */}
       <div className="fixed bottom-20 right-4 md:bottom-8 md:right-8 z-50 flex flex-col items-end gap-4 print-hidden">
            <div className={cn("flex flex-col items-end gap-4", !isFabOpen && "hidden")}>
                <div className="flex items-center gap-3">
                    <span className="bg-card text-card-foreground rounded-md px-3 py-2 text-sm font-medium shadow-lg">Print Schedule</span>
                    <Button
                        onClick={handlePrint}
                        className="h-12 w-12 rounded-full shadow-lg bg-primary hover:bg-primary/90 text-primary-foreground"
                        size="icon"
                        aria-label="Print"
                        title="Print"
                    >
                        <Printer className="h-5 w-5" />
                    </Button>
                </div>
                 <div className="flex items-center gap-3">
                    <span className="bg-card text-card-foreground rounded-md px-3 py-2 text-sm font-medium shadow-lg">Download PDF</span>
                    <Button
                        onClick={handlePrint}
                        className="h-12 w-12 rounded-full shadow-lg bg-primary hover:bg-primary/90 text-primary-foreground"
                        size="icon"
                        aria-label="Download PDF"
                        title="Download PDF"
                    >
                        <Download className="h-5 w-5" />
                    </Button>
                </div>
            </div>
            <Button
                onClick={() => setIsFabOpen(!isFabOpen)}
                className={cn(
                    "h-14 w-14 rounded-full shadow-lg transition-transform duration-300 bg-primary hover:bg-primary/90 text-primary-foreground",
                    isFabOpen && "rotate-45"
                )}
                size="icon"
                aria-label="Toggle Export Options"
            >
                <Plus className="h-6 w-6" />
            </Button>
        </div>
    </div>
  );
}
