"use client";

import { Dumbbell, Home, Settings, UserCircle2, Users, Utensils, Menu, X, ChevronDown, Bell, Search, LogOut, TrendingUp, BarChart3, Calendar } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type MenuItem = {
    id: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    href: string;
    badge?: number;
};

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();
    const router = useRouter();
    const [mounted, setMounted] = useState(false);
    const [theme, setTheme] = useState<"dark" | "light">("dark");
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const [notificationsOpen, setNotificationsOpen] = useState(false);

    // Sample notifications
    const [notifications] = useState([
        { id: 1, title: "አዲስ አባል ተመዝግቧል", time: "5 ደቂቃ በፊት", unread: true },
        { id: 2, title: "የክፍያ ማስታወሻ", time: "1 ሰዓት በፊት", unread: true },
        { id: 3, title: "የክፍል መርሀ ግብር ተሻሽሏል", time: "2 ሰዓት በፊት", unread: false },
        { id: 4, title: "የምዝገባ ደብዳቤ ተልኳል", time: "1 ቀን በፊት", unread: false },
    ]);

    useEffect(() => {
        setMounted(true);
        // Check for saved theme preference or use system preference
        const savedTheme = localStorage.getItem("theme") as "dark" | "light" | null;
        if (savedTheme) {
            setTheme(savedTheme);
        } else if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
            setTheme("dark");
        } else {
            setTheme("light");
        }
    }, []);

    useEffect(() => {
        if (mounted) {
            document.documentElement.classList.toggle("dark", theme === "dark");
            localStorage.setItem("theme", theme);
        }
    }, [theme, mounted]);

    const handleLogout = () => {
        // Add your logout logic here
        router.push("/");
    };

    const menuItems: MenuItem[] = [
        { id: "overview", label: "አጠቃላይ እይታ", icon: Home, href: "/dashboard" },
        { id: "members", label: "አባላት", icon: Users, href: "/dashboard/members", badge: 12 },
        { id: "trainers", label: "ሰልጣኞች", icon: UserCircle2, href: "/dashboard/trainers", badge: 3 },
        { id: "classes", label: "ክፍሎች", icon: Dumbbell, href: "/dashboard/classes", badge: 8 },
        { id: "nutrition", label: "አመጋገብ", icon: Utensils, href: "/dashboard/nutrition" },
        { id: "reports", label: "ሪፖርቶች", icon: BarChart3, href: "/dashboard/reports" },
        { id: "schedule", label: "መርሀ ግብር", icon: Calendar, href: "/dashboard/schedule" },
        { id: "settings", label: "ቅንብሮች", icon: Settings, href: "/dashboard/settings" },
    ];

    if (!mounted) {
        return null; // Prevent flash of wrong theme
    }

    return (
        <div className="flex h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
            {/* Mobile Menu Overlay */}
            {mobileMenuOpen && (
                <div
                    className="fixed inset-0 z-40 bg-gray-600 bg-opacity-75 md:hidden"
                    onClick={() => setMobileMenuOpen(false)}
                />
            )}

            {/* Sidebar */}
            <div className={`fixed inset-y-0 left-0 z-50 w-64 transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0 ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
                }`}>
                <div className="flex flex-col h-full bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700">
                    {/* Logo and Close Button */}
                    <div className="flex items-center justify-between h-16 px-4 border-b border-gray-200 dark:border-gray-700">
                        <div className="flex items-center">
                            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-500 to-teal-400 flex items-center justify-center">
                                <Dumbbell className="h-5 w-5 text-white" />
                            </div>
                            <h1 className="ml-3 text-xl font-bold text-gray-900 dark:text-white">የጂም ዳሽቦርድ</h1>
                        </div>
                        <button
                            onClick={() => setMobileMenuOpen(false)}
                            className="md:hidden text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                        >
                            <X className="h-6 w-6" />
                        </button>
                    </div>

                    {/* Navigation */}
                    <div className="flex-1 overflow-y-auto py-4">
                        <nav className="space-y-1 px-3">
                            {menuItems.map((item) => {
                                const isActive = pathname === item.href ||
                                    (item.href !== "/dashboard" && pathname.startsWith(item.href));
                                const Icon = item.icon;

                                return (
                                    <Link
                                        key={item.id}
                                        href={item.href}
                                        onClick={() => setMobileMenuOpen(false)}
                                        className={`group flex items-center justify-between px-3 py-2.5 text-sm rounded-lg transition-all duration-200 ${isActive
                                            ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg'
                                            : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700'
                                            }`}
                                    >
                                        <div className="flex items-center">
                                            <Icon
                                                className={`h-5 w-5 mr-3 ${isActive
                                                    ? 'text-white'
                                                    : 'text-gray-400 group-hover:text-gray-600 dark:text-gray-400 dark:group-hover:text-gray-300'
                                                    }`}
                                            />
                                            {item.label}
                                        </div>
                                        {item.badge && (
                                            <span className={`inline-flex items-center justify-center h-5 min-w-[1.25rem] px-1.5 rounded-full text-xs font-medium ${isActive
                                                ? 'bg-white/20 text-white'
                                                : 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'
                                                }`}>
                                                {item.badge}
                                            </span>
                                        )}
                                    </Link>
                                );
                            })}
                        </nav>
                    </div>

                    {/* Bottom Section */}
                    <div className="border-t border-gray-200 dark:border-gray-700 p-4 space-y-4">
                        {/* Theme Toggle */}
                        <button
                            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                            className="w-full flex items-center justify-center px-4 py-2.5 rounded-lg text-sm font-medium bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 transition-all duration-200"
                        >
                            {theme === "dark" ? (
                                <>
                                    <svg
                                        className="mr-2 h-5 w-5"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
                                        />
                                    </svg>
                                    የብርሃን ሞድ
                                </>
                            ) : (
                                <>
                                    <svg
                                        className="mr-2 h-5 w-5"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
                                        />
                                    </svg>
                                    የጨለማ ሞድ
                                </>
                            )}
                        </button>

                        {/* User Profile */}
                        <div className="relative">
                            <button
                                onClick={() => setUserMenuOpen(!userMenuOpen)}
                                className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
                            >
                                <div className="flex items-center">
                                    <div className="h-9 w-9 rounded-full bg-gradient-to-br from-blue-400 to-teal-400 flex items-center justify-center text-white font-bold shadow-md">
                                        አ
                                    </div>
                                    <div className="ml-3 text-left">
                                        <p className="text-sm font-medium text-gray-900 dark:text-white">አስተዳዳሪ</p>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">Admin</p>
                                    </div>
                                </div>
                                <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform duration-200 ${userMenuOpen ? 'rotate-180' : ''}`} />
                            </button>

                            {/* Dropdown Menu */}
                            {userMenuOpen && (
                                <div className="absolute bottom-full left-0 right-0 mb-2 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                                    <div className="py-1">
                                        <Link
                                            href="/dashboard/profile"
                                            className="flex items-center px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
                                            onClick={() => setUserMenuOpen(false)}
                                        >
                                            <UserCircle2 className="h-4 w-4 mr-3" />
                                            መገለጫ ያርትዑ
                                        </Link>
                                        <button
                                            onClick={handleLogout}
                                            className="flex items-center w-full px-4 py-2.5 text-sm text-red-600 hover:bg-gray-100 dark:text-red-400 dark:hover:bg-gray-700"
                                        >
                                            <LogOut className="h-4 w-4 mr-3" />
                                            ይውጡ
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col overflow-hidden">
                {/* Top Header */}
                <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                    <div className="px-4 sm:px-6 lg:px-8">
                        <div className="flex items-center justify-between h-16">
                            {/* Mobile menu button */}
                            <button
                                onClick={() => setMobileMenuOpen(true)}
                                className="md:hidden p-2 rounded-lg text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                            >
                                <Menu className="h-6 w-6" />
                            </button>

                            {/* Search Bar */}
                            <div className="flex-1 max-w-xl mx-4">
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                                    <input
                                        type="search"
                                        placeholder="ፍለጋ..."
                                        className="w-full pl-10 pr-4 py-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                                    />
                                </div>
                            </div>

                            {/* Right Side Items */}
                            <div className="flex items-center space-x-3">
                                {/* Notifications */}
                                <div className="relative">
                                    <button
                                        onClick={() => setNotificationsOpen(!notificationsOpen)}
                                        className="p-2 rounded-lg text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 relative"
                                    >
                                        <Bell className="h-5 w-5" />
                                        <span className="absolute -top-1 -right-1 h-3 w-3 bg-red-500 rounded-full border-2 border-white dark:border-gray-800"></span>
                                    </button>

                                    {/* Notifications Dropdown */}
                                    {notificationsOpen && (
                                        <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden z-50">
                                            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                                                <div className="flex items-center justify-between">
                                                    <h3 className="font-semibold text-gray-900 dark:text-white">ማሳወቂያዎች</h3>
                                                    <span className="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 cursor-pointer">
                                                        ሁሉንም ምልክት ያድርጉ
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="max-h-96 overflow-y-auto">
                                                {notifications.map((notification) => (
                                                    <div
                                                        key={notification.id}
                                                        className={`p-4 border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 ${notification.unread ? 'bg-blue-50/50 dark:bg-blue-900/10' : ''
                                                            }`}
                                                    >
                                                        <div className="flex items-start">
                                                            <div className={`h-2 w-2 rounded-full mt-1.5 flex-shrink-0 ${notification.unread ? 'bg-blue-500' : 'bg-gray-300 dark:bg-gray-600'
                                                                }`} />
                                                            <div className="ml-3 flex-1">
                                                                <p className="text-sm font-medium text-gray-900 dark:text-white">
                                                                    {notification.title}
                                                                </p>
                                                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                                                    {notification.time}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                            <div className="p-4 border-t border-gray-200 dark:border-gray-700">
                                                <Link
                                                    href="/dashboard/notifications"
                                                    className="block text-center text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300"
                                                    onClick={() => setNotificationsOpen(false)}
                                                >
                                                    ሁሉንም ይመልከቱ
                                                </Link>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Quick Stats */}
                                <div className="hidden md:flex items-center space-x-6">
                                    <div className="text-right">
                                        <p className="text-xs text-gray-500 dark:text-gray-400">ዛሬ የተመዘገቡት</p>
                                        <p className="text-sm font-semibold text-gray-900 dark:text-white">5 አባላት</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-xs text-gray-500 dark:text-gray-400">አጠቃላይ ገቢ</p>
                                        <p className="text-sm font-semibold text-gray-900 dark:text-white">₵25,000</p>
                                    </div>
                                </div>

                                {/* Separator */}
                                <div className="h-6 w-px bg-gray-200 dark:bg-gray-700"></div>

                                {/* Quick Actions */}
                                <Link
                                    href="/dashboard/members/new"
                                    className="hidden md:inline-flex items-center px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white text-sm font-medium rounded-lg hover:from-blue-600 hover:to-blue-700 shadow-lg hover:shadow-xl transition-all duration-200"
                                >
                                    <Users className="h-4 w-4 mr-2" />
                                    አዲስ አባል
                                </Link>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Main content area */}
                <main className="flex-1 overflow-y-auto">
                    <div className="py-6">
                        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
                            {/* Page Header */}
                            <div className="mb-8">
                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                                    <div>
                                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                                            {menuItems.find(item => pathname.startsWith(item.href))?.label || 'ዳሽቦርድ'}
                                        </h1>
                                        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                                            የጂም አስተዳደር ስርዓት
                                        </p>
                                    </div>
                                    <div className="mt-4 sm:mt-0 flex items-center space-x-3">
                                        <Link
                                            href="/"
                                            className="inline-flex items-center px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                                        >
                                            ዋና ገጽ
                                        </Link>
                                        <button className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-teal-500 to-teal-600 rounded-lg hover:from-teal-600 hover:to-teal-700 shadow-lg hover:shadow-xl transition-all duration-200">
                                            <TrendingUp className="h-4 w-4 mr-2" />
                                            ሪፖርት ይግኙ
                                        </button>
                                    </div>
                                </div>

                                {/* Breadcrumb */}
                                <nav className="mt-6 flex" aria-label="Breadcrumb">
                                    <ol className="flex items-center space-x-2">
                                        <li>
                                            <Link href="/dashboard" className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 text-sm">
                                                ዳሽቦርድ
                                            </Link>
                                        </li>
                                        {pathname !== '/dashboard' && (
                                            <>
                                                <li>
                                                    <ChevronDown className="h-4 w-4 text-gray-400 rotate-270" />
                                                </li>
                                                <li>
                                                    <span className="text-gray-700 dark:text-gray-300 text-sm font-medium">
                                                        {menuItems.find(item => pathname.startsWith(item.href))?.label}
                                                    </span>
                                                </li>
                                            </>
                                        )}
                                    </ol>
                                </nav>
                            </div>

                            {/* Content */}
                            {children}
                        </div>
                    </div>
                </main>

                {/* Footer */}
                <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 py-4 px-6">
                    <div className="max-w-7xl mx-auto">
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                © 2024 ሃቢብ በላይ ጂም ሃውስ. መብቶች በተጠበቁ ናቸው.
                            </p>
                            <div className="mt-2 md:mt-0 flex items-center space-x-4">
                                <Link href="/dashboard/help" className="text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300">
                                    እርዳታ
                                </Link>
                                <Link href="/dashboard/privacy" className="text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300">
                                    የግላዊነት ፖሊሲ
                                </Link>
                                <Link href="/dashboard/terms" className="text-sm text-gray:500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300">
                                    ውሎች
                                </Link>
                            </div>
                        </div>
                    </div>
                </footer>
            </div>

            {/* Close dropdowns when clicking outside */}
            {(userMenuOpen || notificationsOpen) && (
                <div
                    className="fixed inset-0 z-30"
                    onClick={() => {
                        setUserMenuOpen(false);
                        setNotificationsOpen(false);
                    }}
                />
            )}
        </div>
    );
}