"use client";
import { initializeApp } from 'firebase/app';
import {
    getAuth,
    onAuthStateChanged,
    signInAnonymously
} from 'firebase/auth';
import {
    collection,
    getFirestore,
    onSnapshot,
    query,
    where
} from 'firebase/firestore';
import {
    Activity,
    Apple,
    BarChart3,
    Calendar,
    Download,
    Filter,
    TrendingUp,
    Users,
    PieChart,
    Clock,
    Target,
    Flame,
    Scale,
    ChevronDown,
    ChevronUp
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useMemo } from 'react';

// --- Configuration ---
const firebaseConfig = {
    apiKey: "AIzaSyAp5MYmHEmFHAaAeRAUVvz1LNPBusUWJfs",
    authDomain: "gym-ce94f.firebaseapp.com",
    projectId: "gym-ce94f",
    storageBucket: "gym-ce94f.firebasestorage.app",
    messagingSenderId: "77956916424",
    appId: "1:77956916424:web:6916954cca75fe5c0db1fd",
    measurementId: "G-ESTVJTWXZJ"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// --- Types ---
type Nutrition = {
    id: string;
    name: string;
    type: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack' | 'Supplement' | 'ጥቅልቅል' | 'ምሳ' | 'ምሽት' | 'እራት መካከል' | 'ማጣደጊያ';
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    servingSize: string;
    created_at?: any;
    updated_at?: any;
};

type DailyStats = {
    date: string;
    totalCalories: number;
    totalProtein: number;
    totalCarbs: number;
    totalFat: number;
    items: Nutrition[];
};

// --- Main Application Component ---
export default function ReportPage() {
    const router = useRouter();
    const [nutritionItems, setNutritionItems] = useState<Nutrition[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [user, setUser] = useState<any>(null);
    const [dateRange, setDateRange] = useState('7'); // 7, 30, 90, all
    const [showFilters, setShowFilters] = useState(false);
    const [expandedDays, setExpandedDays] = useState<string[]>([]);

    // 1. Handle Authentication
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser);
            if (!currentUser) {
                signInAnonymously(auth).catch((err) => {
                    console.error("Auth Error:", err);
                    setError("የማረጋገጫ ስህተት።");
                });
            }
        });
        return () => unsubscribe();
    }, []);

    // 2. Fetch Data (Only after Auth)
    useEffect(() => {
        if (!user) return;

        setLoading(true);
        const q = query(collection(db, 'nutrition'));

        const unsubscribeSnapshot = onSnapshot(q,
            (snapshot) => {
                const nutritionList = snapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                } as Nutrition));
                setNutritionItems(nutritionList);
                setLoading(false);
            },
            (err) => {
                console.error("Firestore Error:", err);
                setError("የአመጋገብ ሪፖርት ማምጣት አልተቻለም");
                setLoading(false);
            }
        );

        return () => unsubscribeSnapshot();
    }, [user]);

    // Filter nutrition items by date range
    const filteredNutrition = useMemo(() => {
        if (!nutritionItems.length) return [];

        const now = new Date();
        let cutoffDate = new Date();

        switch (dateRange) {
            case '7':
                cutoffDate.setDate(now.getDate() - 7);
                break;
            case '30':
                cutoffDate.setDate(now.getDate() - 30);
                break;
            case '90':
                cutoffDate.setDate(now.getDate() - 90);
                break;
            case 'all':
            default:
                return nutritionItems;
        }

        return nutritionItems.filter(item => {
            const itemDate = item.created_at?.toDate?.();
            return itemDate && itemDate >= cutoffDate;
        });
    }, [nutritionItems, dateRange]);

    // Group nutrition items by day
    const dailyStats = useMemo(() => {
        const statsMap: Record<string, DailyStats> = {};

        filteredNutrition.forEach(item => {
            const date = item.created_at?.toDate?.().toLocaleDateString('am-ET') || 'የለም';

            if (!statsMap[date]) {
                statsMap[date] = {
                    date,
                    totalCalories: 0,
                    totalProtein: 0,
                    totalCarbs: 0,
                    totalFat: 0,
                    items: []
                };
            }

            statsMap[date].totalCalories += item.calories || 0;
            statsMap[date].totalProtein += item.protein || 0;
            statsMap[date].totalCarbs += item.carbs || 0;
            statsMap[date].totalFat += item.fat || 0;
            statsMap[date].items.push(item);
        });

        // Convert to array and sort by date (newest first)
        return Object.values(statsMap).sort((a, b) => {
            return new Date(b.date).getTime() - new Date(a.date).getTime();
        });
    }, [filteredNutrition]);

    // Calculate total macros for the period
    const totalPeriodMacros = useMemo(() => {
        return dailyStats.reduce((acc, day) => ({
            calories: acc.calories + day.totalCalories,
            protein: acc.protein + day.totalProtein,
            carbs: acc.carbs + day.totalCarbs,
            fat: acc.fat + day.totalFat
        }), { calories: 0, protein: 0, carbs: 0, fat: 0 });
    }, [dailyStats]);

    // Calculate averages
    const averageDailyMacros = useMemo(() => {
        const daysCount = dailyStats.length || 1;
        return {
            calories: totalPeriodMacros.calories / daysCount,
            protein: totalPeriodMacros.protein / daysCount,
            carbs: totalPeriodMacros.carbs / daysCount,
            fat: totalPeriodMacros.fat / daysCount
        };
    }, [totalPeriodMacros, dailyStats.length]);

    // Calculate macro distribution
    const macroDistribution = useMemo(() => {
        const total = totalPeriodMacros.protein + totalPeriodMacros.carbs + totalPeriodMacros.fat;
        if (total === 0) return { protein: 0, carbs: 0, fat: 0 };

        return {
            protein: (totalPeriodMacros.protein / total) * 100,
            carbs: (totalPeriodMacros.carbs / total) * 100,
            fat: (totalPeriodMacros.fat / total) * 100
        };
    }, [totalPeriodMacros]);

    // Toggle day expansion
    const toggleDayExpansion = (date: string) => {
        setExpandedDays(prev =>
            prev.includes(date)
                ? prev.filter(d => d !== date)
                : [...prev, date]
        );
    };

    // Export to CSV
    const exportToCSV = () => {
        const headers = ['ቀን', 'አመጋገብ', 'ዓይነት', 'ካሎሪ', 'ፕሮቲን (g)', 'ካርቦስ (g)', 'ጨው (g)', 'መጠን'];
        const rows = filteredNutrition.map(item => [
            item.created_at?.toDate?.().toLocaleDateString('am-ET') || 'የለም',
            item.name,
            item.type,
            item.calories,
            item.protein,
            item.carbs,
            item.fat,
            item.servingSize
        ]);

        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.join(','))
        ].join('\n');

        const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `nutrition_report_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    // Get type color
    const getTypeColor = (type: string) => {
        switch (type) {
            case 'ጥቅልቅል':
            case 'Breakfast': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
            case 'ምሳ':
            case 'Lunch': return 'bg-green-500/20 text-green-400 border-green-500/30';
            case 'ምሽት':
            case 'Dinner': return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
            case 'እራት መካከል':
            case 'Snack': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
            case 'ማጣደጊያ':
            case 'Supplement': return 'bg-red-500/20 text-red-400 border-red-500/30';
            default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
        }
    };

    // Get type label
    const getTypeLabel = (type: string) => {
        const typeMap: Record<string, string> = {
            'ጥቅልቅል': 'ጥቅልቅል',
            'ምሳ': 'ምሳ',
            'ምሽት': 'ምሽት',
            'እራት መካከል': 'እራት መካከል',
            'ማጣደጊያ': 'ማጣደጊያ',
            'Breakfast': 'ጥቅልቅል',
            'Lunch': 'ምሳ',
            'Dinner': 'ምሽት',
            'Snack': 'እራት መካከል',
            'Supplement': 'ማጣደጊያ'
        };
        return typeMap[type] || type;
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-900">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-teal-500 mx-auto mb-4"></div>
                    <div className="text-gray-300">የሪፖርት ዝርዝር በመጫን ላይ...</div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-900 text-gray-100">
            {/* Main Content */}
            <div className="p-4 md:p-6 lg:p-8">
                {/* Header */}
                <div className="mb-6 lg:mb-8">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">የአመጋገብ ሪፖርት</h1>
                            <p className="text-gray-400">የአመጋገብ የዕለት ተዕለት ትንታኔ</p>
                        </div>
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => router.push('/nutrition')}
                                className="px-4 py-2 text-sm bg-gray-800 hover:bg-gray-700 rounded-lg transition"
                            >
                                ← ወደ አመጋገብ አስተዳደር
                            </button>
                            <button
                                onClick={exportToCSV}
                                className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg flex items-center gap-2 transition"
                            >
                                <Download size={18} />
                                <span className="hidden sm:inline">ሪፖርት አውርድ</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Stats Overview Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-xl p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-400">የጊዜ ክልል</p>
                                <p className="text-2xl font-bold text-white">
                                    {dateRange === '7' ? '7 ቀናት' :
                                        dateRange === '30' ? '30 ቀናት' :
                                            dateRange === '90' ? '90 ቀናት' :
                                                'ሁሉም'}
                                </p>
                            </div>
                            <div className="h-8 w-8 rounded-full bg-teal-500/20 flex items-center justify-center">
                                <Calendar className="h-4 w-4 text-teal-500" />
                            </div>
                        </div>
                        <div className="mt-2 text-xs text-gray-500">{filteredNutrition.length} አመጋገቦች</div>
                    </div>

                    <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-xl p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-400">አማካኝ ዕለታዊ ካሎሪ</p>
                                <p className="text-2xl font-bold text-white">{averageDailyMacros.calories.toFixed(0)}</p>
                            </div>
                            <div className="h-8 w-8 rounded-full bg-orange-500/20 flex items-center justify-center">
                                <Flame className="h-4 w-4 text-orange-500" />
                            </div>
                        </div>
                        <div className="mt-2 text-xs text-gray-500">በየቀኑ</div>
                    </div>

                    <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-xl p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-400">አማካይ ዕለታዊ ፕሮቲን</p>
                                <p className="text-2xl font-bold text-white">{averageDailyMacros.protein.toFixed(1)}g</p>
                            </div>
                            <div className="h-8 w-8 rounded-full bg-red-500/20 flex items-center justify-center">
                                <Target className="h-4 w-4 text-red-500" />
                            </div>
                        </div>
                        <div className="mt-2 text-xs text-gray-500">በየቀኑ</div>
                    </div>

                    <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-xl p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-400">የምግብ ዕለታዊ እንቅስቃሴ</p>
                                <p className="text-2xl font-bold text-white">{dailyStats.length}</p>
                            </div>
                            <div className="h-8 w-8 rounded-full bg-blue-500/20 flex items-center justify-center">
                                <Activity className="h-4 w-4 text-blue-500" />
                            </div>
                        </div>
                        <div className="mt-2 text-xs text-gray-500">ንቁ ቀናት</div>
                    </div>
                </div>

                {/* Macro Distribution Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-xl p-4">
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <p className="text-sm text-gray-400">ፕሮቲን</p>
                                <p className="text-2xl font-bold text-white">{macroDistribution.protein.toFixed(1)}%</p>
                            </div>
                            <div className="h-10 w-10 rounded-full bg-red-500/20 flex items-center justify-center">
                                <Target className="h-5 w-5 text-red-500" />
                            </div>
                        </div>
                        <div className="w-full bg-gray-700 rounded-full h-2">
                            <div
                                className="bg-red-500 h-2 rounded-full"
                                style={{ width: `${macroDistribution.protein}%` }}
                            ></div>
                        </div>
                        <div className="mt-2 text-xs text-gray-500">የሰውነት ግንባታ</div>
                    </div>

                    <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-xl p-4">
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <p className="text-sm text-gray-400">ካርቦስ</p>
                                <p className="text-2xl font-bold text-white">{macroDistribution.carbs.toFixed(1)}%</p>
                            </div>
                            <div className="h-10 w-10 rounded-full bg-yellow-500/20 flex items-center justify-center">
                                <Apple className="h-5 w-5 text-yellow-500" />
                            </div>
                        </div>
                        <div className="w-full bg-gray-700 rounded-full h-2">
                            <div
                                className="bg-yellow-500 h-2 rounded-full"
                                style={{ width: `${macroDistribution.carbs}%` }}
                            ></div>
                        </div>
                        <div className="mt-2 text-xs text-gray-500">የኃይል ምንጭ</div>
                    </div>

                    <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-xl p-4">
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <p className="text-sm text-gray-400">ጨው</p>
                                <p className="text-2xl font-bold text-white">{macroDistribution.fat.toFixed(1)}%</p>
                            </div>
                            <div className="h-10 w-10 rounded-full bg-blue-500/20 flex items-center justify-center">
                                <Scale className="h-5 w-5 text-blue-500" />
                            </div>
                        </div>
                        <div className="w-full bg-gray-700 rounded-full h-2">
                            <div
                                className="bg-blue-500 h-2 rounded-full"
                                style={{ width: `${macroDistribution.fat}%` }}
                            ></div>
                        </div>
                        <div className="mt-2 text-xs text-gray-500">ሰውነት ማጎልበቻ</div>
                    </div>
                </div>

                {/* Filter Controls */}
                <div className="mb-6">
                    <div className="flex flex-col md:flex-row gap-3">
                        <div className="relative">
                            <button
                                onClick={() => setShowFilters(!showFilters)}
                                className="px-4 py-3 bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-lg flex items-center gap-2 hover:bg-gray-700 transition"
                            >
                                <Filter size={18} />
                                <span>የጊዜ ክልል ማጣሪያ</span>
                            </button>
                            {showFilters && (
                                <div className="absolute top-full mt-2 left-0 w-48 bg-gray-800 border border-gray-700 rounded-lg shadow-lg z-10">
                                    <div className="p-3">
                                        <p className="text-sm text-gray-400 mb-2">ጊዜ ክልል ይምረጡ</p>
                                        <div className="space-y-1">
                                            {[
                                                { value: '7', label: 'ያለፉት 7 ቀናት' },
                                                { value: '30', label: 'ያለፉት 30 ቀናት' },
                                                { value: '90', label: 'ያለፉት 90 ቀናት' },
                                                { value: 'all', label: 'ሁሉም ቀናት' }
                                            ].map(option => (
                                                <button
                                                    key={option.value}
                                                    onClick={() => {
                                                        setDateRange(option.value);
                                                        setShowFilters(false);
                                                    }}
                                                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition ${dateRange === option.value ? 'bg-teal-500/20 text-teal-400' : 'hover:bg-gray-700 text-gray-300'}`}
                                                >
                                                    {option.label}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="flex-1 bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-lg p-3">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-400">የተመረጡ ጊዜ ክልል ጠቅላላ</p>
                                    <div className="flex items-center gap-4 mt-1">
                                        <span className="px-2 py-1 text-xs font-medium rounded-full bg-orange-500/20 text-orange-400">
                                            {totalPeriodMacros.calories.toFixed(0)} cal
                                        </span>
                                        <span className="px-2 py-1 text-xs font-medium rounded-full bg-red-500/20 text-red-400">
                                            {totalPeriodMacros.protein.toFixed(1)}g
                                        </span>
                                        <span className="px-2 py-1 text-xs font-medium rounded-full bg-yellow-500/20 text-yellow-400">
                                            {totalPeriodMacros.carbs.toFixed(1)}g
                                        </span>
                                        <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-500/20 text-blue-400">
                                            {totalPeriodMacros.fat.toFixed(1)}g
                                        </span>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-sm text-gray-400">{dailyStats.length} ቀናት</p>
                                    <p className="text-sm text-gray-500">{filteredNutrition.length} አመጋገቦች</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Daily Breakdown */}
                <div className="bg-gray-800/30 backdrop-blur-sm border border-gray-700 rounded-xl overflow-hidden mb-6">
                    <div className="p-4 border-b border-gray-700">
                        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                            <BarChart3 className="h-5 w-5 text-teal-500" />
                            ዕለታዊ የአመጋገብ ዝርዝር
                        </h3>
                    </div>

                    {dailyStats.length === 0 ? (
                        <div className="p-8 text-center">
                            <PieChart className="h-12 w-12 text-gray-600 mx-auto mb-4" />
                            <p className="text-gray-400 mb-2">ለተመረጠው ጊዜ ክልል ምንም ውሂብ የለም</p>
                            <p className="text-gray-500 text-sm">የጊዜ ክልል ይቀይሩ ወይም አመጋገብ ይጨምሩ</p>
                        </div>
                    ) : (
                        <div className="divide-y divide-gray-700/50">
                            {dailyStats.map((day) => (
                                <div key={day.date} className="p-4">
                                    <div
                                        className="flex items-center justify-between cursor-pointer hover:bg-gray-800/30 p-2 rounded-lg transition"
                                        onClick={() => toggleDayExpansion(day.date)}
                                    >
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3">
                                                <h4 className="font-semibold text-white">{day.date}</h4>
                                                <span className="px-2 py-0.5 text-xs rounded-full bg-gray-700 text-gray-300">
                                                    {day.items.length} አመጋገቦች
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-4 mt-2">
                                                <span className="flex items-center gap-1 text-sm text-orange-400">
                                                    <Flame className="h-3.5 w-3.5" />
                                                    {day.totalCalories.toFixed(0)} cal
                                                </span>
                                                <span className="flex items-center gap-1 text-sm text-red-400">
                                                    <Target className="h-3.5 w-3.5" />
                                                    {day.totalProtein.toFixed(1)}g
                                                </span>
                                                <span className="flex items-center gap-1 text-sm text-yellow-400">
                                                    <Apple className="h-3.5 w-3.5" />
                                                    {day.totalCarbs.toFixed(1)}g
                                                </span>
                                                <span className="flex items-center gap-1 text-sm text-blue-400">
                                                    <Scale className="h-3.5 w-3.5" />
                                                    {day.totalFat.toFixed(1)}g
                                                </span>
                                            </div>
                                        </div>
                                        <div className="ml-4">
                                            {expandedDays.includes(day.date) ? (
                                                <ChevronUp className="h-5 w-5 text-gray-400" />
                                            ) : (
                                                <ChevronDown className="h-5 w-5 text-gray-400" />
                                            )}
                                        </div>
                                    </div>

                                    {expandedDays.includes(day.date) && (
                                        <div className="mt-4 pl-4 border-l border-gray-700">
                                            <div className="space-y-3">
                                                {day.items.map((item) => (
                                                    <div key={item.id} className="p-3 bg-gray-800/50 rounded-lg">
                                                        <div className="flex items-center justify-between">
                                                            <div>
                                                                <div className="flex items-center gap-2 mb-1">
                                                                    <span className="font-medium text-white">{item.name}</span>
                                                                    <span className={`px-2 py-0.5 text-xs rounded-full border ${getTypeColor(item.type)}`}>
                                                                        {getTypeLabel(item.type)}
                                                                    </span>
                                                                </div>
                                                                <div className="text-xs text-gray-400 flex items-center gap-2">
                                                                    <span>መጠን: {item.servingSize}</span>
                                                                </div>
                                                            </div>
                                                            <div className="flex items-center gap-2">
                                                                <span className="px-2 py-1 text-xs font-medium rounded-full bg-orange-500/20 text-orange-400">
                                                                    {item.calories.toFixed(0)} cal
                                                                </span>
                                                                <span className="px-2 py-1 text-xs font-medium rounded-full bg-red-500/20 text-red-400">
                                                                    {item.protein.toFixed(1)}g
                                                                </span>
                                                                <span className="px-2 py-1 text-xs font-medium rounded-full bg-yellow-500/20 text-yellow-400">
                                                                    {item.carbs.toFixed(1)}g
                                                                </span>
                                                                <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-500/20 text-blue-400">
                                                                    {item.fat.toFixed(1)}g
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Period Summary */}
                <div className="bg-gray-800/30 backdrop-blur-sm border border-gray-700 rounded-xl p-6">
                    <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                        <TrendingUp className="h-5 w-5 text-teal-500" />
                        የጊዜ ክልል ማጠቃለያ
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <h4 className="text-sm font-semibold text-gray-400 mb-3">የተመገቡት አመጋገቦች</h4>
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <span className="text-gray-300">ጠቅላላ አመጋገቦች</span>
                                    <span className="font-semibold text-white">{filteredNutrition.length}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-gray-300">ንቁ ቀናት</span>
                                    <span className="font-semibold text-white">{dailyStats.length}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-gray-300">አማካኝ ዕለታዊ አመጋገቦች</span>
                                    <span className="font-semibold text-white">
                                        {(filteredNutrition.length / (dailyStats.length || 1)).toFixed(1)}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div>
                            <h4 className="text-sm font-semibold text-gray-400 mb-3">የመድረሻ መጠን</h4>
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <span className="text-gray-300">ጠቅላላ ካሎሪ</span>
                                    <span className="font-semibold text-white">{totalPeriodMacros.calories.toFixed(0)}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-gray-300">ጠቅላላ ፕሮቲን</span>
                                    <span className="font-semibold text-white">{totalPeriodMacros.protein.toFixed(1)}g</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-gray-300">ጠቅላላ ካርቦስ</span>
                                    <span className="font-semibold text-white">{totalPeriodMacros.carbs.toFixed(1)}g</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-gray-300">ጠቅላላ ጨው</span>
                                    <span className="font-semibold text-white">{totalPeriodMacros.fat.toFixed(1)}g</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="mt-6 pt-6 border-t border-gray-700">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-400">የመድረሻ አማካይ</p>
                                <p className="text-lg font-semibold text-white">
                                    {averageDailyMacros.calories.toFixed(0)} ካሎሪ በቀን
                                </p>
                            </div>
                            <div className="text-right">
                                <p className="text-sm text-gray-400">የማክሮ ክፍፍል</p>
                                <p className="text-sm text-gray-300">
                                    {macroDistribution.protein.toFixed(0)}% ፕሮቲን •
                                    {macroDistribution.carbs.toFixed(0)}% ካርቦስ •
                                    {macroDistribution.fat.toFixed(0)}% ጨው
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Close dropdowns when clicking outside */}
            <div
                className={`fixed inset-0 z-40 ${showFilters ? 'block' : 'hidden'}`}
                onClick={() => setShowFilters(false)}
            />
        </div>
    );
}