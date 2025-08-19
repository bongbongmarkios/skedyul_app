
'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import type { ScheduleItem } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Edit, Trash2, Clock, StickyNote, User, MapPin, Info, BookOpen, ChevronDown, Hourglass, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { differenceInMinutes, parse, format, differenceInSeconds, isPast, isFuture, getDay, addDays, set } from 'date-fns';
import useLocalStorage from '@/hooks/use-local-storage';

interface ScheduleItemCardProps {
  item: ScheduleItem;
  onEdit: (item: ScheduleItem) => void;
  onDelete: (id: string) => void;
}

const formatDuration = (minutes: number) => {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    let result = '';
    if (h > 0) result += `${h}h `;
    if (m > 0) result += `${m}m`;
    return result.trim();
}

const formatCountdown = (seconds: number) => {
    if (seconds < 0) return '0s';

    const days = Math.floor(seconds / (3600 * 24));
    const hours = Math.floor((seconds % (3600 * 24)) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (days > 1) return `${days} days`;
    if (days === 1) return `1 day`;
    if (hours > 1) return `${hours} hours`;
    if (hours === 1) return `1 hour`;
    if (minutes > 1) return `${minutes} mins`;
    if (minutes === 1) return `1 min`;
    return `${secs}s`;
}

const formatRemainingTime = (seconds: number) => {
    if (seconds < 0) return '00:00';
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = (seconds % 60);
    
    let parts = [];
    if (h > 0) parts.push(h.toString().padStart(2, '0'));
    parts.push(m.toString().padStart(2, '0'));
    parts.push(s.toString().padStart(2, '0'));

    return parts.join(':');
}


const statusDisplay = (status: 'upcoming' | 'in-progress' | 'done', countdown: string) => {
  switch(status) {
      case 'upcoming': return <p className="font-semibold text-xs text-center">{countdown}</p>;
      case 'in-progress': return (
          <div className="flex items-center gap-1 font-semibold text-xs">
              <Hourglass className="w-3.5 h-3.5"/>
              <span>In Progress</span>
          </div>
      )
      case 'done': return (
          <div className="flex items-center gap-1 font-semibold text-xs">
              <CheckCircle className="w-3.5 h-3.5"/>
              <span>Done</span>
          </div>
      )
  }
}

export function ScheduleItemCard({ item, onEdit, onDelete }: ScheduleItemCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState<'upcoming' | 'in-progress' | 'done'>('upcoming');
  const [countdown, setCountdown] = useState('');
  const [remainingTime, setRemainingTime] = useState('');
  const [progressColor, setProgressColor] = useState('hsl(var(--primary))'); // Muted Blue for upcoming
  const [notificationPermission, setNotificationPermission] = useState('default');
  const [isSwiped, setIsSwiped] = useState(false);
  const touchStartX = useRef<number | null>(null);
  
  const [notificationTime] = useLocalStorage<number>('notificationTime', 10);
  
  const startingSoonNotified = useRef(false);
  const finishedNotified = useRef(false);

  useEffect(() => {
    if ('Notification' in window) {
      setNotificationPermission(Notification.permission);
    }
  }, []);

  const playSound = (type: 'start' | 'end') => {
    if (typeof window.AudioContext === 'undefined' && typeof (window as any).webkitAudioContext === 'undefined') {
        return;
    }
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const playBeep = (freq: number, delay: number, duration: number) => {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        gainNode.gain.setValueAtTime(0, audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.5, audioContext.currentTime + delay + 0.01);

        oscillator.type = type === 'start' ? 'sine' : 'triangle';
        oscillator.frequency.setValueAtTime(freq, audioContext.currentTime + delay);
        
        oscillator.start(audioContext.currentTime + delay);
        gainNode.gain.exponentialRampToValueAtTime(0.00001, audioContext.currentTime + delay + duration);
        oscillator.stop(audioContext.currentTime + delay + duration);
    }

    if (type === 'start') {
        playBeep(440, 0, 0.1);
        playBeep(880, 0.15, 0.1);
    } else {
        playBeep(880, 0, 0.1);
        playBeep(440, 0.15, 0.1);
        playBeep(440, 0.3, 0.1);
    }
  };


  const showNotification = (title: string, body: string, type: 'start' | 'end') => {
    if (notificationPermission === 'granted' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.ready.then((registration) => {
        registration.showNotification(title, { body });
        playSound(type);
      }).catch(err => {
        console.error('Service Worker not ready for notification:', err);
      });
    }
  };

  const durationMinutes = useMemo(() => {
    if (!item.startTime || !item.endTime) return 0;
    const start = parse(item.startTime, 'HH:mm', new Date());
    const end = parse(item.endTime, 'HH:mm', new Date());
    if (isNaN(start.getTime()) || isNaN(end.getTime())) return 0;
    return differenceInMinutes(end, start);
}, [item.startTime, item.endTime]);


  useEffect(() => {
    const timer = setInterval(() => {
        const now = new Date();
        let eventDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());

        if (item.date) {
            const [year, month, day] = item.date.split('-').map(Number);
            eventDate.setFullYear(year, month - 1, day);
        } else {
            const dayMap = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
            const itemDayIndex = dayMap.indexOf(item.day);
            let currentDayIndex = getDay(now); 
            if(currentDayIndex === 0) currentDayIndex = 7; // Sunday is 7, not 0
            currentDayIndex -= 1; // Monday is 0
            
            let dayDifference = itemDayIndex - currentDayIndex;

            const tempEndTime = parse(item.endTime, 'HH:mm', new Date());
            const nowTime = { hours: now.getHours(), minutes: now.getMinutes() };
            const tempEndTimeComparable = tempEndTime.getHours() * 60 + tempEndTime.getMinutes();
            const nowTimeComparable = nowTime.hours * 60 + nowTime.minutes;
            
            if (dayDifference < 0 || (dayDifference === 0 && nowTimeComparable > tempEndTimeComparable)) {
                dayDifference += 7;
            }

            eventDate = addDays(eventDate, dayDifference);
        }

        const startTime = parse(item.startTime, 'HH:mm', eventDate);
        const endTime = parse(item.endTime, 'HH:mm', eventDate);

      if (isNaN(startTime.getTime()) || isNaN(endTime.getTime())) {
          clearInterval(timer);
          return;
      }
      
      const totalDurationSecs = differenceInSeconds(endTime, startTime);
      const secondsUntilStart = differenceInSeconds(startTime, now);
      const secondsSinceStart = differenceInSeconds(now, startTime);
      const secondsUntilEnd = differenceInSeconds(endTime, now);

       // Notification logic
      if (secondsUntilStart > 0 && secondsUntilStart <= notificationTime && !startingSoonNotified.current) {
        showNotification(`${item.subject} starting soon!`, `Your session starts in ${formatCountdown(secondsUntilStart)}.`, 'start');
        startingSoonNotified.current = true;
      }
      
      if (isFuture(startTime)) {
        setStatus('upcoming');
        setProgress(0);
        setCountdown(formatCountdown(secondsUntilStart));
        setRemainingTime('');
        setProgressColor('hsl(var(--primary))'); // Blue for upcoming
      } else if (isPast(endTime)) {
        if (!finishedNotified.current && secondsUntilEnd <= 0 && secondsUntilEnd > -10) {
          showNotification(`${item.subject} finished!`, `Your session has ended.`, 'end');
          finishedNotified.current = true;
        }
        setStatus('done');
        setProgress(100);
        setCountdown('Done');
        setRemainingTime('');
        setProgressColor('hsl(var(--destructive))'); // Red
        if(item.date){
           clearInterval(timer);
        }
      } else { // In progress
        setStatus('in-progress');
        const elapsedPercentage = totalDurationSecs > 0 ? Math.min(100, (secondsSinceStart / totalDurationSecs) * 100) : 0;
        setProgress(elapsedPercentage);
        setCountdown('In Progress');
        setRemainingTime(formatRemainingTime(secondsUntilEnd));
        setProgressColor('#81C784'); // Green
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [item.startTime, item.endTime, item.subject, item.day, item.date, notificationPermission, notificationTime]);


  const handleEditClick = (e: React.MouseEvent | React.TouchEvent) => {
    e.stopPropagation();
    onEdit(item);
  };
  
  const handleDeleteClick = (e: React.MouseEvent | React.TouchEvent) => {
    e.stopPropagation();
    onDelete(item.id);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartX.current) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchEndX - touchStartX.current;
    if (diff > 50) { // Swiped right
      setIsSwiped(true);
    } else if (diff < -50) { // Swiped left
      setIsSwiped(false);
    }
    touchStartX.current = null;
  };
  
  const handleCardClick = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('[data-action-area]')) {
        return;
    }
     if(isSwiped) {
      e.stopPropagation();
      e.preventDefault();
      setIsSwiped(false);
    } else {
        setIsExpanded(!isExpanded)
    }
  }


  const safeProgress = Number.isNaN(progress) ? 0 : progress;

  const formatTime12h = (time: string) => {
    if (!time) return '';
    const date = parse(time, 'HH:mm', new Date());
    if (isNaN(date.getTime())) return time; // Fallback for invalid time
    return format(date, 'h:mm a');
  }

  return (
    <div
      className="rounded-lg relative flex text-white shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden"
      style={{ backgroundColor: item.color }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onClick={handleCardClick}
    >
       <div
          data-action-area
          className="absolute top-0 left-0 h-full flex items-center justify-center transition-transform duration-300 z-20"
          style={{ transform: isSwiped ? 'translateX(0%)' : 'translateX(-100%)' }}
        >
          <Button variant="outline" size="icon" className="w-16 h-full rounded-none bg-blue-500 hover:bg-blue-600 text-white" onClick={handleEditClick}>
              <Edit className="w-5 h-5"/>
          </Button>
          <Button variant="destructive" size="icon" className="w-16 h-full rounded-none" onClick={handleDeleteClick}>
              <Trash2 className="w-5 h-5"/>
          </Button>
        </div>

      <div
          className={cn(
              "w-full h-full flex bg-black bg-opacity-20 transition-transform duration-300 relative z-10",
              isSwiped && 'translate-x-[128px]'
          )}
        >
        <div className="p-2 w-28 flex flex-col items-center justify-center text-center shrink-0">
           <div className="mb-1 h-8 flex items-center justify-center">{statusDisplay(status, countdown)}</div>
           <div className="relative w-24 h-24 flex items-center justify-center text-center">
              <svg className="absolute top-0 left-0 w-full h-full" viewBox="0 0 100 100">
                  <circle
                      className="text-white/20"
                      stroke="currentColor"
                      strokeWidth={5}
                      fill="transparent"
                      r={38}
                      cx="50"
                      cy="50"
                  />
                  <circle
                      className="transition-all duration-500"
                      stroke={progressColor}
                      strokeWidth={5}
                      strokeLinecap="round"
                      fill="transparent"
                      r={38}
                      cx="50"
                      cy="50"
                      style={{
                          strokeDasharray: 2 * Math.PI * 38,
                          strokeDashoffset: (2 * Math.PI * 38) - (safeProgress / 100) * (2 * Math.PI * 38),
                          transform: 'rotate(-90deg)',
                          transformOrigin: '50% 50%',
                      }}
                  />
              </svg>
              <div className="z-10 flex flex-col items-center">
                  {status === 'in-progress' ? (
                    <>
                      <p className="text-xs opacity-80">Remaining</p>
                      <p className="font-bold text-lg font-mono tracking-tighter">{remainingTime}</p>
                    </>
                  ) : (
                    <>
                      <p className="text-xs opacity-80">Duration</p>
                      <p className="font-bold text-sm">{formatDuration(durationMinutes)}</p>
                    </>
                  )}
              </div>
            </div>
           <p className="text-xs opacity-80 mt-1 h-4">{status === 'upcoming' ? 'Starts In' : status === 'in-progress' ? '' : 'Status'}</p>
        </div>
        <div
            className="p-3 flex flex-col h-full flex-grow cursor-pointer min-w-0"
        >
            <div className="flex-grow space-y-1">
                <div className="flex justify-between items-start">
                    <h3 className="font-bold text-base break-words pr-2">{item.subject}</h3>
                    <ChevronDown className={cn("w-5 h-5 shrink-0 transition-transform duration-300", isExpanded && "rotate-180")} />
                </div>
                <p className="text-xs flex items-center gap-1.5 opacity-90">
                <Clock className="w-3.5 h-3.5 shrink-0" />
                {formatTime12h(item.startTime)} - {formatTime12h(item.endTime)}
                </p>

                {isExpanded && (
                <div className="space-y-1.5 pt-2">
                    {item.details && (
                    <p className="text-xs flex items-start gap-1.5 opacity-90">
                        <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span className="break-words">{item.details}</span>
                    </p>
                    )}
                    {item.room && <p className="text-xs flex items-start gap-1.5 opacity-90">
                    <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span className="break-words">{item.room}</span>
                    </p>}
                    {item.teacher && <p className="text-xs flex items-start gap-1.5 opacity-90">
                    <User className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span className="break-words">{item.teacher}</span>
                    </p>}
                    <p className="text-xs flex items-center gap-1.5 opacity-90">
                        <BookOpen className="w-3.5 h-3.5 shrink-0" />
                        <span>{item.semester} Semester</span>
                    </p>
                    {item.notes && (
                    <p className="text-xs flex items-start gap-1.5 opacity-90 mt-2">
                        <StickyNote className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                        <span className="break-words max-w-full">{item.notes}</span>
                    </p>
                    )}
                </div>
                )}
            </div>

            <div className={cn("flex justify-end gap-1 mt-2 transition-all h-0 overflow-hidden", isExpanded && "h-auto")}>
            </div>
        </div>
      </div>
    </div>
  );
}
