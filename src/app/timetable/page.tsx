
'use client';
import { TimetableView } from "@/components/timetable/timetable-view";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Printer, Download, ChevronDown } from "lucide-react";
import Link from "next/link";

export default function TimetablePage({ params, searchParams }: { params: any, searchParams: any }) {
  return (
    <div className="flex flex-col h-full">
      <header className="p-4 border-b flex items-center justify-between">
        <div>
            <h1 className="text-2xl font-bold font-headline">My Timetable</h1>
            <p className="text-muted-foreground">Here is your weekly schedule.</p>
        </div>
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="outline">
                    Export
                    <ChevronDown className="ml-2 h-4 w-4" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
                <DropdownMenuItem asChild>
                     <Link href="/timetable/export">
                        <Printer className="mr-2 h-4 w-4" />
                        <span>Print</span>
                    </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                    <Link href="/timetable/export">
                        <Download className="mr-2 h-4 w-4" />
                        <span>Download as PDF</span>
                    </Link>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
      </header>
      <main className="flex-1 p-4 overflow-auto">
        <TimetableView />
      </main>
    </div>
  );
}
