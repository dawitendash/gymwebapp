// Simple utility function for combining class names
// This replaces the clsx and tailwind-merge dependencies
export function cn(...classes: (string | undefined | null | false)[]) {
    return classes.filter(Boolean).join(' ');
}
