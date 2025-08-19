
'use client';
import { TimetableView } from "@/components/timetable/timetable-view";
import { Button } from "@/components/ui/button";
import { Upload } from "lucide-react";
import Link from "next/link";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

export default function TimetablePage({ params, searchParams }: { params: any, searchParams: any }) {
  return (
    <div className="flex flex-col h-full">
      <header className="p-4 border-b flex items-center justify-between">
        <div>
            <h1 className="text-2xl font-bold font-headline">My Timetable</h1>
            <p className="text-muted-foreground">Here is your weekly schedule.</p>
        </div>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" asChild>
                <Link href="/timetable/export">
                  <Upload className="mr-2 h-4 w-4" />
                  Export
                </Link>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Export Schedule</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </header>
      <main className="flex-1 p-4 overflow-auto">
        <TimetableView />
      </main>
    </div>
  );
}
