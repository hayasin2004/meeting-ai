'use client'

import React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, MessageSquarePlus, FolderArchive, Settings, Sparkles } from 'lucide-react'
import styles from './sidebar.module.css'

export function Sidebar() {
    const pathname = usePathname()

    const links = [
        { href: '/dashboard', label: 'ダッシュボード', icon: LayoutDashboard },
        { href: '/meetings/new', label: '新規会議', icon: MessageSquarePlus },
        { href: '/groups', label: 'アーカイブ', icon: FolderArchive }, // Mapping Groups/Archives to existing route for now
        { href: '/settings', label: '設定', icon: Settings },
    ]

    return (
        <aside className={styles.sidebar}>
            <Link href="/" className={styles.logo}>
                <div className={styles.logoIcon}>M</div>
                MEETING.AI
            </Link>

            <nav className={styles.nav}>
                {links.map((link) => {
                    const isActive = pathname.startsWith(link.href)
                    const Icon = link.icon

                    // Special case for dashboard root matching
                    const isDashboard = link.href === '/dashboard' && pathname === '/dashboard'
                    // For others, startswith is usually fine, but let's be strict if needed.
                    // Actually, pathname might be /meetings/123. 'Live Room' maps to /meetings/new?
                    // Let's refine active logic.

                    let active = false;
                    if (link.href === '/dashboard') {
                        active = pathname === '/dashboard' || pathname === '/'; // If dashboard is root for logged in
                    } else {
                        active = pathname.startsWith(link.href);
                    }

                    return (
                        <Link
                            key={link.href}
                            href={link.href}
                            className={`${styles.navItem} ${active ? styles.navItemActive : ''}`}
                        >
                            <Icon className={styles.navIcon} size={20} />
                            {link.label}
                        </Link>
                    )
                })}
            </nav>

            <div className={styles.planCard}>
                <div className={styles.planTitle}>プラン: プロ</div>
                <div className={styles.planSubtitle}>今週20時間の節約</div>
            </div>
        </aside>
    )
}
