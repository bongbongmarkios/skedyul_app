
'use client';

import { useState, useEffect } from 'react';
import useLocalStorage from '@/hooks/use-local-storage';
import { ScheduleItem } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { PlusCircle } from 'lucide-react';
import { AddGradeDialog } from './add-grade-dialog';

interface Grade {
    subject: string;
    grade: number;
    credits: number;
}

export function GradeView() {
    const [schedule] = useLocalStorage<ScheduleItem[]>('schedule', []);
    const [grades, setGrades] = useLocalStorage<Grade[]>('grades', []);
    const [gwa, setGwa] = useState(0);
    const [highestGrade, setHighestGrade] = useState<Grade | null>(null);
    const [lowestGrade, setLowestGrade] = useState<Grade | null>(null);
    const [isClient, setIsClient] = useState(false);
    const [isAddGradeOpen, setIsAddGradeOpen] = useState(false);

    const { toast } = useToast();

    // Derive subjects from schedule and merge with existing grades
    useEffect(() => {
        if (!isClient) return;

        const subjectsFromSchedule = schedule
            .filter(item => !item.date) // Filter out events with specific dates
            .map(item => item.subject);
        const uniqueSubjects = [...new Set(subjectsFromSchedule)];

        setGrades(prevGrades => {
            const newGrades = [...prevGrades];
            // Add new subjects from schedule that are not in the grades list yet
            uniqueSubjects.forEach(subject => {
                if (!newGrades.some(g => g.subject === subject)) {
                    newGrades.push({ subject, grade: 0, credits: 0 });
                }
            });
            // Filter out grades for subjects that are no longer in the schedule, unless they have a grade > 0
            return newGrades.filter(g => uniqueSubjects.includes(g.subject) || g.grade > 0);
        });
    }, [schedule, isClient, setGrades]);

    // Calculate GWA and stats
    useEffect(() => {
        const validGrades = grades.filter(g => g.grade > 0 && g.credits > 0);
        if (validGrades.length > 0) {
            const totalGradePoints = validGrades.reduce((acc, curr) => acc + (curr.grade * curr.credits), 0);
            const totalCredits = validGrades.reduce((acc, curr) => acc + curr.credits, 0);
            setGwa(totalCredits > 0 ? totalGradePoints / totalCredits : 0);

            let maxGrade = validGrades[0];
            let minGrade = validGrades[0];
            validGrades.forEach(grade => {
                if (grade.grade > maxGrade.grade) maxGrade = grade;
                if (grade.grade < minGrade.grade) minGrade = grade;
            });
            setHighestGrade(maxGrade);
            setLowestGrade(minGrade);
        } else {
            setGwa(0);
            setHighestGrade(null);
            setLowestGrade(null);
        }
    }, [grades]);
    
    useEffect(() => {
        setIsClient(true);
    }, []);

    const handleGradeChange = (subject: string, value: string) => {
        const newGrade = parseFloat(value);
        if (!isNaN(newGrade) || value === '') {
            setGrades(grades.map(g => g.subject === subject ? { ...g, grade: newGrade } : g));
        }
    };

    const handleCreditChange = (subject: string, value: string) => {
        const newCredits = parseInt(value, 10);
        if (!isNaN(newCredits) || value === '') {
            setGrades(grades.map(g => g.subject === subject ? { ...g, credits: newCredits } : g));
        }
    };
    
    const handleSaveGrades = () => {
        // useLocalStorage hook already saves on change, this button is for user feedback
        toast({
            title: 'Grades Saved',
            description: 'Your grades have been updated locally.',
        });
    };

    const chartData = grades
        .filter(g => g.grade > 0)
        .map(g => ({ name: g.subject, Grade: g.grade, Credits: g.credits }));

    if (!isClient) {
        return <p>Loading grade calculator...</p>;
    }

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Grade Summary</CardTitle>
                    <CardDescription>An overview of your academic performance.</CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                    <div className="bg-muted p-4 rounded-lg">
                        <p className="text-sm text-muted-foreground">Calculated GWA</p>
                        <p className="text-2xl font-bold">{gwa.toFixed(2)}</p>
                        <p className="text-xs text-muted-foreground">Based on currently entered grades</p>
                    </div>
                     <div className="bg-muted p-4 rounded-lg">
                        <p className="text-sm text-muted-foreground">Highest Grade</p>
                        <p className="text-2xl font-bold">{highestGrade ? `${highestGrade.grade} (${highestGrade.subject})` : 'N/A'}</p>
                         <p className="text-xs text-muted-foreground">{highestGrade ? `${highestGrade.credits} credits` : 'No saved grades yet'}</p>
                    </div>
                     <div className="bg-muted p-4 rounded-lg">
                        <p className="text-sm text-muted-foreground">Lowest Grade</p>
                        <p className="text-2xl font-bold">{lowestGrade ? `${lowestGrade.grade} (${lowestGrade.subject})` : 'N/A'}</p>
                         <p className="text-xs text-muted-foreground">{lowestGrade ? `${lowestGrade.credits} credits` : 'No saved grades yet'}</p>
                    </div>
                </CardContent>
            </Card>

            {chartData.length > 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle>Grade Distribution</CardTitle>
                        <CardDescription>A visual representation of your grades.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={chartData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis />
                                <Tooltip />
                                <Legend />
                                <Bar dataKey="Grade" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>
            )}

            <div>
                <div className="mb-4">
                    <h2 className="text-xl font-bold">Enter Your Grades</h2>
                    <p className="text-sm text-muted-foreground">Input your grades for each subject. Click save to update your summary.</p>
                </div>
                <div className="space-y-4">
                    {grades.length > 0 ? (
                        grades.map(g => (
                            <div key={g.subject} className="grid grid-cols-3 gap-2 items-center p-2 rounded-md even:bg-muted/50">
                                <label className="col-span-1 font-medium text-sm truncate">{g.subject}</label>
                                <Input
                                    type="number"
                                    placeholder="Grade"
                                    value={g.grade || ''}
                                    onChange={(e) => handleGradeChange(g.subject, e.target.value)}
                                    className="col-span-1"
                                />
                                <Input
                                    type="number"
                                    placeholder="Credits"
                                    value={g.credits || ''}
                                    onChange={(e) => handleCreditChange(g.subject, e.target.value)}
                                    className="col-span-1"
                                />
                            </div>
                        ))
                    ) : (
                         <div className="text-center text-muted-foreground py-12">
                            <p>No subjects found in your schedule.</p>
                            <p className="text-sm">Add subjects to your timetable or add a grade manually.</p>
                        </div>
                    )}
                    <div className="flex justify-end pt-4">
                        <Button onClick={handleSaveGrades}>Save Grades</Button>
                    </div>
                </div>
            </div>
            <Button 
                onClick={() => setIsAddGradeOpen(true)} 
                className="fixed bottom-20 right-4 md:bottom-8 md:right-8 h-14 w-14 rounded-full shadow-lg z-50 bg-primary hover:bg-primary/90 text-primary-foreground"
                size="icon"
                aria-label="Add grade"
            >
                <PlusCircle className="h-6 w-6" />
            </Button>
            <AddGradeDialog
                isOpen={isAddGradeOpen}
                setIsOpen={setIsAddGradeOpen}
                grades={grades}
                setGrades={setGrades}
            />
        </div>
    );
}
