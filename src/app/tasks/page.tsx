export default function TasksPage() {
  return (
    <div className="flex flex-col h-full">
      <header className="p-4 border-b">
        <h1 className="text-2xl font-bold font-headline">Tasks</h1>
        <p className="text-muted-foreground">Manage your tasks here.</p>
      </header>
      <main className="flex-1 p-4 overflow-auto">
        <div className="flex items-center justify-center h-full">
            <p className="text-muted-foreground">Task management coming soon!</p>
        </div>
      </main>
    </div>
  );
}
