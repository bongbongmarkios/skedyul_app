
'use client';

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import useLocalStorage from "@/hooks/use-local-storage";
import type { ScheduleItem } from "@/lib/types";
import { runImportScheduleFromText, ImportScheduleFromTextOutput } from "@/lib/actions";
import { v4 as uuidv4 } from "uuid";
import { Input } from "@/components/ui/input";
import { Loader2, Wand2, Send, Bot, User } from "lucide-react";
import { ScrollArea } from "../ui/scroll-area";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";

interface Message {
    id: string;
    role: 'user' | 'ai' | 'system';
    content: React.ReactNode;
    isAwaitingConfirmation?: boolean;
    scheduleData?: ImportScheduleFromTextOutput['schedule'];
}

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
    const [isLoading, setIsLoading] = useState(false);
    const [inputValue, setInputValue] = useState('');
    const [messages, setMessages] = useState<Message[]>([
        {
            id: uuidv4(),
            role: 'ai',
            content: "Hello! Describe your schedule, and I'll help you import it. For example, 'Math is on MWF 10-11am in Room 101'."
        }
    ]);
    const scrollAreaRef = useRef<HTMLDivElement>(null);
    const viewportRef = useRef<HTMLDivElement>(null);


    useEffect(() => {
        if (viewportRef.current) {
            viewportRef.current.scrollTo({
                top: viewportRef.current.scrollHeight,
                behavior: 'smooth'
            });
        }
    }, [messages]);

    const handleConfirmImport = (scheduleData: ImportScheduleFromTextOutput['schedule'], messageId: string) => {
        const newItems: ScheduleItem[] = scheduleData.map(item => ({
            ...item,
            id: uuidv4(),
            color: generateColor(item.subject),
        }));

        setSchedule(prev => [...prev, ...newItems]);
        setMessages(prev => prev.map(msg => 
            msg.id === messageId ? { ...msg, isAwaitingConfirmation: false, content: `I've added ${newItems.length} item(s) to your schedule.` } : msg
        ));
        toast({
            title: 'Import Successful!',
            description: `${newItems.length} schedule items were imported.`,
        });
    };
    
    const handleCancelImport = (messageId: string) => {
         setMessages(prev => prev.map(msg => 
            msg.id === messageId ? { ...msg, isAwaitingConfirmation: false, content: "Okay, I won't add them. Let me know if there's anything else!" } : msg
        ));
    }


    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!inputValue.trim() || isLoading) return;

        const userMessage: Message = {
            id: uuidv4(),
            role: 'user',
            content: inputValue,
        };
        setMessages(prev => [...prev, userMessage]);
        setInputValue('');
        setIsLoading(true);

        try {
            const result = await runImportScheduleFromText({ description: inputValue });
            const aiMessageId = uuidv4();

            if (result.schedule.length > 0) {
                 const aiMessage: Message = {
                    id: aiMessageId,
                    role: 'ai',
                    content: (
                        <div className="space-y-2">
                            <p>I found {result.schedule.length} schedule item(s) from your description. Does this look correct?</p>
                            <div className="text-xs font-mono bg-background/50 p-2 rounded-md max-h-24 overflow-y-auto">
                                {result.schedule.map((item, i) => <div key={i}>- {item.subject} @ {item.day} {item.startTime}-{item.endTime}</div>)}
                            </div>
                            <p>Would you like me to add them to your timetable?</p>
                        </div>
                    ),
                    isAwaitingConfirmation: true,
                    scheduleData: result.schedule,
                };
                 setMessages(prev => [...prev, aiMessage]);
            } else {
                 const aiMessage: Message = {
                    id: aiMessageId,
                    role: 'ai',
                    content: "I couldn't seem to find any schedule items in your description. Could you please try rephrasing or providing more details?",
                };
                 setMessages(prev => [...prev, aiMessage]);
            }

        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
             const aiMessage: Message = {
                id: uuidv4(),
                role: 'ai',
                content: `Sorry, I ran into an error: ${errorMessage}`
            };
             setMessages(prev => [...prev, aiMessage]);
             toast({
                variant: 'destructive',
                title: 'Import Failed',
                description: errorMessage,
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-full max-h-[calc(100vh-280px)] md:max-h-[calc(100vh-250px)]">
            <h2 className="text-2xl font-semibold tracking-tight">AI Schedule Importer</h2>
            <p className="text-muted-foreground mt-1">
                Chat with our AI to automatically add items to your timetable.
            </p>
            <div className="flex-grow my-4 overflow-hidden rounded-lg border bg-muted/30">
                <ScrollArea className="h-full" ref={scrollAreaRef} viewportRef={viewportRef}>
                    <div className="p-4 space-y-4">
                        {messages.map((message) => (
                            <div key={message.id} className={cn("flex items-start gap-3", message.role === 'user' && "justify-end")}>
                                {message.role === 'ai' && (
                                    <Avatar className="w-8 h-8">
                                        <AvatarFallback className="bg-primary text-primary-foreground"><Bot className="w-5 h-5"/></AvatarFallback>
                                    </Avatar>
                                )}
                                <div className={cn("max-w-xs md:max-w-md p-3 rounded-2xl", 
                                    message.role === 'ai' ? "bg-background rounded-tl-none" : "bg-primary text-primary-foreground rounded-tr-none"
                                )}>
                                    <div className="text-sm">{message.content}</div>
                                    {message.isAwaitingConfirmation && message.scheduleData && (
                                        <div className="flex gap-2 mt-3">
                                            <Button size="sm" variant="secondary" onClick={() => handleConfirmImport(message.scheduleData!, message.id)}>Confirm</Button>
                                            <Button size="sm" variant="ghost" onClick={() => handleCancelImport(message.id)}>Cancel</Button>
                                        </div>
                                    )}
                                </div>
                                 {message.role === 'user' && (
                                    <Avatar className="w-8 h-8">
                                        <AvatarFallback><User className="w-5 h-5"/></AvatarFallback>
                                    </Avatar>
                                )}
                            </div>
                        ))}
                         {isLoading && (
                            <div className="flex items-start gap-3">
                                <Avatar className="w-8 h-8">
                                    <AvatarFallback className="bg-primary text-primary-foreground"><Bot className="w-5 h-5"/></AvatarFallback>
                                </Avatar>
                                <div className="max-w-xs md:max-w-md p-3 rounded-2xl bg-background rounded-tl-none flex items-center">
                                    <Loader2 className="w-5 h-5 animate-spin"/>
                                </div>
                            </div>
                        )}
                    </div>
                </ScrollArea>
            </div>
             <form onSubmit={handleSubmit} className="flex items-center gap-2">
                <Input
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder="Describe your schedule..."
                    disabled={isLoading}
                    className="flex-grow"
                />
                <Button type="submit" disabled={isLoading || !inputValue.trim()} size="icon">
                    {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
                    <span className="sr-only">Send</span>
                </Button>
            </form>
        </div>
    )
}
