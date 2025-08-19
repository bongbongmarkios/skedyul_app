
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
    

    return (
        <div className="space-y-6 max-w-2xl mx-auto">
        </div>
    );
}
