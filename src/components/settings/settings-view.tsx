
'use client';

import { useRef, useState, useEffect } from 'react';
import useLocalStorage from '@/hooks/use-local-storage';
import { ScheduleItem, TaskItem, TeacherItem } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Upload, Download, AlertTriangle, Bell, BellRing, BellOff, Wand2, Loader2, Trash2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from '../ui/badge';
import { cn } from '@/lib/utils';
import type { UserProfile } from '@/app/profile/page';
import { runImportScheduleFromText } from '@/lib/actions';
import { Textarea } from '../ui/textarea';
import { v4 as uuidv4 } from 'uuid';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '../ui/alert-dialog';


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

export function SettingsView() {
    const [schedule, setSchedule] = useLocalStorage<ScheduleItem[]>('schedule', []);
    const [tasks, setTasks] = useLocalStorage<TaskItem[]>('tasks', []);
    const [profile, setProfile] = useLocalStorage<UserProfile>('userProfile', {} as UserProfile);
    const [profilePic, setProfilePic] = useLocalStorage<string | null>('profilePic', null);
    const [coverPhoto, setCoverPhoto] = useLocalStorage<string | null>('coverPhoto', null);
    const [grades, setGrades] = useLocalStorage<any[]>('grades', []);
    const [teachers, setTeachers] = useLocalStorage<TeacherItem[]>('teachers', []);

    const [isAiImporting, setIsAiImporting] = useState(false);
    const [importText, setImportText] = useState('');

    const { toast } = useToast();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [notificationPermission, setNotificationPermission] = useState('default');
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
        if ('Notification' in window) {
            setNotificationPermission(Notification.permission);
        }
    }, []);

    const handleRequestPermission = () => {
        if ('Notification' in window && Notification.permission === 'default') {
            Notification.requestPermission().then(permission => {
                setNotificationPermission(permission);
                toast({
                    title: "Notifications Updated",
                    description: `Permission status is now: ${permission}`
                });
            });
        }
    };


    const handleAiImport = async () => {
        if (!importText.trim()) {
            toast({ variant: 'destructive', title: 'Error', description: 'Please enter a description of your schedule.' });
            return;
        }
        setIsAiImporting(true);
        try {
            const result = await runImportScheduleFromText({ description: importText });
            if (result.schedule && result.schedule.length > 0) {
                const newItems: ScheduleItem[] = result.schedule.map(item => ({
                    id: uuidv4(),
                    ...item,
                    details: item.details,
                    color: generateColor(item.subject),
                }));
                setSchedule(prev => [...prev, ...newItems]);
                toast({
                    title: 'AI Import Successful',
                    description: `${newItems.length} schedule items have been added.`,
                });
                setImportText('');
            } else {
                toast({
                    variant: 'destructive',
                    title: 'AI Import Failed',
                    description: 'The AI could not parse any schedule items from your description.',
                });
            }
        } catch (error) {
             toast({
                variant: 'destructive',
                title: 'AI Import Error',
                description: error instanceof Error ? error.message : 'An unknown error occurred.',
            });
        } finally {
            setIsAiImporting(false);
        }
    };


    const handleBlockedClick = () => {
        toast({
            variant: "destructive",
            title: "Permissions Blocked by Browser",
            description: "To re-enable notifications, please go to your browser's site settings for this page and change the permission from 'Block' to 'Allow'.",
            duration: 10000,
        });
    };

    const handleAllowedClick = () => {
        toast({
            title: "Permission Already Granted",
            description: "To disable notifications, please go to your browser's site settings for this page and change the permission from 'Allow' to 'Block'.",
            duration: 10000,
        });
    };

    const handleDeleteAllData = () => {
        setSchedule([]);
        setTasks([]);
        setProfile({} as UserProfile);
        setProfilePic(null);
        setCoverPhoto(null);
        setGrades([]);
        setTeachers([]);
        toast({
            title: 'All Data Deleted',
            description: 'Your application has been reset.',
        });
    };


    const renderPermissionStatus = () => {
        switch (notificationPermission) {
            case 'granted':
                return (
                    <Button variant="default" size="sm" onClick={handleAllowedClick} className="h-auto py-1 bg-green-500 hover:bg-green-500/90">
                        <BellRing className="mr-2 h-4 w-4" /> Allowed
                    </Button>
                );
            case 'denied':
                return <Button variant="destructive" size="sm" onClick={handleBlockedClick} className="h-auto py-1"><BellOff className="mr-2 h-4 w-4" /> Blocked</Button>;
            default:
                return (
                     <Button onClick={handleRequestPermission} variant="outline" size="sm" className="h-auto py-1">
                        <Bell className="mr-2 h-4 w-4"/>
                        Enable Notifications
                    </Button>
                );
        }
    }

    return (
        <div className="space-y-6 max-w-2xl mx-auto">
             <a href="#notification-settings-card" className="block cursor-pointer hover:shadow-lg transition-shadow rounded-lg">
                <Card>
                    <CardHeader>
                        <CardTitle>Notifications</CardTitle>
                        <CardDescription>Click to configure your notification preferences.</CardDescription>
                    </CardHeader>
                </Card>
            </a>
            <Card id="notification-settings-card">
                <CardHeader>
                    <CardTitle>Notification Settings</CardTitle>
                    <CardDescription>Manage browser notifications for your schedule alerts.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {isClient && 'Notification' in window ? (
                        <>
                            <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                                <p className="font-medium text-sm">Notification Status</p>
                                {renderPermissionStatus()}
                            </div>
                            {notificationPermission === 'denied' && (
                                <Alert>
                                    <AlertTriangle className="h-4 w-4" />
                                    <AlertTitle>Permissions Blocked</AlertTitle>
                                    <AlertDescription>
                                        You have blocked notifications. To receive alerts, you need to update your browser's site settings for this page. Click the "Blocked" button for more info.
                                    </AlertDescription>
                                </Alert>
                            )}
                             {notificationPermission === 'granted' && (
                                <Alert className="border-green-500/50 text-green-700 dark:text-green-400 [&>svg]:text-green-500">
                                    <BellRing className="h-4 w-4" />
                                    <AlertTitle className="text-green-800 dark:text-green-500">All Set!</AlertTitle>
                                    <AlertDescription>
                                        You will receive notifications for your upcoming and finished schedule items. To disable, click the "Allowed" button.
                                    </AlertDescription>
                                </Alert>
                            )}
                        </>
                    ) : (
                        <p className="text-sm text-muted-foreground">Notifications are not supported in this browser.</p>
                    )}
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>AI Schedule Importer</CardTitle>
                    <CardDescription>Describe your schedule in plain text and let AI import it for you.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <Textarea
                        placeholder="e.g., Math class is on MWF from 10am to 11am in Room 101 with Dr. Smith. Science lab is on Tuesdays 1pm-3pm."
                        value={importText}
                        onChange={(e) => setImportText(e.target.value)}
                        rows={5}
                        disabled={isAiImporting}
                    />
                    <Button onClick={handleAiImport} disabled={isAiImporting} className="w-full">
                        {isAiImporting ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Importing...
                            </>
                        ) : (
                             <>
                                <Wand2 className="mr-2 h-4 w-4" />
                                Import with AI
                            </>
                        )}
                    </Button>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Data Management</CardTitle>
                    <CardDescription>Manage your application data.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                     <Alert variant="destructive">
                        <AlertTriangle className="h-4 w-4" />
                        <AlertTitle>Danger Zone</AlertTitle>
                        <AlertDescription>
                            This action is permanent and cannot be undone. Be careful.
                        </AlertDescription>
                    </Alert>
                    <AlertDialog>
                        <AlertDialogTrigger asChild>
                            <Button variant="destructive" className="w-full sm:w-auto">
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete All Data
                            </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                                This action cannot be undone. This will permanently delete all of your application data, including your schedule, tasks, profile, and settings.
                            </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={handleDeleteAllData}>
                                    Yes, delete everything
                                </AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                </CardContent>
            </Card>
        </div>
    );
}
