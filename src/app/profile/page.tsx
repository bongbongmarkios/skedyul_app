
export default function ProfilePage() {
    return (
        <div className="flex flex-col h-full">
            <header className="p-4 border-b">
                <h1 className="text-2xl font-bold font-headline">Profile</h1>
                <p className="text-muted-foreground">Manage your profile information.</p>
            </header>
            <main className="flex-1 p-4 overflow-auto flex items-center justify-center">
                <p>Profile page content goes here.</p>
            </main>
        </div>
    );
}
