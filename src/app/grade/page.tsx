

export default function GradePage({ params, searchParams }: { params: any, searchParams: any }) {
    return (
        <div className="flex flex-col h-full">
            <header className="p-4 border-b">
                <h1 className="text-2xl font-bold font-headline">Grade</h1>
                <p className="text-muted-foreground">View your grades.</p>
            </header>
            <main className="flex-1 p-4 overflow-auto flex items-center justify-center">
                <p>Grade page content goes here.</p>
            </main>
        </div>
    );
}
