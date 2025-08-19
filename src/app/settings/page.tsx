
'use client';

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ChevronLeft, Bell, Wand2, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { SettingsView } from "@/components/settings/settings-view";
import { AiSettingsView } from "@/components/settings/ai-settings-view";
import { DataSettingsView } from "@/components/settings/data-settings-view";

type SettingsTab = 'notifications' | 'ai' | 'data';

export default function SettingsPage({ params, searchParams }: { params: any, searchParams: any }) {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState<SettingsTab>('notifications');

    const tabs: { id: SettingsTab; label: string; icon: React.ElementType }[] = [
        { id: 'notifications', label: 'Notifications', icon: Bell },
        { id: 'ai', label: 'AI', icon: Wand2 },
        { id: 'data', label: 'Data', icon: Trash2 },
    ];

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
            
            <div className="p-4 border-b">
                <div className="flex w-full justify-center items-center gap-1 sm:gap-2 overflow-x-auto pb-2">
                    {tabs.map((tab) => (
                        <Button
                            key={tab.id}
                            variant={activeTab === tab.id ? 'default' : 'outline'}
                            onClick={() => setActiveTab(tab.id)}
                            className="shrink-0"
                        >
                            <tab.icon className="mr-2 h-4 w-4" />
                            {tab.label}
                        </Button>
                    ))}
                </div>
            </div>

            <main className="flex-1 p-4 overflow-auto">
                 <div className="max-w-2xl mx-auto">
                    {activeTab === 'notifications' && <SettingsView />}
                    {activeTab === 'ai' && <AiSettingsView />}
                    {activeTab === 'data' && <DataSettingsView />}
                 </div>
            </main>
        </div>
    );
}
