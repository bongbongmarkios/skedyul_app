
'use client';

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import useLocalStorage from "@/hooks/use-local-storage";
import type { ScheduleItem, TaskItem, TeacherItem, UserProfile } from "@/lib/types";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Trash2 } from "lucide-react";

export function DataSettingsView() {
    const { toast } = useToast();
    const [, setSchedule] = useLocalStorage<ScheduleItem[]>('schedule', []);
    const [, setTasks] = useLocalStorage<TaskItem[]>('tasks', []);
    const [, setTeachers] = useLocalStorage<TeacherItem[]>('teachers', []);
    const [, setProfile] = useLocalStorage<UserProfile>('userProfile', {} as UserProfile);
    const [, setProfilePic] = useLocalStorage<string | null>('profilePic', null);
    const [, setCoverPhoto] = useLocalStorage<string | null>('coverPhoto', null);
    const [isAlertOpen, setIsAlertOpen] = useState(false);

    const handleDeleteAllData = () => {
        setSchedule([]);
        setTasks([]);
        setTeachers([]);
        setProfile({} as UserProfile);
        setProfilePic(null);
        setCoverPhoto(null);
        localStorage.clear(); // Clears everything just in case
        toast({
            title: 'All Data Deleted',
            description: 'Your application has been reset.',
        });
        setIsAlertOpen(false);
        // Optional: reload the page to reflect the reset state
        window.location.reload();
    };

    return (
        <div className="space-y-8 text-center">
            <div>
                <h2 className="text-2xl font-semibold tracking-tight">Data Management</h2>
                <p className="text-muted-foreground mt-1 max-w-md mx-auto">
                    Manage your application data. Be careful, this action cannot be undone.
                </p>
                <div className="mt-6 flex justify-center">
                     <AlertDialog open={isAlertOpen} onOpenChange={setIsAlertOpen}>
                        <AlertDialogTrigger asChild>
                            <Button variant="destructive">
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete All Data
                            </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                                This action cannot be undone. This will permanently delete all your data, including your schedule, tasks, and profile information.
                            </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={handleDeleteAllData}>Continue</AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                </div>
            </div>
        </div>
    )
}
