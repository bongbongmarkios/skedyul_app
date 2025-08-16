
import { SettingsView } from "@/components/settings/settings-view";

export default function SettingsPage({ params, searchParams }: { params: any, searchParams: any }) {
    return (
        <div className="flex flex-col h-full">
            <header className="p-4 border-b">
                <h1 className="text-2xl font-bold font-headline">Settings</h1>
                <p className="text-muted-foreground">Manage your app settings and data.</p>
            </header>
            <main className="flex-1 p-4 overflow-auto">
                <SettingsView />
            </main>
        </div>
    );
}
