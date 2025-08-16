
'use client';

import { TaskItem } from '@/lib/types';

interface TaskViewProps {
    tasks: TaskItem[];
    setEditingTask: (task: TaskItem | null) => void;
    setIsDialogOpen: (isOpen: boolean) => void;
}

export function TaskView({ tasks, setEditingTask, setIsDialogOpen }: TaskViewProps) {
    if (tasks.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground p-8">
                <p className="text-lg font-semibold">No tasks yet.</p>
                <p>Click the button below to add a new task.</p>
            </div>
        );
    }
    
  return (
    <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground">Task management coming soon!</p>
    </div>
  );
}
