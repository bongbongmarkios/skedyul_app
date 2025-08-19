
// src/ai/flows/import-schedule-from-text.ts
'use server';
/**
 * @fileOverview An AI agent for importing a schedule from a text description or image.
 *
 * - importScheduleFromText - A function that handles parsing a text description or image of a schedule.
 * - ImportScheduleFromTextInput - The input type for the function.
 * - ImportScheduleFromTextOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {daysOfWeek, semesters} from '@/lib/types';

const ImportScheduleFromTextInputSchema = z.object({
  description: z
    .string()
    .describe('A natural language description of the user\'s schedule.'),
  photoDataUri: z
    .string()
    .optional()
    .describe(
      "An optional photo of a schedule, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type ImportScheduleFromTextInput = z.infer<typeof ImportScheduleFromTextInputSchema>;

const ImportScheduleFromTextOutputSchema = z.object({
  schedule: z
    .array(
      z.object({
        subject: z.string().describe('The name of the subject or event (often a course code).'),
        details: z.string().optional().describe('The full, more descriptive name of the subject or event.'),
        day: z.enum(daysOfWeek).describe('The day of the week for the schedule item.'),
        startTime: z.string().describe('The start time in HH:mm format.'),
        endTime: z.string().describe('The end time in HH:mm format.'),
        room: z.string().optional().describe('The room or location.'),
        teacher: z.string().optional().describe('The name of the teacher or instructor.'),
        semester: z.enum(semesters).describe('The semester for the schedule item.'),
      })
    )
    .describe('The structured schedule parsed from the text description.'),
});
export type ImportScheduleFromTextOutput = z.infer<typeof ImportScheduleFromTextOutputSchema>;

export async function importScheduleFromText(input: ImportScheduleFromTextInput): Promise<ImportScheduleFromTextOutput> {
  return importScheduleFlow(input);
}

const prompt = ai.definePrompt({
  name: 'importSchedulePrompt',
  input: {schema: ImportScheduleFromTextInputSchema},
  output: {schema: ImportScheduleFromTextOutputSchema},
  prompt: `You are an AI assistant that converts a natural language description or an image of a class schedule into a structured JSON format.

  The user will provide a text description and/or an image of their schedule. Your task is to parse this content and extract the following details for each class/event:
  - subject: The name of the subject or event (often a course code, e.g., "COMPU 1").
  - details: (Optional) The full, more descriptive name of the subject (e.g., "Computer Fundamentals and Programming").
  - day: The day of the week (must be one of: ${daysOfWeek.join(', ')}).
  - startTime: The start time in 24-hour HH:mm format.
  - endTime: The end time in 24-hour HH:mm format.
  - room: (Optional) The room or location of the class.
  - teacher: (Optional) The name of the instructor.
  - semester: (Optional) The semester (must be one of: ${semesters.join(', ')}). If not specified, default to 'First'.

  If an image is provided, use OCR to extract the text from the image and use that as the primary source of information. The text description can provide additional context.

  User's schedule description:
  "{{description}}"

  {{#if photoDataUri}}
  User's schedule image:
  {{media url=photoDataUri}}
  {{/if}}

  Please analyze the text and/or image and return a JSON object containing an array of schedule items.
  If the user mentions "MWF" or "TTh", create separate entries for each day (e.g., one for Monday, one for Wednesday, one for Friday).
  If a subject has both a code and a full name, use the code for 'subject' and the full name for 'details'.
  `,
});

const importScheduleFlow = ai.defineFlow(
  {
    name: 'importScheduleFlow',
    inputSchema: ImportScheduleFromTextInputSchema,
    outputSchema: ImportScheduleFromTextOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
