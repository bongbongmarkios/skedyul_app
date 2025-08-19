
'use server';

import { optimizeTimetable, type OptimizeTimetableInput, type OptimizeTimetableOutput } from "@/ai/flows/optimize-timetable";
import { importScheduleFromText, type ImportScheduleFromTextInput, type ImportScheduleFromTextOutput } from "@/ai/flows/import-schedule-from-text";


export async function runOptimizeTimetable(input: OptimizeTimetableInput): Promise<OptimizeTimetableOutput> {
  try {
    const result = await optimizeTimetable(input);
    return result;
  } catch (error) {
    console.error("Error optimizing timetable:", error);
    throw new Error("Failed to optimize timetable. Please try again.");
  }
}

export async function runImportScheduleFromText(input: ImportScheduleFromTextInput): Promise<ImportScheduleFromTextOutput> {
    try {
        const result = await importScheduleFromText(input);
        return result;
    } catch (error) {
        console.error("Error importing schedule from text:", error);
        throw new Error("Failed to import schedule using AI. Please check the file or description and try again.");
    }
}
