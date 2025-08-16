
'use client';

import { useRef, useState, useEffect } from 'react';
import Image from 'next/image';
import { User, Mail, Phone, MapPin, Camera } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import useLocalStorage from '@/hooks/use-local-storage';
import { Skeleton } from '@/components/ui/skeleton';

export default function ProfilePage() {
    const [profilePic, setProfilePic] = useLocalStorage<string | null>('profilePic', null);
    const [coverPhoto, setCoverPhoto] = useLocalStorage<string | null>('coverPhoto', null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const coverInputRef = useRef<HTMLInputElement>(null);
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
    }, []);

    const handleProfilePicChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                setProfilePic(e.target?.result as string);
            };
            reader.readAsDataURL(file);
        }
    };
    
    const handleCoverPhotoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
         const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                setCoverPhoto(e.target?.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    return (
        <div className="flex flex-col h-full">
            <header className="p-4 border-b">
                <h1 className="text-2xl font-bold font-headline">Profile</h1>
                <p className="text-muted-foreground">Manage your profile information.</p>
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
                                layout="fill"
                                objectFit="cover"
                                className="w-full h-full"
                                data-ai-hint="abstract background"
                                key={coverPhoto}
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
                                    layout="fill"
                                    objectFit="cover"
                                    className="rounded-full"
                                    data-ai-hint="person portrait"
                                    key={profilePic}
                                />
                             )}
                            <button onClick={() => fileInputRef.current?.click()} className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <Camera className="w-8 h-8 text-white" />
                            </button>
                        </div>
                    </div>
                </div>
                
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleProfilePicChange}
                    accept="image/*"
                    className="hidden"
                />
                 <input
                    type="file"
                    ref={coverInputRef}
                    onChange={handleCoverPhotoChange}
                    accept="image/*"
                    className="hidden"
                />

                {/* Profile Header */}
                <div className="pt-20 px-8 pb-4 border-b">
                    <div className="flex justify-between items-center">
                        <div>
                            <h2 className="text-3xl font-bold">Alex Doe</h2>
                            <p className="text-muted-foreground">Student at University of Skedyul</p>
                        </div>
                        <Button>Edit Profile</Button>
                    </div>
                </div>
                
                {/* Profile Content */}
                <div className="p-8 grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="md:col-span-1">
                        <Card>
                            <CardContent className="pt-6">
                                <h3 className="font-semibold mb-4">About Me</h3>
                                <p className="text-sm text-muted-foreground mb-4">
                                    A passionate learner and tech enthusiast, currently navigating the world of computer science.
                                </p>
                                <div className="space-y-3 text-sm">
                                    <div className="flex items-center">
                                        <Mail className="w-4 h-4 mr-2 text-muted-foreground" />
                                        <span>alex.doe@skedyul.app</span>
                                    </div>
                                    <div className="flex items-center">
                                        <Phone className="w-4 h-4 mr-2 text-muted-foreground" />
                                        <span>(123) 456-7890</span>
                                    </div>
                                    <div className="flex items-center">
                                        <MapPin className="w-4 h-4 mr-2 text-muted-foreground" />
                                        <span>San Francisco, CA</span>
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
        </div>
    );
}
