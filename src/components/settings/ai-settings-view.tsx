
'use client';

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import useLocalStorage from "@/hooks/use-local-storage";
import type { ScheduleItem } from "@/lib/types";
import { runImportScheduleFromText } from "@/lib/actions";
import { v4 as uuidv4 } from "uuid";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Wand2 } from "lucide-react";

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

export function AiSettingsView() {
    const { toast } = useToast();
    const [, setSchedule] = useLocalStorage<ScheduleItem[]>('schedule', []);
    const [isImporting, setIsImporting] = useState(false);
    const [importText, setImportText] = useState('');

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

    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-2xl font-semibold tracking-tight">AI Schedule Importer</h2>
                <p className="text-muted-foreground mt-1">
                    Paste a description of your schedule, and the AI will automatically add it to your timetable.
                </p>
                <div className="mt-4 space-y-4">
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
                </div>
            </div>
        </div>
    )
}
