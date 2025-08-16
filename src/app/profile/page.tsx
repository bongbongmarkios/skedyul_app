
'use client';

import { useRef, useState, useEffect } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { User, Mail, Phone, MapPin, Camera, ChevronLeft, School, BookOpen, Edit } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import useLocalStorage from '@/hooks/use-local-storage';
import { Skeleton } from '@/components/ui/skeleton';
import { ImageCropDialog } from '@/components/profile/image-crop-dialog';
import { EditProfileDialog } from '@/components/profile/edit-profile-dialog';
import { cn } from '@/lib/utils';

export interface UserProfile {
    name: string;
    program: string;
    year: string;
    section: string;
    school: string;
    email: string;
    phone: string;
    location: string;
}

export default function ProfilePage({ params, searchParams }: { params: any, searchParams: any }) {
    const router = useRouter();
    const [profile, setProfile] = useLocalStorage<UserProfile>('userProfile', {
        name: 'Alex Doe',
        program: 'B.S. in Computer Science',
        year: '3rd Year',
        section: 'A-1',
        school: 'University of Skedyul',
        email: 'alex.doe@skedyul.app',
        phone: '(123) 456-7890',
        location: 'San Francisco, CA',
    });
    const [profilePic, setProfilePic] = useLocalStorage<string | null>('profilePic', null);
    const [coverPhoto, setCoverPhoto] = useLocalStorage<string | null>('coverPhoto', null);
    const [isClient, setIsClient] = useState(false);
    
    // State for cropping
    const [cropImageSrc, setCropImageSrc] = useState<string | null>(null);
    const [cropAspect, setCropAspect] = useState(1);
    const [isCropDialogOpen, setIsCropDialogOpen] = useState(false);
    const [cropTarget, setCropTarget] = useState<'profile' | 'cover' | null>(null);
    const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);


    const profileInputRef = useRef<HTMLInputElement>(null);
    const coverInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        setIsClient(true);
    }, []);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>, target: 'profile' | 'cover', aspect: number) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                setCropImageSrc(e.target?.result as string);
                setCropTarget(target);
                setCropAspect(aspect);
                setIsCropDialogOpen(true);
            };
            reader.readAsDataURL(file);
        }
        // Reset file input to allow re-selection of the same file
        event.target.value = '';
    };

    const handleCropComplete = (croppedImageUrl: string) => {
        if (cropTarget === 'profile') {
            setProfilePic(croppedImageUrl);
        } else if (cropTarget === 'cover') {
            setCoverPhoto(croppedImageUrl);
        }
        setIsCropDialogOpen(false);
        setCropImageSrc(null);
        setCropTarget(null);
    };

    return (
        <div className="flex flex-col h-full">
            <header className="p-4 border-b flex items-center justify-between relative">
                <Button 
                    variant="ghost" 
                    size="icon" 
                    className="md:left-4" 
                    onClick={() => router.back()}
                    aria-label="Go back"
                >
                    <ChevronLeft className="w-6 h-6" />
                </Button>
                <h1 className="text-xl font-bold font-headline absolute left-1/2 -translate-x-1/2">Profile</h1>
                <Button variant="ghost" size="icon" onClick={() => setIsEditProfileOpen(true)}>
                    <Edit className="w-5 h-5" />
                    <span className="sr-only">Edit Profile</span>
                </Button>
            </header>
            <main className="flex-1 overflow-auto bg-muted/40">
                <div className="relative">
                    <div className="h-48 md:h-64 w-full bg-primary/20 relative group">
                        {!isClient ? (
                             <Skeleton className="w-full h-full" />
                        ) : (
                            <Image
                                src={coverPhoto || "https://placehold.co/1200x400.png"}
                                alt="Cover photo"
                                fill
                                style={{ objectFit: 'cover' }}
                                className="w-full h-full"
                                data-ai-hint="abstract background"
                                key={coverPhoto || 'cover-placeholder'}
                            />
                        )}
                         <button onClick={() => coverInputRef.current?.click()} className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <Camera className="w-8 h-8 text-white" />
                        </button>
                    </div>
                    <div className="absolute -bottom-16 left-8">
                        <div className="w-32 h-32 md:w-40 md:h-40 rounded-full bg-background border-4 border-background shadow-lg relative group">
                             {!isClient ? (
                                <Skeleton className="w-full h-full rounded-full" />
                             ) : (
                                <Image
                                    src={profilePic || "https://placehold.co/160x160.png"}
                                    alt="Profile picture"
                                    fill
                                    style={{ objectFit: 'cover' }}
                                    className="rounded-full"
                                    data-ai-hint="person portrait"
                                    key={profilePic || 'profile-placeholder'}
                                />
                             )}
                            <button onClick={() => profileInputRef.current?.click()} className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <Camera className="w-8 h-8 text-white" />
                            </button>
                        </div>
                    </div>
                </div>
                
                <input
                    type="file"
                    ref={profileInputRef}
                    onChange={(e) => handleFileChange(e, 'profile', 1 / 1)}
                    accept="image/*"
                    className="hidden"
                />
                 <input
                    type="file"
                    ref={coverInputRef}
                    onChange={(e) => handleFileChange(e, 'cover', 16 / 6)}
                    accept="image/*"
                    className="hidden"
                />

                {/* Profile Header */}
                <div className="pt-20 px-8 pb-4 border-b">
                    <div className="flex justify-between items-center">
                        <div>
                            <h2 className="text-2xl md:text-3xl font-bold">{isClient ? profile.name : <Skeleton className="h-8 w-48" />}</h2>
                            <div className="text-muted-foreground mt-1 text-sm md:text-base">
                                {isClient ? (
                                    <div className="flex flex-col md:flex-row md:flex-wrap md:items-center md:gap-x-4 gap-y-1">
                                        <div className="font-medium">{profile.program}</div>
                                        <div>{profile.year} - {profile.section}</div>
                                    </div>
                                ) : (
                                    <div className="space-y-2">
                                        <Skeleton className="h-4 w-56" />
                                        <Skeleton className="h-4 w-40" />
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
                
                {/* Profile Content */}
                <div className="p-8 grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="md:col-span-1">
                        <Card>
                            <CardContent className="pt-6">
                                <h3 className="font-semibold mb-4">About Me</h3>
                                <div className="space-y-3 text-sm">
                                    <div className="flex items-center">
                                        <School className="w-4 h-4 mr-2 text-muted-foreground" />
                                        <span>{isClient ? profile.school : <Skeleton className="h-4 w-40" />}</span>
                                    </div>
                                    <div className="flex items-center">
                                        <MapPin className="w-4 h-4 mr-2 text-muted-foreground" />
                                        <span>{isClient ? profile.location : <Skeleton className="h-4 w-24" />}</span>
                                    </div>
                                    <div className="flex items-center">
                                        <Mail className="w-4 h-4 mr-2 text-muted-foreground" />
                                        <span>{isClient ? profile.email : <Skeleton className="h-4 w-40" />}</span>
                                    </div>
                                    <div className="flex items-center">
                                        <Phone className="w-4 h-4 mr-2 text-muted-foreground" />
                                        <span>{isClient ? profile.phone : <Skeleton className="h-4 w-32" />}</span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                    <div className="md:col-span-2">
                        <Card>
                           <CardContent className="pt-6">
                             <h3 className="font-semibold mb-4">Activity Feed</h3>
                             <div className="text-center text-muted-foreground py-12">
                                <p>No recent activity.</p>
                             </div>
                           </CardContent>
                        </Card>
                    </div>
                </div>
            </main>
            <ImageCropDialog
                isOpen={isCropDialogOpen}
                onClose={() => setIsCropDialogOpen(false)}
                imageSrc={cropImageSrc}
                aspect={cropAspect}
                onCropComplete={handleCropComplete}
            />
            <EditProfileDialog 
                isOpen={isEditProfileOpen}
                setIsOpen={setIsEditProfileOpen}
                profile={profile}
                setProfile={setProfile}
            />
        </div>
    );

    
}

    