"use client"

import * as React from "react"
import { Moon, Sun, Monitor, Palette } from "lucide-react"
import { useTheme } from "next-themes"

import { Button } from "@/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuSub,
    DropdownMenuSubContent,
    DropdownMenuSubTrigger,
    DropdownMenuPortal,
} from "@/components/ui/dropdown-menu"

export function ThemeToggle() {
    const { setTheme, theme, resolvedTheme } = useTheme()

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon">
                    <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                    <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                    <span className="sr-only">Toggle theme</span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuSub>
                    <DropdownMenuSubTrigger>
                        <Monitor className="mr-2 h-4 w-4" />
                        <span>Mode</span>
                    </DropdownMenuSubTrigger>
                    <DropdownMenuPortal>
                        <DropdownMenuSubContent>
                            <DropdownMenuItem onClick={() => setTheme("light")}>
                                <Sun className="mr-2 h-4 w-4" />
                                Light
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setTheme("dark")}>
                                <Moon className="mr-2 h-4 w-4" />
                                Dark
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setTheme("system")}>
                                <Monitor className="mr-2 h-4 w-4" />
                                System
                            </DropdownMenuItem>
                        </DropdownMenuSubContent>
                    </DropdownMenuPortal>
                </DropdownMenuSub>

                <DropdownMenuSub>
                    <DropdownMenuSubTrigger>
                        <Palette className="mr-2 h-4 w-4" />
                        <span>Style</span>
                    </DropdownMenuSubTrigger>
                    <DropdownMenuPortal>
                        <DropdownMenuSubContent>
                            <DropdownMenuItem onClick={() => {
                                // To keep the current mode but switch style, we need to handle this carefully.
                                // next-themes handles 'theme' as the value in localStorage.
                                // We are using data-theme attribute for styles.
                                // Actually next-themes default behavior is setting class="theme".
                                // We want to combine mode (light/dark) + style (pop/casual).
                                // But next-themes 'theme' is usually single string.
                                // If we want multiple themes, we might need to set 'theme' to 'light-pop', 'dark-pop' etc.
                                // OR we can use the 'resolvedTheme' to check mode and then apply style?
                                // Wait, next-themes supports simple string themes. 
                                // Creating a custom implementation might be complex.
                                // SIMPLIFICATION: usage of `data-theme` attribute by next-themes is possible if we configure it?
                                // OR just use separate state/context for "Style" if next-themes is only for Mode?

                                // ALTERNATIVE: Let's use `next-themes` to manage the `data-theme` attribute directly!
                                // But wait, `next-themes` manages `class="dark"` by default.
                                // If we want to support styles, maybe we should just set the theme to "pop" or "casual"?
                                // BUT "pop" needs to work in both Light and Dark modes.
                                // If I set theme to "pop", does it support dark mode? 
                                // No, usually "pop" is one theme.

                                // REVISED APPROACH:
                                // Let's assume the user toggles Light/Dark via standard means.
                                // And for Style, we might just inject a class or data-attribute to the body manually?
                                // OR we can define themes like: "light", "dark", "pop-light", "pop-dark", "casual-light", "casual-dark".
                                // This seems safest with next-themes.

                                // Let's try creating a "Style" context or just direct DOM manipulation for now?
                                // No, that's messy.

                                // Let's stick to the plan: `data-theme="pop"`.
                                // How to make `next-themes` set `data-theme`?
                                // We can't easily with just `setTheme`.

                                // ACTUALLY: The easiest way to handle "Style" separate from "Mode" is to specificy 
                                // specific themes in `next-themes` like "light", "dark", "pop", "casual"?
                                // But "pop" has valid .dark styles in my CSS: `.dark[data-theme="pop"]`.
                                // This implies "pop" is an attribute, not the whole class.

                                // Let's use a separate logic for Style.
                                document.documentElement.setAttribute('data-theme', 'pop')
                                localStorage.setItem('app-style', 'pop')
                            }}>
                                Pop
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => {
                                document.documentElement.setAttribute('data-theme', 'casual')
                                localStorage.setItem('app-style', 'casual')
                            }}>
                                Casual
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => {
                                document.documentElement.removeAttribute('data-theme')
                                localStorage.removeItem('app-style')
                            }}>
                                Formal (Default)
                            </DropdownMenuItem>
                        </DropdownMenuSubContent>
                    </DropdownMenuPortal>
                </DropdownMenuSub>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
