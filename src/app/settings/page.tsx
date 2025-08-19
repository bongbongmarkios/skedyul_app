
'use client';

import { Button } from "@/components/ui/button";
import { ChevronLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import useLocalStorage from "@/hooks/use-local-storage";
import type { ScheduleItem, TaskItem, TeacherItem, UserProfile } from "@/lib/types";
import { runImportScheduleFromText } from "@/lib/actions";
import { v4 as uuidv4 } from "uuid";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Trash2, Wand2 } from "lucide-react";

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


export default function SettingsPage({ params, searchParams }: { params: any, searchParams: any }) {
    const router = useRouter();
    const { toast } = useToast();

    // Hooks for data management
    const [, setSchedule] = useLocalStorage<ScheduleItem[]>('schedule', []);
    const [, setTasks] = useLocalStorage<TaskItem[]>('tasks', []);
    const [, setTeachers] = useLocalStorage<TeacherItem[]>('teachers', []);
    const [, setProfile] = useLocalStorage<UserProfile>('userProfile', {} as UserProfile);
    const [, setProfilePic] = useLocalStorage<string | null>('profilePic', null);
    const [, setCoverPhoto] = useLocalStorage<string | null>('coverPhoto', null);

    const [isImporting, setIsImporting] = useState(false);
    const [importText, setImportText] = useState('');
    const [isAlertOpen, setIsAlertOpen] = useState(false);


    const handleImport = async () => {
        if (!importText.trim()) {
        toast({
            variant: 'destructive',
            title: 'Error',
            description: 'Please paste your schedule description.',
        });
        return;
        }

        setIsImporting(true);
        try {
        const result = await runImportScheduleFromText({ description: importText });
        
        if (result.schedule.length === 0) {
            toast({
                variant: 'destructive',
                title: 'AI Could Not Find Schedule Items',
                description: 'The AI could not parse any schedule items from the text. Please try rephrasing or adding more detail.',
            });
            return;
        }

        const newItems: ScheduleItem[] = result.schedule.map(item => ({
            ...item,
            id: uuidv4(),
            color: generateColor(item.subject),
        }));

        setSchedule(prev => [...prev, ...newItems]);
        setImportText('');
        toast({
            title: 'Import Successful!',
            description: `${newItems.length} schedule items were imported by the AI.`,
        });
        } catch (error) {
        toast({
            variant: 'destructive',
            title: 'Import Failed',
            description: error instanceof Error ? error.message : 'An unknown error occurred.',
        });
        } finally {
        setIsImporting(false);
        }
    };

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
    };

    return (
        <div className="flex flex-col h-full">
            <header className="p-4 border-b flex items-center justify-between relative">
                 <Button 
                    variant="ghost" 
                    size="icon" 
                    className="md:left-4" 
                    onClick={() => router.back()}
                    aria-label="Go back"
                >
                    <ChevronLeft className="w-6 h-6" />
                </Button>
                <h1 className="text-xl font-bold font-headline absolute left-1/2 -translate-x-1/2">Settings</h1>
                <div></div>
            </header>
            <main className="flex-1 p-4 overflow-auto">
                 <div className="space-y-6 max-w-2xl mx-auto">
                     <Card>
                        <CardHeader>
                            <CardTitle>AI Schedule Importer</CardTitle>
                            <CardDescription>
                                Paste a description of your schedule, and the AI will automatically add it to your timetable.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <Textarea
                                placeholder="e.g., Math class is on MWF from 10am to 11am in Room 101 with Dr. Smith. Science lab is on Tuesdays 1pm-3pm."
                                value={importText}
                                onChange={(e) => setImportText(e.target.value)}
                                rows={5}
                                disabled={isImporting}
                            />
                            <Button onClick={handleImport} disabled={isImporting} className="w-full sm:w-auto">
                                {isImporting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wand2 className="mr-2 h-4 w-4" />}
                                {isImporting ? 'Importing...' : 'Import with AI'}
                            </Button>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Data Management</CardTitle>
                            <CardDescription>
                                Manage your application data. Be careful, these actions cannot be undone.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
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
                        </CardContent>
                    </Card>
                </div>
            </main>
        </div>
    );
}
