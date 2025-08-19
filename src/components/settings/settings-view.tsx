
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
    const [notificationPermission, setNotificationPermission] = useState('default');
    const { toast } = useToast();

    useEffect(() => {
        if ('Notification' in window) {
        setNotificationPermission(Notification.permission);
        }
    }, []);

    const requestNotificationPermission = () => {
        if ('Notification' in window) {
        Notification.requestPermission().then(permission => {
            setNotificationPermission(permission);
            toast({
            title: 'Notification Settings Updated',
            description: `Permission status is now: ${permission}`,
            });
        });
        }
    };

    const getStatusInfo = () => {
        switch(notificationPermission) {
        case 'granted':
            return {
            title: 'Allowed',
            description: 'All Set! You will receive notifications for your upcoming and finished schedule items. To disable, click the "Allowed" button.',
            icon: BellRing,
            color: 'text-green-500',
            buttonVariant: 'default' as const,
            actionText: 'Allowed'
            };
        case 'denied':
            return {
            title: 'Blocked',
            description: 'You have blocked notifications. To enable them, please update your browser settings.',
            icon: BellOff,
            color: 'text-red-500',
            buttonVariant: 'destructive' as const,
            actionText: 'Blocked'
            };
        default:
            return {
            title: 'Not Configured',
            description: 'You have not configured notifications yet. Click the button to allow notifications.',
            icon: Bell,
            color: 'text-yellow-500',
            buttonVariant: 'outline' as const,
            actionText: 'Allow Notifications'
            };
        }
    };

    const statusInfo = getStatusInfo();

    return (
        <div className="space-y-6 max-w-2xl mx-auto">
             <Card>
                <CardHeader>
                    <CardTitle>Notification Settings</CardTitle>
                    <CardDescription>Manage browser notifications for your schedule alerts.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className='flex items-center justify-between p-4 rounded-lg bg-muted'>
                        <div className="flex items-center gap-3">
                            <statusInfo.icon className={cn("w-6 h-6", statusInfo.color)} />
                            <div>
                                <p className='font-semibold'>Notification Status</p>
                                <p className='text-sm text-muted-foreground'>{statusInfo.title}</p>
                            </div>
                        </div>
                         <Button 
                            variant={statusInfo.buttonVariant} 
                            onClick={requestNotificationPermission} 
                            size="sm"
                            disabled={notificationPermission === 'denied'}
                         >
                            {statusInfo.actionText}
                        </Button>
                    </div>
                     <Alert>
                        <AlertTriangle className="h-4 w-4" />
                        <AlertTitle>How it works</AlertTitle>
                        <AlertDescription>
                            Notifications are sent 10 seconds before a scheduled item starts and right after it finishes. Make sure your browser has this page open to receive them.
                        </AlertDescription>
                    </Alert>
                </CardContent>
            </Card>
        </div>
    );
}
