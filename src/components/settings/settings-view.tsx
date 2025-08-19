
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


    const handleExport = () => {
        try {
            const dataToExport = {
                schedule,
                tasks,
                profile,
                profilePic,
                coverPhoto,
                grades,
                teachers,
            };
            const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
                JSON.stringify(dataToExport, null, 2)
            )}`;
            const link = document.createElement('a');
            link.href = jsonString;
            link.download = `skedyul-backup-${new Date().toISOString().split('T')[0]}.json`;
            link.click();
            toast({
                title: 'Export Successful',
                description: 'Your data has been downloaded.',
            });
        } catch (error) {
            toast({
                variant: 'destructive',
                title: 'Export Failed',
                description: 'Could not export your data.',
            });
        }
    };
    
    const handleImportClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const text = e.target?.result;
                if (typeof text !== 'string') {
                    throw new Error("File content is not valid text.");
                }
                const importedData = JSON.parse(text);
                
                if (importedData && typeof importedData === 'object') {
                    if (Array.isArray(importedData.schedule)) setSchedule(importedData.schedule);
                    if (Array.isArray(importedData.tasks)) setTasks(importedData.tasks);
                    if (importedData.profile) setProfile(importedData.profile);
                    if (typeof importedData.profilePic === 'string' || importedData.profilePic === null) setProfilePic(importedData.profilePic);
                    if (typeof importedData.coverPhoto === 'string' || importedData.coverPhoto === null) setCoverPhoto(importedData.coverPhoto);
                    if (Array.isArray(importedData.grades)) setGrades(importedData.grades);
                    if (Array.isArray(importedData.teachers)) setTeachers(importedData.teachers);
                    
                    toast({
                        title: 'Import Successful',
                        description: `Your data has been restored. The page will now reload.`,
                    });

                    setTimeout(() => {
                      window.location.reload();
                    }, 1500);

                } else {
                     throw new Error("Invalid backup format.");
                }
            } catch (error) {
                 toast({
                    variant: 'destructive',
                    title: 'Import Failed',
                    description: error instanceof Error ? error.message : 'The selected file is not a valid backup file.',
                });
            } finally {
                // Reset file input
                if(fileInputRef.current) {
                    fileInputRef.current.value = '';
                }
            }
        };
        reader.readAsText(file);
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
            <Card>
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
                    <CardDescription>Export your data to a file or import it from a backup.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex flex-col sm:flex-row gap-4">
                        <Button onClick={handleExport} className="w-full sm:w-auto">
                            <Download className="mr-2 h-4 w-4" />
                            Export Data
                        </Button>
                        <Button onClick={handleImportClick} variant="outline" className="w-full sm:w-auto">
                            <Upload className="mr-2 h-4 w-4" />
                            Import from File
                        </Button>
                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileChange}
                            accept=".json"
                            className="hidden"
                        />
                    </div>
                     <Alert variant="destructive">
                        <AlertTriangle className="h-4 w-4" />
                        <AlertTitle>Danger Zone</AlertTitle>
                        <AlertDescription>
                            These actions are permanent and cannot be undone. Be careful.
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
