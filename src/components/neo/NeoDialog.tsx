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
    React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> & { title?: string }
>(({ className, children, title, ...props }, ref) => (
    <NeoDialogPortal>
        <NeoDialogOverlay />
        <DialogPrimitive.Content
            ref={ref}
            className={`${styles.content} ${className || ''}`}
            {...props}
        >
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
        </DialogPrimitive.Content>
    </NeoDialogPortal>
))
NeoDialogContent.displayName = DialogPrimitive.Content.displayName

export {
    NeoDialog,
    NeoDialogTrigger,
    NeoDialogContent,
}
