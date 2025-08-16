
'use client';

import { useRef, useState, useEffect } from 'react';
import useLocalStorage from '@/hooks/use-local-storage';
import { ScheduleItem } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Upload, Download, AlertTriangle, Bell, BellRing, BellOff } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from '../ui/badge';
import { cn } from '@/lib/utils';

export function SettingsView() {
    const [schedule, setSchedule] = useLocalStorage<ScheduleItem[]>('schedule', []);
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
            const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
                JSON.stringify(schedule, null, 2)
            )}`;
            const link = document.createElement('a');
            link.href = jsonString;
            link.download = `skedyul-backup-${new Date().toISOString().split('T')[0]}.json`;
            link.click();
            toast({
                title: 'Export Successful',
                description: 'Your schedule has been downloaded.',
            });
        } catch (error) {
            toast({
                variant: 'destructive',
                title: 'Export Failed',
                description: 'Could not export your schedule.',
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
                const importedSchedule = JSON.parse(text);
                
                // Basic validation
                if (Array.isArray(importedSchedule)) {
                    setSchedule(importedSchedule);
                    toast({
                        title: 'Import Successful',
                        description: `Your schedule has been restored with ${importedSchedule.length} items.`,
                    });
                } else {
                     throw new Error("Invalid schedule format.");
                }
            } catch (error) {
                 toast({
                    variant: 'destructive',
                    title: 'Import Failed',
                    description: 'The selected file is not a valid schedule backup.',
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

    const renderPermissionStatus = () => {
        switch (notificationPermission) {
            case 'granted':
                return <Badge variant="default" className="bg-green-500 hover:bg-green-500/90"><BellRing className="mr-2 h-4 w-4" /> Allowed</Badge>;
            case 'denied':
                return <Badge variant="destructive"><BellOff className="mr-2 h-4 w-4" /> Blocked</Badge>;
            default:
                return <Badge variant="secondary"><Bell className="mr-2 h-4 w-4" /> Not Set</Badge>;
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
                            {notificationPermission === 'default' && (
                                <Button onClick={handleRequestPermission}>
                                    <Bell className="mr-2 h-4 w-4"/>
                                    Enable Notifications
                                </Button>
                            )}
                            {notificationPermission === 'denied' && (
                                <Alert>
                                    <AlertTriangle className="h-4 w-4" />
                                    <AlertTitle>Permissions Blocked</AlertTitle>
                                    <AlertDescription>
                                        You have blocked notifications. To receive alerts, you need to update your browser's site settings for this page.
                                    </AlertDescription>
                                </Alert>
                            )}
                             {notificationPermission === 'granted' && (
                                <Alert className="border-green-500/50 text-green-700 dark:text-green-400 [&>svg]:text-green-500">
                                    <BellRing className="h-4 w-4" />
                                    <AlertTitle className="text-green-800 dark:text-green-500">All Set!</AlertTitle>
                                    <AlertDescription>
                                        You will receive notifications for your upcoming and finished schedule items.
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
                    <CardDescription>Export your schedule data to a file or import it from a backup.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex flex-col sm:flex-row gap-4">
                        <Button onClick={handleExport} className="w-full sm:w-auto">
                            <Download className="mr-2 h-4 w-4" />
                            Export Schedule
                        </Button>
                        <Button onClick={handleImportClick} variant="outline" className="w-full sm:w-auto">
                            <Upload className="mr-2 h-4 w-4" />
                            Import Schedule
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
                            Importing a file will overwrite your current schedule. Make sure to export your current data first if you want to keep it.
                        </AlertDescription>
                    </Alert>
                </CardContent>
            </Card>
        </div>
    );
}
