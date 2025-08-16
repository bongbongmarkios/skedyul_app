'use server';

import { optimizeTimetable, type OptimizeTimetableInput, type OptimizeTimetableOutput } from "@/ai/flows/optimize-timetable";

export async function runOptimizeTimetable(input: OptimizeTimetableInput): Promise<OptimizeTimetableOutput> {
  try {
    const result = await optimizeTimetable(input);
    return result;
  } catch (error) {
    console.error("Error optimizing timetable:", error);
    throw new Error("Failed to optimize timetable. Please try again.");
  }
}
