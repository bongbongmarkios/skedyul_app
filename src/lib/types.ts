export interface ScheduleItem {
  id: string;
  subject: string;
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';
  startTime: string; // "HH:mm"
  endTime: string; // "HH:mm"
  details?: string;
  room: string;
  teacher: string;
  semester: 'First' | 'Second';
  notes?: string;
  color: string;
}

export const daysOfWeek: ScheduleItem['day'][] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const semesters: ScheduleItem['semester'][] = ['First', 'Second'];
