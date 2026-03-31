'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { Separator } from '@/components/ui/separator';
import { AvatarUploader } from '@/components/ui/avatar-uploader';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';

export function AccountSettings() {
    const [photo, setPhoto] = React.useState<string>('');
    const [name, setName] = React.useState('');
    const [email, setEmail] = React.useState('');

    const handleUpload = async (file: File) => {
        setPhoto(URL.createObjectURL(file));
        return { success: true };
    };

    return (
        <section className="relative w-full px-4 py-10 rounded-2xl border border-white/[0.06] bg-white/[0.03] backdrop-blur-md">
            {/* Decorative bg */}
            <div aria-hidden className="absolute inset-0 isolate -z-10 opacity-40 overflow-hidden">
                <div className="absolute top-0 left-[15%] h-[600px] w-[600px] -translate-y-1/2 rounded-full opacity-[0.08] blur-[120px]" style={{ background: 'radial-gradient(circle, #f59e0b, transparent 70%)' }} />
            </div>
            <div className="mx-auto w-full max-w-4xl space-y-8">
                <div className="flex flex-col">
                    <h2 className="text-2xl font-bold text-white">Account Settings</h2>
                    <p className="text-neutral-400 text-base">
                        Manage your personal information and preferences.
                    </p>
                </div>
                <Separator />

                <div className="py-2">
                    <SectionColumns
                        title="Your Avatar"
                        description="An avatar is optional but recommended."
                    >
                        <AvatarUploader onUpload={handleUpload}>
                            <Avatar className="relative mx-auto h-20 w-20 cursor-pointer hover:opacity-50 transition-opacity">
                                <AvatarImage src={photo} />
                                <AvatarFallback className="border border-white/10 text-2xl font-bold bg-amber-500/20 text-amber-400">
                                    N
                                </AvatarFallback>
                            </Avatar>
                        </AvatarUploader>
                    </SectionColumns>
                    <Separator />
                    <SectionColumns
                        title="Your Name"
                        description="Please enter a display name you are comfortable with."
                    >
                        <div className="w-full space-y-1">
                            <Label className="sr-only">Name</Label>
                            <div className="flex w-full items-center justify-center gap-2">
                                <Input placeholder="Enter Your Name" value={name} onChange={(e) => setName(e.target.value)} />
                                <button
                                    type="button"
                                    className="shrink-0 rounded-md border border-white/10 bg-transparent px-4 py-2 text-xs md:text-sm text-white hover:bg-white/5 transition-colors"
                                >
                                    Save Changes
                                </button>
                            </div>
                            <p className="text-neutral-500 text-xs">Max 32 characters</p>
                        </div>
                    </SectionColumns>
                    <Separator />
                    <SectionColumns
                        title="Your Email"
                        description="Please enter a primary email address."
                    >
                        <Label className="sr-only">Email</Label>
                        <div className="flex w-full items-center justify-center gap-2">
                            <Input type="email" placeholder="Enter Your Email" value={email} onChange={(e) => setEmail(e.target.value)} />
                            <button
                                type="button"
                                className="shrink-0 rounded-md border border-white/10 bg-transparent px-4 py-2 text-xs md:text-sm text-white hover:bg-white/5 transition-colors"
                            >
                                Save Changes
                            </button>
                        </div>
                    </SectionColumns>
                </div>
            </div>
        </section>
    );
}

interface SectionColumnsType {
    title: string;
    description?: string;
    className?: string;
    children: React.ReactNode;
}

function SectionColumns({ title, description, children, className }: SectionColumnsType) {
    return (
        <div className="flex flex-col gap-4 py-6">
            <div className="w-full space-y-1">
                <h2 className="text-lg leading-none font-semibold text-white">{title}</h2>
                <p className="text-neutral-400 text-sm">{description}</p>
            </div>
            <div className={cn('w-full', className)}>{children}</div>
        </div>
    );
}
