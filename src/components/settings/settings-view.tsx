
'use client';

import { useRef, useState, useEffect } from 'react';
import useLocalStorage from '@/hooks/use-local-storage';
import { ScheduleItem, TaskItem } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Upload, Download, AlertTriangle, Bell, BellRing, BellOff } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from '../ui/badge';
import { cn } from '@/lib/utils';
import type { UserProfile } from '@/app/profile/page';


export function SettingsView() {
    const [schedule, setSchedule] = useLocalStorage<ScheduleItem[]>('schedule', []);
    const [tasks, setTasks] = useLocalStorage<TaskItem[]>('tasks', []);
    const [profile, setProfile] = useLocalStorage<UserProfile>('userProfile', {} as UserProfile);
    const [profilePic, setProfilePic] = useLocalStorage<string | null>('profilePic', null);
    const [coverPhoto, setCoverPhoto] = useLocalStorage<string | null>('coverPhoto', null);
    const [grades, setGrades] = useLocalStorage<any[]>('grades', []);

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
                            Import Data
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
                        <AlertTitle>Warning</AlertTitle>
                        <AlertDescription>
                            Importing a file will overwrite your current data. Make sure to export your current data first if you want to keep it.
                        </AlertDescription>
                    </Alert>
                </CardContent>
            </Card>
        </div>
    );
}

    
