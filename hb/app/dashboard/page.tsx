"use client";

import { app, db } from "@/lib/firebase";
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { collection, getDocs } from "firebase/firestore";
import { Calendar, Clock, DollarSign, LogOut, Menu, TrendingUp, UserCircle2, Users, X } from 'lucide-react';
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from 'react';

// --- Type Definitions ---
type Member = {
    id: string;
    fullname: string;
    phone: string;
    plan: 'Basic' | 'Premium' | 'VIP' | 'መሰረታዊ' | 'ፕሬሚየም' | 'ቪአይፒ';
    status: 'Active' | 'Inactive' | 'Pending' | 'ንቁ' | 'ንቁ ያልሆነ' | 'ዝግጅቱ ያለቀ';
    expire: string;
    image?: string;
    created_at?: any;
    updated_at?: any;
};

type Trainer = {
    id: string;
    fullname: string;
    specialty: string;
    shift: string;
    created_at?: any;
};

type GymClass = {
    id: string;
    name: string;
    instructor: string;
    category: string;
    date: string;
    startTime: string;
    endTime: string;
    capacity: number;
    description?: string;
    created_at?: any;
};

// Helper function to handle authentication state
const initializeAuth = (setUserId: (id: string | null) => void, setIsAuthReady: (ready: boolean) => void) => {
    try {
        const auth = getAuth(app);
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            if (user) {
                setUserId(user.uid);
            } else {
                setUserId(null);
            }
            setIsAuthReady(true);
        });

        return () => unsubscribe();
    } catch (error) {
        console.error("Error initializing auth:", error);
        setIsAuthReady(true);
        return () => { };
    }
};

// Helper function to convert date to timestamp
const getDateTimestamp = (dateValue: any): number => {
    if (!dateValue) return 0;

    try {
        // If it's a Firestore Timestamp object
        if (dateValue.seconds && typeof dateValue.seconds === 'number') {
            return dateValue.seconds * 1000;
        }

        // If it's a Date object
        if (dateValue instanceof Date) {
            return dateValue.getTime();
        }

        // If it's a string, try to parse it
        if (typeof dateValue === 'string') {
            const parsedDate = new Date(dateValue);
            if (!isNaN(parsedDate.getTime())) {
                return parsedDate.getTime();
            }
        }

        // If it's already a number (timestamp)
        if (typeof dateValue === 'number') {
            return dateValue;
        }

        return 0;
    } catch (error) {
        console.error('Error parsing date:', error, dateValue);
        return 0;
    }
};

// --- Overview Page Component ---
const OverviewPage = () => {
    const router = useRouter();
    const [isAuthReady, setIsAuthReady] = useState(false);
    const [userId, setUserId] = useState<string | null>(null);
    const [members, setMembers] = useState<Member[]>([]);
    const [trainers, setTrainers] = useState<Trainer[]>([]);
    const [classes, setClasses] = useState<GymClass[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    // Sign-in states
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isSigningIn, setIsSigningIn] = useState(false);
    const [authError, setAuthError] = useState<string | null>(null);

    // Sign-in function
    const handleSignIn = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSigningIn(true);
        setAuthError(null);

        try {
            const auth = getAuth(app);
            await signInWithEmailAndPassword(auth, email, password);
            setEmail('');
            setPassword('');
        } catch (error: any) {
            console.error("Sign-in error:", error);
            let errorMessage = "ይቅርታ ፣ መግባት አልተቻለም";

            if (error.code === 'auth/user-not-found') {
                errorMessage = "ተጠቃሚ አልተገኘም";
            } else if (error.code === 'auth/wrong-password') {
                errorMessage = "የተሳሳተ የይለፍ ቃል";
            } else if (error.code === 'auth/invalid-email') {
                errorMessage = "የተሳሳተ የኢሜል አድራሻ";
            } else if (error.code === 'auth/too-many-requests') {
                errorMessage = "በጣም ብዙ ሙከራዎች። ከጥቂት ጊዜ በኋላ ይሞክሩ";
            } else if (error.message) {
                errorMessage = error.message;
            }

            setAuthError(errorMessage);
        } finally {
            setIsSigningIn(false);
        }
    };

    const handleSignOut = async () => {
        try {
            const auth = getAuth(app);
            await signOut(auth);
            setAuthError(null);
            router.push('/sign-in');
        } catch (error: any) {
            console.error("Sign-out error:", error);
            setAuthError(error.message || "ይቅርታ ፣ መውጫ አልተቻለም");
        }
    };

    // 1. Authentication Effect
    useEffect(() => {
        try {
            const unsubscribe = initializeAuth(setUserId, setIsAuthReady);
            return () => {
                if (unsubscribe) unsubscribe();
            };
        } catch (error) {
            console.error("Authentication error:", error);
            setIsAuthReady(true);
        }
    }, []);

    // 2. Redirect Effect
    useEffect(() => {
        if (isAuthReady && !userId) {
            router.push('/sign-in');
        }
    }, [isAuthReady, userId, router]);

    // 3. Data Loading Effect (Waits for Auth)
    useEffect(() => {
        if (!isAuthReady || !db || !userId) return;

        const loadData = async () => {
            setLoading(true);
            try {
                // Load members
                const membersCol = collection(db, 'member');
                const memberSnapshot = await getDocs(membersCol);
                const membersData = memberSnapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                })) as Member[];
                setMembers(membersData);

                // Load trainers
                const trainersCol = collection(db, 'trainer');
                const trainerSnapshot = await getDocs(trainersCol);
                const trainersData = trainerSnapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                })) as Trainer[];
                setTrainers(trainersData);

                // Load classes
                const classesCol = collection(db, 'class');
                const classSnapshot = await getDocs(classesCol);
                const classesData = classSnapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                })) as GymClass[];
                setClasses(classesData);

            } catch (e) {
                console.error('Error loading data:', e);
                setError("የዳሽቦርድ ውሂብ ማምጣት አልተቻለም። እባክዎ ኮንሶል ያረጋግጡ።");
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, [isAuthReady, userId]);

    // Close mobile menu when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target as HTMLElement;
            if (isMobileMenuOpen && !target.closest('.mobile-menu') && !target.closest('.mobile-menu-button')) {
                setIsMobileMenuOpen(false);
            }
        };

        document.addEventListener('click', handleClickOutside);
        return () => document.removeEventListener('click', handleClickOutside);
    }, [isMobileMenuOpen]);

    // --- Statistics and Utility Calculations ---

    const { stats, recentMembers, upcomingClasses, formatCurrency } = useMemo(() => {
        // Calculate Statistics
        const totalMembers = members.length;

        // Get active members - handle both English and Amharic status values
        const activeMembers = members.filter(member =>
            member.status?.toLowerCase() === 'active' ||
            member.status === 'ንቁ' ||
            member.status?.toLowerCase() === 'ንቁ'
        ).length;

        const totalTrainers = trainers.length;
        const totalClasses = classes.length;

        // Revenue Calculations from Member Collection (ETB - Ethiopian Birr)
        const monthlyRevenue = activeMembers * 500;
        const annualRevenue = activeMembers * 500 * 12;

        // Calculate revenue by plan type
        const planTypes = ['Basic', 'Premium', 'VIP', 'መሰረታዊ', 'ፕሬሚየም', 'ቪአይፒ'];
        const revenueByPlan: Record<string, number> = {};

        planTypes.forEach(plan => {
            const membersInPlan = members.filter(member =>
                (member.plan === plan || member.plan?.includes(plan)) &&
                (member.status?.toLowerCase() === 'active' || member.status === 'ንቁ' || member.status?.toLowerCase() === 'ንቁ')
            ).length;
            revenueByPlan[plan] = membersInPlan * 500;
        });

        // Potential Revenue (if all members were active)
        const potentialRevenue = totalMembers * 500;

        // Revenue Growth Rate
        const revenueGrowthRate = 15.5;

        const stats = {
            totalMembers,
            activeMembers,
            totalTrainers,
            totalClasses,
            monthlyRevenue,
            annualRevenue,
            potentialRevenue,
            revenueGrowthRate,
            revenueByPlan,
        };

        // Format currency (ETB - Ethiopian Birr)
        const formatCurrency = (amount: number) => {
            return new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: 'ETB',
                minimumFractionDigits: 0,
                maximumFractionDigits: 0,
            }).format(amount);
        };

        // Get recent members
        const recentMembers = [...members]
            .sort((a, b) => {
                const aTimestamp = getDateTimestamp(a.created_at);
                const bTimestamp = getDateTimestamp(b.created_at);

                if (aTimestamp > 0 && bTimestamp > 0) {
                    return bTimestamp - aTimestamp;
                }

                if (aTimestamp > 0) return -1;
                if (bTimestamp > 0) return 1;

                return (a.fullname || '').localeCompare(b.fullname || '');
            })
            .slice(0, 5);

        // Get upcoming classes
        const upcomingClasses = [...classes]
            .sort((a, b) => {
                const aTimestamp = getDateTimestamp(a.created_at);
                const bTimestamp = getDateTimestamp(b.created_at);

                if (aTimestamp > 0 && bTimestamp > 0) {
                    return bTimestamp - aTimestamp;
                }

                return 0;
            })
            .filter(cls => {
                if (!cls.date) return false;
                const classDate = new Date(cls.date);
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                return classDate >= today;
            })
            .slice(0, 5);

        return { stats, recentMembers, upcomingClasses, formatCurrency };
    }, [members, trainers, classes]);

    // Enhanced Stats cards data with responsive classes
    const statCards = [
        {
            title: 'ጠቅላላ አባላት',
            value: stats.totalMembers,
            change: '+12%',
            icon: Users,
            color: 'bg-blue-500/20 text-blue-500',
            smTitle: 'አባላት'
        },
        {
            title: 'ንቁ አባላት',
            value: stats.activeMembers,
            change: '+8%',
            icon: UserCircle2,
            color: 'bg-green-500/20 text-green-500',
            smTitle: 'ንቁ'
        },
        {
            title: 'የወር ገቢ',
            value: formatCurrency(stats.monthlyRevenue),
            change: `+${stats.revenueGrowthRate}%`,
            icon: DollarSign,
            color: 'bg-yellow-500/20 text-yellow-500',
            smTitle: 'ወር'
        },
        {
            title: 'ዓመታዊ ገቢ',
            value: formatCurrency(stats.annualRevenue),
            change: 'ተገመተ',
            icon: TrendingUp,
            color: 'bg-teal-500/20 text-teal-500',
            smTitle: 'ዓመት'
        },
    ];

    if (!isAuthReady) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-900 text-white p-4">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-teal-500 mx-auto mb-4"></div>
                    <div className="text-lg font-semibold">የጂም ዳሽቦርድ በማስጀመር ላይ...</div>
                </div>
            </div>
        );
    }

    if (!userId) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-900 text-white p-4">
                <div className="text-center">
                    <div className="animate-pulse text-lg font-semibold">በመጫን ላይ...</div>
                </div>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-900 text-white p-4">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-teal-500 mx-auto mb-4"></div>
                    <div className="text-lg font-semibold">ውሂብ በመጫን ላይ...</div>
                    <p className="text-gray-400 mt-2">እባክዎ ይጠብቁ</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-red-900/20 text-white p-4">
                <div className="bg-red-900/30 backdrop-blur-sm rounded-xl p-6 max-w-md w-full">
                    <h2 className="text-xl font-bold mb-3">ውሂብ ማምጣት አልተቻለም</h2>
                    <p className="mb-4">{error}</p>
                    <button
                        onClick={() => window.location.reload()}
                        className="w-full py-2 bg-red-600 hover:bg-red-700 rounded-lg transition"
                    >
                        እንደገና ሞክር
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-900 text-white font-sans">
            {/* Mobile Menu Overlay */}
            {isMobileMenuOpen && (
                <div className="fixed inset-0 bg-black/70 z-40 lg:hidden" onClick={() => setIsMobileMenuOpen(false)} />
            )}

            {/* Mobile Sidebar */}
            <div className={`fixed inset-y-0 left-0 w-64 bg-gray-800 z-50 transform transition-transform duration-300 ease-in-out lg:hidden mobile-menu ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
                }`}>
                <div className="p-4 border-b border-gray-700">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-bold text-teal-400">የጂም ዳሽቦርድ</h2>
                        <button
                            onClick={() => setIsMobileMenuOpen(false)}
                            className="p-2 hover:bg-gray-700 rounded-lg"
                        >
                            <X className="h-5 w-5" />
                        </button>
                    </div>
                </div>
                <div className="p-4">
                    <div className="space-y-2">
                        <div className="text-sm text-gray-400 mb-2">ፈጣን እርምጃዎች</div>
                        <button className="w-full text-left px-3 py-2 hover:bg-gray-700 rounded-lg">
                            አዲስ አባል ይመዝግቡ
                        </button>
                        <button className="w-full text-left px-3 py-2 hover:bg-gray-700 rounded-lg">
                            ሪፖርት ይግኙ
                        </button>
                        <button className="w-full text-left px-3 py-2 hover:bg-gray-700 rounded-lg">
                            ክፍል ያስቀምጡ
                        </button>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="p-4 md:p-6 lg:p-8 xl:p-10">
                {/* Header - Responsive */}
                <header className="mb-6 lg:mb-8 border-b border-gray-700 pb-4 lg:pb-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-center justify-between sm:justify-start gap-4">
                            <button
                                onClick={() => setIsMobileMenuOpen(true)}
                                className="lg:hidden p-2 hover:bg-gray-800 rounded-lg mobile-menu-button"
                            >
                                <Menu className="h-6 w-6" />
                            </button>
                            <div className="flex-1">
                                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-teal-400 leading-tight">
                                    የጂም አጠቃላይ እይታ
                                </h1>
                                <p className="text-gray-400 text-sm sm:text-base mt-1">
                                    እንኳን ደህና መጡ ፣ አስተዳዳሪ። የአሁኑ የውሂብ አጠቃላይ እይታ።
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                            <div className="text-xs sm:text-sm text-gray-500 bg-gray-800 px-3 py-2 rounded-lg">
                                የተጠቃሚ መለያ: <span className="font-mono text-teal-300">{userId.substring(0, 8)}...</span>
                            </div>
                            <button
                                onClick={handleSignOut}
                                className="flex items-center justify-center gap-2 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg transition duration-200 text-sm sm:text-base"
                            >
                                <LogOut className="w-4 h-4 sm:w-5 sm:h-5" />
                                <span className="whitespace-nowrap">ውጣ</span>
                            </button>
                        </div>
                    </div>
                </header>

                {/* Stats Grid - Fully Responsive */}
                <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6 mb-6 lg:mb-10">
                    {statCards.map((card, index) => {
                        const Icon = card.icon;
                        return (
                            <div
                                key={index}
                                className="bg-gray-800 p-4 sm:p-5 rounded-xl border border-gray-700 hover:shadow-lg hover:shadow-teal-500/10 transition-all duration-300 hover:scale-[1.02]"
                            >
                                <div className="flex items-center justify-between mb-2 sm:mb-3">
                                    <div>
                                        <h3 className="text-xs sm:text-sm font-medium uppercase tracking-wider text-gray-400 hidden sm:block">
                                            {card.title}
                                        </h3>
                                        <h3 className="text-xs font-medium uppercase tracking-wider text-gray-400 sm:hidden">
                                            {card.smTitle}
                                        </h3>
                                    </div>
                                    <Icon className={`h-5 w-5 sm:h-6 sm:w-6 rounded-full p-1 ${card.color}`} />
                                </div>
                                <div className="flex items-end justify-between">
                                    <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-white truncate">
                                        {card.value}
                                    </p>
                                    <span className="text-xs font-medium text-teal-400 whitespace-nowrap ml-2">
                                        {card.change}
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Revenue Section - Responsive Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 mb-6 lg:mb-10">
                    {/* Revenue by Plan */}
                    <div className="bg-gray-800 rounded-xl p-4 sm:p-6 border border-gray-700">
                        <h2 className="text-lg sm:text-xl font-semibold mb-4 border-b border-gray-700 pb-3 flex items-center gap-2">
                            <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-teal-400" />
                            <span className="truncate">በፕላን ዓይነት ገቢ</span>
                        </h2>
                        <div className="space-y-3 sm:space-y-4">
                            {Object.entries(stats.revenueByPlan)
                                .filter(([plan, revenue]) => revenue > 0)
                                .map(([plan, revenue]) => (
                                    <div key={plan} className="flex items-center justify-between">
                                        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                                            <div className={`w-2 h-2 sm:w-3 sm:h-3 rounded-full flex-shrink-0 ${plan === 'VIP' || plan === 'ቪአይፒ' ? 'bg-yellow-500' :
                                                plan === 'Premium' || plan === 'ፕሬሚየም' ? 'bg-blue-500' :
                                                    'bg-gray-500'
                                                }`}></div>
                                            <span className="font-medium text-sm sm:text-base truncate">
                                                {plan}
                                            </span>
                                        </div>
                                        <div className="text-right flex-shrink-0 ml-2">
                                            <p className="font-semibold text-teal-400 text-sm sm:text-base whitespace-nowrap">
                                                {formatCurrency(revenue)}
                                            </p>
                                            <p className="text-xs text-gray-400 hidden sm:block">
                                                {members.filter(m =>
                                                    (m.status?.toLowerCase() === 'active' || m.status === 'ንቁ' || m.status?.toLowerCase() === 'ንቁ') &&
                                                    (m.plan === plan || m.plan?.includes(plan))
                                                ).length} አባላት
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            <div className="pt-3 border-t border-gray-700">
                                <div className="flex justify-between items-center">
                                    <span className="font-semibold text-sm sm:text-base">የወር ጠቅላላ ገቢ</span>
                                    <span className="text-lg sm:text-xl font-bold text-teal-400 whitespace-nowrap">
                                        {formatCurrency(stats.monthlyRevenue)}
                                    </span>
                                </div>
                                <p className="text-xs text-gray-400 mt-1 hidden sm:block">
                                    {stats.activeMembers} ንቁ አባላት × 500 ብር = {formatCurrency(stats.monthlyRevenue)}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Revenue Analysis */}
                    <div className="bg-gray-800 rounded-xl p-4 sm:p-6 border border-gray-700">
                        <h2 className="text-lg sm:text-xl font-semibold mb-4 border-b border-gray-700 pb-3 flex items-center gap-2">
                            <DollarSign className="w-4 h-4 sm:w-5 sm:h-5 text-teal-400" />
                            <span className="truncate">የገቢ ትንታኔ</span>
                        </h2>
                        <div className="space-y-3 sm:space-y-4">
                            <div className="flex justify-between items-center">
                                <span className="text-gray-400 text-sm sm:text-base">ከንቁ አባላት</span>
                                <span className="font-semibold text-green-400 text-sm sm:text-base whitespace-nowrap">
                                    {formatCurrency(stats.monthlyRevenue)}
                                </span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-gray-400 text-sm sm:text-base">የተመረጠ ገቢ</span>
                                <span className="font-semibold text-yellow-400 text-sm sm:text-base whitespace-nowrap">
                                    {formatCurrency(stats.potentialRevenue)}
                                </span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-gray-400 text-sm sm:text-base">የገቢ እድገት</span>
                                <span className="font-semibold text-teal-400 text-sm sm:text-base whitespace-nowrap">
                                    +{stats.revenueGrowthRate}%
                                </span>
                            </div>
                            <div className="pt-3 border-t border-gray-700">
                                <div className="flex justify-between items-center">
                                    <span className="font-semibold text-sm sm:text-base">የዓመት ግምት</span>
                                    <span className="text-lg sm:text-xl font-bold text-teal-400 whitespace-nowrap">
                                        {formatCurrency(stats.annualRevenue)}
                                    </span>
                                </div>
                                <p className="text-xs text-gray-400 mt-1 hidden sm:block">
                                    {stats.activeMembers} ንቁ አባላት × 500 ብር × 12 ወራት = {formatCurrency(stats.annualRevenue)}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Recent Activity Section - Responsive Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
                    {/* Recent Members - Full width on mobile, 2/3 on desktop */}
                    <div className="lg:col-span-2 bg-gray-800 rounded-xl border border-gray-700">
                        <div className="p-4 sm:p-6">
                            <h2 className="text-lg sm:text-xl font-semibold mb-4 border-b border-gray-700 pb-3">
                                የቅርብ ጊዜ የተመዘገቡ አባላት
                            </h2>
                            <div className="divide-y divide-gray-700">
                                {recentMembers.length > 0 ? (
                                    recentMembers.map((member) => (
                                        <div key={member.id} className="flex items-center justify-between py-3 hover:bg-gray-700/50 rounded-md px-2 transition">
                                            <div className="flex items-center min-w-0">
                                                <div className="h-8 w-8 sm:h-10 sm:w-10 rounded-full bg-teal-600 flex items-center justify-center text-sm sm:text-lg font-bold mr-3 sm:mr-4 flex-shrink-0">
                                                    {member.fullname?.charAt(0)?.toUpperCase() || '?'}
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="font-medium text-sm sm:text-base truncate">
                                                        {member.fullname || 'ያልታወቀ'}
                                                    </p>
                                                    <p className="text-xs text-gray-400 truncate">
                                                        {member.phone || 'ስልክ የለም'}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="text-right flex-shrink-0 ml-2">
                                                <span className={`px-2 py-0.5 text-xs font-semibold rounded-full block ${member.plan === 'VIP' || member.plan === 'ቪአይፒ' ? 'bg-yellow-600 text-black' :
                                                    member.plan === 'Premium' || member.plan === 'ፕሬሚየም' ? 'bg-blue-600 text-white' :
                                                        'bg-gray-600 text-white'
                                                    }`}>
                                                    {member.plan ? member.plan.substring(0, 10) + (member.plan.length > 10 ? '...' : '') : 'ፕላን የለም'}
                                                </span>
                                                <p className="text-xs text-gray-500 mt-1 hidden sm:block">
                                                    የሚያበቃበት ቀን: {member.expire || 'የለም'}
                                                </p>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="p-4 text-center">
                                        <p className="text-gray-500">አዲስ አባል አልተገኘም።</p>
                                        <p className="text-gray-400 text-sm mt-1">አዲስ አባል ይመዝግቡ!</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Upcoming Classes - Full width on mobile, 1/3 on desktop */}
                    <div className="bg-gray-800 rounded-xl border border-gray-700">
                        <div className="p-4 sm:p-6">
                            <h2 className="text-lg sm:text-xl font-semibold mb-4 border-b border-gray-700 pb-3">
                                የሚመጡ ክፍሎች
                            </h2>
                            <div className="divide-y divide-gray-700">
                                {upcomingClasses.length > 0 ? (
                                    upcomingClasses.map((cls) => (
                                        <div key={cls.id} className="py-3 hover:bg-gray-700/50 rounded-md px-2 transition">
                                            <p className="font-medium text-teal-400 text-sm sm:text-base truncate">
                                                {cls.name || 'ያልታወቀ ክፍል'}
                                            </p>
                                            <div className="text-xs sm:text-sm text-gray-400 mt-1 space-y-0.5">
                                                <div className="flex items-center truncate">
                                                    <Calendar className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2 text-gray-500 flex-shrink-0" />
                                                    <span className="truncate">{cls.date || 'ቀን የለም'}</span>
                                                </div>
                                                <div className="flex items-center truncate">
                                                    <Clock className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2 text-gray-500 flex-shrink-0" />
                                                    <span className="truncate">
                                                        {cls.startTime || ''} {cls.endTime ? `- ${cls.endTime}` : ''}
                                                    </span>
                                                </div>
                                                <div className="flex items-center truncate">
                                                    <UserCircle2 className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2 text-gray-500 flex-shrink-0" />
                                                    <span className="truncate">{cls.instructor || 'መምህር የለም'}</span>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="p-4 text-center">
                                        <p className="text-gray-500">እስካሁን ምንም ክፍል አልተቀመጠም።</p>
                                        <p className="text-gray-400 text-sm mt-1">አዲስ ክፍል ይፍጠሩ!</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Bottom Info Bar */}
                <div className="mt-6 lg:mt-8 pt-4 border-t border-gray-700">
                    <div className="flex flex-col sm:flex-row justify-between items-center gap-3 text-xs sm:text-sm text-gray-500">
                        <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-green-500"></div>
                                <span>ንቁ: {stats.activeMembers}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-red-500"></div>
                                <span>ንቁ ያልሆነ: {stats.totalMembers - stats.activeMembers}</span>
                            </div>
                        </div>
                        <div className="text-center sm:text-right">
                            <p>የአጠቃላይ አባላት: <span className="font-semibold text-teal-400">{stats.totalMembers}</span></p>
                            <p className="text-xs text-gray-400 mt-1">የመጨረሻ ዝማኔ: {new Date().toLocaleDateString('am-ET')}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom Navigation for Mobile */}
            <div className="fixed bottom-0 left-0 right-0 bg-gray-800 border-t border-gray-700 p-2 lg:hidden z-30">
                <div className="flex justify-around items-center">
                    <button className="flex flex-col items-center p-2 text-gray-400 hover:text-teal-400">
                        <Users className="h-5 w-5" />
                        <span className="text-xs mt-1">አባላት</span>
                    </button>
                    <button className="flex flex-col items-center p-2 text-gray-400 hover:text-teal-400">
                        <Calendar className="h-5 w-5" />
                        <span className="text-xs mt-1">ክፍሎች</span>
                    </button>
                    <button className="flex flex-col items-center p-2 text-gray-400 hover:text-teal-400">
                        <DollarSign className="h-5 w-5" />
                        <span className="text-xs mt-1">ገቢ</span>
                    </button>
                    <button className="flex flex-col items-center p-2 text-gray-400 hover:text-teal-400">
                        <TrendingUp className="h-5 w-5" />
                        <span className="text-xs mt-1">ሪፖርት</span>
                    </button>
                </div>
            </div>

            {/* Scroll to top button for mobile */}
            <button
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="fixed bottom-16 right-4 bg-teal-600 text-white p-3 rounded-full shadow-lg hover:bg-teal-700 transition lg:hidden z-30"
            >
                ↑
            </button>
        </div>
    );
};

export default OverviewPage;