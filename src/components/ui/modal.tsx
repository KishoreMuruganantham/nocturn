'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-media-query';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import {
    Drawer,
    DrawerClose,
    DrawerContent,
    DrawerDescription,
    DrawerFooter,
    DrawerHeader,
    DrawerTitle,
    DrawerTrigger,
} from '@/components/ui/nocturn-drawer';

const ModalContext = React.createContext<{ isMobile: boolean } | null>(null);

function useModalContext() {
    const context = React.useContext(ModalContext);
    if (!context) {
        throw new Error('Trigger or Content must be used within <Modal>');
    }
    return context;
}

type ModalProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    children: React.ReactNode;
    dialogProps?: React.ComponentProps<typeof Dialog>;
    drawerProps?: React.ComponentProps<typeof Drawer>;
};

const Modal = ({ dialogProps, open, onOpenChange, drawerProps, children }: ModalProps) => {
    const isMobile = useIsMobile();
    const Component = isMobile ? Drawer : Dialog;
    const props = isMobile ? drawerProps : dialogProps;

    return (
        <ModalContext.Provider value={{ isMobile }}>
            <Component open={open} onOpenChange={onOpenChange} {...props}>
                {children}
            </Component>
        </ModalContext.Provider>
    );
};

const ModalTrigger = ({ className, children, asChild, ...rest }: { className?: string; children: React.ReactNode; asChild?: boolean } & Record<string, unknown>) => {
    const { isMobile } = useModalContext();
    const Component = isMobile ? DrawerTrigger : DialogTrigger;
    return <Component className={className} asChild={asChild} {...rest}>{children}</Component>;
};

const ModalClose = ({ className, children, asChild }: { className?: string; children?: React.ReactNode; asChild?: boolean }) => {
    const { isMobile } = useModalContext();
    const Component = isMobile ? DrawerClose : DialogClose;
    return <Component className={className} asChild={asChild}>{children}</Component>;
};

const ModalContent = ({ className, children }: { className?: string; children: React.ReactNode }) => {
    const { isMobile } = useModalContext();
    const Component = isMobile ? DrawerContent : DialogContent;
    return <Component className={className}>{children}</Component>;
};

const ModalHeader = ({ className, ...props }: React.ComponentProps<'div'>) => {
    const { isMobile } = useModalContext();
    const Component = isMobile ? DrawerHeader : DialogHeader;
    return <Component className={className} {...props} />;
};

const ModalTitle = ({ className, children }: { className?: string; children: React.ReactNode }) => {
    const { isMobile } = useModalContext();
    const Component = isMobile ? DrawerTitle : DialogTitle;
    return <Component className={className}>{children}</Component>;
};

const ModalDescription = ({ className, children }: { className?: string; children: React.ReactNode }) => {
    const { isMobile } = useModalContext();
    const Component = isMobile ? DrawerDescription : DialogDescription;
    return <Component className={className}>{children}</Component>;
};

const ModalBody = ({ className, ...props }: React.ComponentProps<'div'>) => {
    return <div className={cn('px-4 py-6', className)} {...props} />;
};

const ModalFooter = ({ className, ...props }: React.ComponentProps<'div'>) => {
    const { isMobile } = useModalContext();
    const Component = isMobile ? DrawerFooter : DialogFooter;
    return <Component className={className} {...props} />;
};

export {
    Modal,
    ModalTrigger,
    ModalClose,
    ModalContent,
    ModalDescription,
    ModalHeader,
    ModalTitle,
    ModalBody,
    ModalFooter,
};
