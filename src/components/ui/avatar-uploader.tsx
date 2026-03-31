'use client';

import React from 'react';
import Cropper, { Area, Point } from 'react-easy-crop';
import {
    Modal,
    ModalBody,
    ModalContent,
    ModalFooter,
    ModalHeader,
    ModalTitle,
    ModalTrigger,
} from '@/components/ui/modal';
import { Input } from '@/components/ui/input';

interface Props {
    children: React.ReactNode;
    onUpload: (file: File) => Promise<{ success: boolean }>;
    aspect?: number;
    maxSizeMB?: number;
    acceptedTypes?: string[];
}

export function AvatarUploader({
    children,
    onUpload,
    aspect = 1,
    maxSizeMB = 20,
    acceptedTypes = ['jpeg', 'jpg', 'png', 'webp'],
}: Props) {
    const [crop, setCrop] = React.useState<Point>({ x: 0, y: 0 });
    const [zoom, setZoom] = React.useState<number>(1);
    const [isPending, setIsPending] = React.useState<boolean>(false);
    const [photo, setPhoto] = React.useState<{ url: string; file: File | null }>({ url: '', file: null });
    const [croppedAreaPixels, setCroppedAreaPixels] = React.useState<Area | null>(null);
    const [open, onOpenChange] = React.useState<boolean>(false);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const ext = file.name.substring(file.name.lastIndexOf('.') + 1);
        if (!acceptedTypes.includes(ext)) return;
        if (parseFloat(String(file.size)) / (1024 * 1024) >= maxSizeMB) return;
        setPhoto({ url: URL.createObjectURL(file), file });
    };

    const handleCropComplete = (_: Area, croppedPixels: Area) => {
        setCroppedAreaPixels(croppedPixels);
    };

    const handleUpdate = async () => {
        if (photo?.file && croppedAreaPixels) {
            setIsPending(true);
            try {
                const croppedImg = await getCroppedImg(photo.url, croppedAreaPixels);
                if (!croppedImg || !croppedImg.file) return;
                const file = new File([croppedImg.file], photo.file?.name ?? 'cropped.jpeg', { type: photo.file?.type ?? 'image/jpeg' });
                await onUpload(file);
                setPhoto({ url: '', file: null });
                onOpenChange(false);
            } finally {
                setIsPending(false);
            }
        }
    };

    return (
        <Modal open={open} onOpenChange={onOpenChange} drawerProps={{ dismissible: !photo?.file }}>
            <ModalTrigger asChild>{children}</ModalTrigger>
            <ModalContent className="h-max md:max-w-md">
                <ModalHeader>
                    <ModalTitle>Upload Image</ModalTitle>
                </ModalHeader>
                <ModalBody className="space-y-2">
                    <Input disabled={isPending} onChange={handleFileChange} type="file" accept="image/*" />
                    {photo?.file && (
                        <div className="bg-white/5 relative aspect-square w-full overflow-hidden rounded-lg">
                            <Cropper
                                image={photo.url}
                                crop={crop}
                                zoom={zoom}
                                aspect={aspect}
                                onCropChange={setCrop}
                                onZoomChange={setZoom}
                                onCropComplete={handleCropComplete}
                                classes={{ containerClassName: isPending ? 'opacity-80 pointer-events-none' : '' }}
                            />
                        </div>
                    )}
                </ModalBody>
                <ModalFooter className="grid w-full grid-cols-2">
                    <button
                        type="button"
                        className="w-full rounded-md border border-white/10 bg-transparent px-4 py-2 text-sm text-white hover:bg-white/5 transition-colors disabled:opacity-50"
                        disabled={isPending}
                        onClick={() => onOpenChange(false)}
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={handleUpdate}
                        disabled={isPending}
                        className="w-full rounded-md bg-amber-500 px-4 py-2 text-sm text-black font-medium hover:bg-amber-400 transition-colors disabled:opacity-50"
                    >
                        {isPending ? 'Uploading...' : 'Update'}
                    </button>
                </ModalFooter>
            </ModalContent>
        </Modal>
    );
}

const createImage = (url: string): Promise<HTMLImageElement> =>
    new Promise((resolve, reject) => {
        const image = new Image();
        image.addEventListener('load', () => resolve(image));
        image.addEventListener('error', (error) => reject(error));
        image.setAttribute('crossOrigin', 'anonymous');
        image.src = url;
    });

function getRadianAngle(degreeValue: number): number {
    return (degreeValue * Math.PI) / 180;
}

function rotateSize(width: number, height: number, rotation: number) {
    const rotRad = getRadianAngle(rotation);
    return {
        width: Math.abs(Math.cos(rotRad) * width) + Math.abs(Math.sin(rotRad) * height),
        height: Math.abs(Math.sin(rotRad) * width) + Math.abs(Math.cos(rotRad) * height),
    };
}

async function getCroppedImg(imageSrc: string, pixelCrop: Area, rotation = 0, flip = { horizontal: false, vertical: false }): Promise<{ url: string; file: Blob | null } | null> {
    const image = await createImage(imageSrc);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const rotRad = getRadianAngle(rotation);
    const { width: bBoxWidth, height: bBoxHeight } = rotateSize(image.width, image.height, rotation);
    canvas.width = bBoxWidth;
    canvas.height = bBoxHeight;
    ctx.translate(bBoxWidth / 2, bBoxHeight / 2);
    ctx.rotate(rotRad);
    ctx.scale(flip.horizontal ? -1 : 1, flip.vertical ? -1 : 1);
    ctx.translate(-image.width / 2, -image.height / 2);
    ctx.drawImage(image, 0, 0);

    const data = ctx.getImageData(pixelCrop.x, pixelCrop.y, pixelCrop.width, pixelCrop.height);
    canvas.width = pixelCrop.width;
    canvas.height = pixelCrop.height;
    ctx.putImageData(data, 0, 0);

    return new Promise((resolve, reject) => {
        canvas.toBlob((file) => {
            if (!file) { reject(new Error('Failed to crop')); return; }
            resolve({ url: URL.createObjectURL(file), file });
        });
    });
}
