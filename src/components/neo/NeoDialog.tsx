import * as React from "react"
import * as DialogPrimitive from "@radix-ui/react-dialog"
import { X } from "lucide-react"
import styles from "./NeoDialog.module.css"

const NeoDialog = DialogPrimitive.Root

const NeoDialogTrigger = DialogPrimitive.Trigger

const NeoDialogPortal = DialogPrimitive.Portal

const NeoDialogOverlay = React.forwardRef<
    React.ElementRef<typeof DialogPrimitive.Overlay>,
    React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>
>(({ className, ...props }, ref) => (
    <DialogPrimitive.Overlay
        ref={ref}
        className={styles.overlay}
        {...props}
    />
))
NeoDialogOverlay.displayName = DialogPrimitive.Overlay.displayName

const NeoDialogContent = React.forwardRef<
    React.ElementRef<typeof DialogPrimitive.Content>,
    React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> & { title?: string; variant?: 'default' | 'presentation' }
>(({ className, children, title, variant = 'default', ...props }, ref) => (
    <NeoDialogPortal>
        <NeoDialogOverlay className={variant === 'presentation' ? styles.overlayPresentation : styles.overlay} style={variant === 'presentation' ? { backgroundColor: 'rgba(0,0,0,0.85)' } : undefined} />
        <DialogPrimitive.Content
            ref={ref}
            className={`${variant === 'presentation' ? styles.presentationContent : styles.content} ${className || ''}`}
            {...props}
        >
            {variant === 'presentation' ? (
                <>
                    <div className={styles.presentationHeader}>
                        <DialogPrimitive.Title className={styles.visuallyHidden}>
                            {title || 'Presentation'}
                        </DialogPrimitive.Title>
                        <DialogPrimitive.Close className={styles.presentationCloseButton} aria-label="Close">
                            <X size={24} />
                        </DialogPrimitive.Close>
                    </div>
                    <div className={styles.presentationBody}>
                        {children}
                    </div>
                </>
            ) : (
                <>
                    <div className={styles.header}>
                        <DialogPrimitive.Title className={styles.title}>
                            {title || 'Dialog'}
                        </DialogPrimitive.Title>
                        <DialogPrimitive.Close className={styles.closeButton} aria-label="Close">
                            <X size={20} />
                        </DialogPrimitive.Close>
                    </div>
                    <div className={styles.body}>
                        {children}
                    </div>
                </>
            )}
        </DialogPrimitive.Content>
    </NeoDialogPortal>
))
NeoDialogContent.displayName = DialogPrimitive.Content.displayName

export {
    NeoDialog,
    NeoDialogTrigger,
    NeoDialogContent,
}
