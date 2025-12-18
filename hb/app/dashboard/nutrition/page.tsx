"use client";
import { initializeApp } from 'firebase/app';
import {
    getAuth,
    onAuthStateChanged,
    signInAnonymously
} from 'firebase/auth';
import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    getFirestore,
    onSnapshot,
    query,
    updateDoc
} from 'firebase/firestore';
import { Activity, Apple, Calendar, Clock, Edit, Filter, Plus, Search, Trash2, TrendingUp, Users, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';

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

type FormData = Omit<Nutrition, 'id' | 'created_at' | 'updated_at'>;

// --- Utility Components ---
const Modal = ({ isOpen, title, children, onConfirm, onCancel, confirmText = 'አዎ ፣ ሰርዝ' }: {
    isOpen: boolean;
    title: string;
    children: React.ReactNode;
    onConfirm: () => void;
    onCancel: () => void;
    confirmText?: string;
}) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-gray-800 border border-gray-700 rounded-xl shadow-2xl w-full max-w-md p-6 animate-fadeIn">
                <div className="flex justify-between items-start mb-4">
                    <h3 className="text-lg font-bold text-white">{title}</h3>
                    <button onClick={onCancel} className="text-gray-400 hover:text-gray-200 transition">
                        <X size={20} />
                    </button>
                </div>
                <div className="text-gray-300 mb-6">{children}</div>
                <div className="flex justify-end space-x-3">
                    <button
                        onClick={onCancel}
                        className="px-4 py-2 text-sm font-medium text-gray-300 bg-gray-700 rounded-lg hover:bg-gray-600 transition"
                    >
                        ይቅር
                    </button>
                    <button
                        onClick={onConfirm}
                        className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition"
                    >
                        {confirmText}
                    </button>
                </div>
            </div>
        </div>
    );
};

// --- Main Application Component ---
export default function NutritionPage() {
    const router = useRouter();
    const [nutritionItems, setNutritionItems] = useState<Nutrition[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [user, setUser] = useState<any>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [selectedNutrition, setSelectedNutrition] = useState<Nutrition | null>(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [nutritionToDelete, setNutritionToDelete] = useState<string | null>(null);
    const [filterType, setFilterType] = useState<string>('All');
    const [showFilters, setShowFilters] = useState(false);

    const [formData, setFormData] = useState<FormData>({
        name: '',
        type: 'ጥቅልቅል',
        calories: 0,
        protein: 0,
        carbs: 0,
        fat: 0,
        servingSize: '1 ሳህን'
    });

    const nutritionTypes = [
        { value: 'All', label: 'ሁሉም', icon: Activity },
        { value: 'ጥቅልቅል', label: 'ጥቅልቅል', icon: Activity },
        { value: 'ምሳ', label: 'ምሳ', icon: Activity },
        { value: 'ምሽት', label: 'ምሽት', icon: Activity },
        { value: 'እራት መካከል', label: 'እራት መካከል', icon: Activity },
        { value: 'ማጣደጊያ', label: 'ማጣደጊያ', icon: Activity }
    ];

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
                setError("የአመጋገብ ዝርዝር ማምጣት አልተቻለም");
                setLoading(false);
            }
        );

        return () => unsubscribeSnapshot();
    }, [user]);

    // Handle form input changes
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: name === 'calories' || name === 'protein' || name === 'carbs' || name === 'fat'
                ? parseFloat(value) || 0
                : value
        }));
    };

    // Handle form submission - FIXED VERSION
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.name || formData.calories <= 0) {
            setError("እባክዎ ስም እና ካሎሪ ያስገቡ።");
            return;
        }

        setError(null);

        try {
            if (selectedNutrition) {
                // Update existing nutrition item - only include updated_at
                const nutritionData = {
                    ...formData,
                    updated_at: new Date()
                };

                const nutritionRef = doc(db, 'nutrition', selectedNutrition.id);
                await updateDoc(nutritionRef, nutritionData);
                setShowEditModal(false);
            } else {
                // Create new nutrition item - include both created_at and updated_at
                const nutritionData = {
                    ...formData,
                    created_at: new Date(),
                    updated_at: new Date()
                };

                await addDoc(collection(db, 'nutrition'), nutritionData);
                setShowCreateModal(false);
            }
            resetForm();
        } catch (err) {
            console.error('Error saving nutrition:', err);
            setError('የአመጋገብ ዝርዝር ማስቀመጥ አልተቻለም');
        }
    };

    // Handle edit nutrition
    const handleEdit = (nutrition: Nutrition) => {
        setSelectedNutrition(nutrition);
        setFormData({
            name: nutrition.name || '',
            type: nutrition.type || 'ጥቅልቅል',
            calories: nutrition.calories || 0,
            protein: nutrition.protein || 0,
            carbs: nutrition.carbs || 0,
            fat: nutrition.fat || 0,
            servingSize: nutrition.servingSize || '1 ሳህን'
        });
        setShowEditModal(true);
    };

    // Handle delete nutrition
    const handleDelete = async (nutritionId: string) => {
        setNutritionToDelete(nutritionId);
        setShowDeleteModal(true);
    };

    const executeDelete = async () => {
        if (!nutritionToDelete) return;

        try {
            await deleteDoc(doc(db, 'nutrition', nutritionToDelete));
            setShowDeleteModal(false);
            setNutritionToDelete(null);
        } catch (err) {
            console.error('Error deleting nutrition:', err);
            setError('የአመጋገብ ዝርዝርን ማስወገድ አልተቻለም');
            setShowDeleteModal(false);
        }
    };

    // Reset form
    const resetForm = () => {
        setFormData({
            name: '',
            type: 'ጥቅልቅል',
            calories: 0,
            protein: 0,
            carbs: 0,
            fat: 0,
            servingSize: '1 ሳህን'
        });
        setSelectedNutrition(null);
        setShowCreateModal(false);
        setShowEditModal(false);
    };

    // Filter nutrition items
    const filteredNutrition = useMemo(() => {
        let result = nutritionItems;

        // Search filter
        if (searchTerm) {
            result = result.filter((item) =>
                item.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                item.type?.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        // Type filter
        if (filterType !== 'All') {
            result = result.filter((item) => item.type === filterType);
        }

        return result;
    }, [nutritionItems, searchTerm, filterType]);

    // Calculate total macros
    const totalMacros = useMemo(() => {
        return filteredNutrition.reduce((acc, item) => ({
            calories: acc.calories + (item.calories || 0),
            protein: acc.protein + (item.protein || 0),
            carbs: acc.carbs + (item.carbs || 0),
            fat: acc.fat + (item.fat || 0)
        }), { calories: 0, protein: 0, carbs: 0, fat: 0 });
    }, [filteredNutrition]);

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

    const getTypeLabel = (type: string) => {
        const typeObj = nutritionTypes.find(t => t.value === type);
        return typeObj?.label || type;
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-900">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-teal-500 mx-auto mb-4"></div>
                    <div className="text-gray-300">የአመጋገብ ዝርዝር በመጫን ላይ...</div>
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
                            <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">የአመጋገብ አስተዳደር</h1>
                            <p className="text-gray-400">ጠቅላላ የአመጋገብ ዝርዝሮች: {nutritionItems.length}</p>
                        </div>
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => router.push('/overview')}
                                className="px-4 py-2 text-sm bg-gray-800 hover:bg-gray-700 rounded-lg transition"
                            >
                                ← ወደ ዳሽቦርድ
                            </button>
                            <button
                                onClick={() => setShowCreateModal(true)}
                                className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg flex items-center gap-2 transition"
                            >
                                <Plus size={18} />
                                <span className="hidden sm:inline">አዲስ አመጋገብ</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-xl p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-400">ጠቅላላ ካሎሪ</p>
                                <p className="text-2xl font-bold text-white">{totalMacros.calories.toFixed(0)}</p>
                            </div>
                            <div className="h-8 w-8 rounded-full bg-orange-500/20 flex items-center justify-center">
                                <Activity className="h-4 w-4 text-orange-500" />
                            </div>
                        </div>
                        <div className="mt-2 text-xs text-gray-500">ከጠቅላላ አመጋገብ ዝርዝር</div>
                    </div>
                    <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-xl p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-400">ጠቅላላ ፕሮቲን</p>
                                <p className="text-2xl font-bold text-white">{totalMacros.protein.toFixed(1)}g</p>
                            </div>
                            <div className="h-8 w-8 rounded-full bg-red-500/20 flex items-center justify-center">
                                <TrendingUp className="h-4 w-4 text-red-500" />
                            </div>
                        </div>
                        <div className="mt-2 text-xs text-gray-500">የደም ማጠናከሪያ</div>
                    </div>
                    <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-xl p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-400">ጠቅላላ ካርቦስ</p>
                                <p className="text-2xl font-bold text-white">{totalMacros.carbs.toFixed(1)}g</p>
                            </div>
                            <div className="h-8 w-8 rounded-full bg-yellow-500/20 flex items-center justify-center">
                                <Apple className="h-4 w-4 text-yellow-500" />
                            </div>
                        </div>
                        <div className="mt-2 text-xs text-gray-500">የኃይል ምንጭ</div>
                    </div>
                    <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-xl p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-400">ጠቅላላ ጨው</p>
                                <p className="text-2xl font-bold text-white">{totalMacros.fat.toFixed(1)}g</p>
                            </div>
                            <div className="h-8 w-8 rounded-full bg-blue-500/20 flex items-center justify-center">
                                <Users className="h-4 w-4 text-blue-500" />
                            </div>
                        </div>
                        <div className="mt-2 text-xs text-gray-500">ሰውነት ማጎልበቻ</div>
                    </div>
                </div>

                {/* Search and Filter Bar */}
                <div className="mb-6">
                    <div className="flex flex-col md:flex-row gap-3">
                        <div className="flex-1 relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 h-5 w-5" />
                            <input
                                type="text"
                                placeholder="አመጋገብ ይፈልጉ..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent text-white"
                            />
                        </div>
                        <div className="flex gap-3">
                            <div className="relative">
                                <button
                                    onClick={() => setShowFilters(!showFilters)}
                                    className="px-4 py-3 bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-lg flex items-center gap-2 hover:bg-gray-700 transition"
                                >
                                    <Filter size={18} />
                                    <span className="hidden sm:inline">ማጣሪያ</span>
                                </button>
                                {showFilters && (
                                    <div className="absolute top-full mt-2 right-0 w-48 bg-gray-800 border border-gray-700 rounded-lg shadow-lg z-10">
                                        <div className="p-3">
                                            <p className="text-sm text-gray-400 mb-2">አይነት በመሠረት</p>
                                            <select
                                                value={filterType}
                                                onChange={(e) => setFilterType(e.target.value)}
                                                className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg text-sm"
                                            >
                                                {nutritionTypes.map(type => (
                                                    <option key={type.value} value={type.value}>
                                                        {type.label}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Nutrition List */}
                <div className="bg-gray-800/30 backdrop-blur-sm border border-gray-700 rounded-xl overflow-hidden">
                    {filteredNutrition.length === 0 ? (
                        <div className="p-8 text-center">
                            <Apple className="h-12 w-12 text-gray-600 mx-auto mb-4" />
                            <p className="text-gray-400 mb-2">ምንም አመጋገብ አልተገኘም</p>
                            <p className="text-gray-500 text-sm mb-4">የፍለጋዎን ቃል ይቀይሩ ወይም አዲስ አመጋገብ ይጨምሩ</p>
                        </div>
                    ) : (
                        <div className="divide-y divide-gray-700/50">
                            {filteredNutrition.map((item) => (
                                <div key={item.id} className="p-4 hover:bg-gray-800/50 transition group">
                                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-3 mb-2">
                                                <h3 className="font-semibold text-white truncate">{item.name}</h3>
                                                <span className={`px-2 py-0.5 text-xs rounded-full border ${getTypeColor(item.type)}`}>
                                                    {getTypeLabel(item.type)}
                                                </span>
                                            </div>
                                            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-400">
                                                <span className="flex items-center gap-1">
                                                    <Calendar className="h-3.5 w-3.5" />
                                                    የተመዘገበው: {item.created_at?.toDate?.().toLocaleDateString('am-ET') || 'የለም'}
                                                </span>
                                                <span className="flex items-center gap-1">
                                                    <Clock className="h-3.5 w-3.5" />
                                                    መጠን: {item.servingSize}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="flex flex-wrap items-center gap-4">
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
                                            <div className="flex items-center gap-2">
                                                <button
                                                    onClick={() => handleEdit(item)}
                                                    className="p-2 text-blue-400 hover:text-blue-300 hover:bg-blue-500/10 rounded-lg transition"
                                                    title="አርትዕ"
                                                >
                                                    <Edit size={16} />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(item.id)}
                                                    className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition"
                                                    title="ሰርዝ"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                            {/* Total Row */}
                            <div className="p-4 bg-gray-800/50">
                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                    <div>
                                        <h3 className="font-semibold text-white">ጠቅላላ</h3>
                                        <p className="text-sm text-gray-400">{filteredNutrition.length} አመጋገቦች</p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="px-3 py-1.5 text-sm font-medium rounded-full bg-orange-500/20 text-orange-400">
                                            {totalMacros.calories.toFixed(0)} cal
                                        </span>
                                        <span className="px-3 py-1.5 text-sm font-medium rounded-full bg-red-500/20 text-red-400">
                                            {totalMacros.protein.toFixed(1)}g
                                        </span>
                                        <span className="px-3 py-1.5 text-sm font-medium rounded-full bg-yellow-500/20 text-yellow-400">
                                            {totalMacros.carbs.toFixed(1)}g
                                        </span>
                                        <span className="px-3 py-1.5 text-sm font-medium rounded-full bg-blue-500/20 text-blue-400">
                                            {totalMacros.fat.toFixed(1)}g
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Results Info */}
                <div className="mt-4 text-sm text-gray-500">
                    {filteredNutrition.length} አመጋገቦች ተገኝተዋል
                </div>
            </div>

            {/* Create/Edit Nutrition Modal */}
            {(showCreateModal || showEditModal) && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-gray-800 border border-gray-700 rounded-xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
                        <div className="sticky top-0 bg-gray-800 border-b border-gray-700 p-6">
                            <div className="flex items-center justify-between">
                                <h3 className="text-xl font-bold text-white">
                                    {selectedNutrition ? 'የአመጋገብ መረጃ አርትዕ' : 'አዲስ አመጋገብ ጨምር'}
                                </h3>
                                <button onClick={resetForm} className="text-gray-400 hover:text-gray-200 transition">
                                    <X size={20} />
                                </button>
                            </div>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            {/* Food Name */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-300 mb-1">የአመጋገብ ስም *</label>
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition text-white"
                                    placeholder="ለምሳሌ: እንቁላል ቂጣ እና ባቄላ"
                                    required
                                />
                            </div>

                            {/* Food Type */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-300 mb-1">የአመጋገብ ዓይነት</label>
                                <select
                                    name="type"
                                    value={formData.type}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition text-white"
                                >
                                    {nutritionTypes.filter(t => t.value !== 'All').map(type => (
                                        <option key={type.value} value={type.value}>{type.label}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Serving Size */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-300 mb-1">የመመገቢያ መጠን</label>
                                <input
                                    type="text"
                                    name="servingSize"
                                    value={formData.servingSize}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition text-white"
                                    placeholder="ለምሳሌ: 1 ሳህን, 100 ግራም"
                                />
                            </div>

                            {/* Macros Grid */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-300 mb-1">ካሎሪ *</label>
                                    <input
                                        type="number"
                                        name="calories"
                                        min="0"
                                        step="1"
                                        value={formData.calories}
                                        onChange={handleInputChange}
                                        className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition text-white"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-300 mb-1">ፕሮቲን (g)</label>
                                    <input
                                        type="number"
                                        name="protein"
                                        min="0"
                                        step="0.1"
                                        value={formData.protein}
                                        onChange={handleInputChange}
                                        className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition text-white"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-300 mb-1">ካርቦስ (g)</label>
                                    <input
                                        type="number"
                                        name="carbs"
                                        min="0"
                                        step="0.1"
                                        value={formData.carbs}
                                        onChange={handleInputChange}
                                        className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition text-white"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-300 mb-1">ጨው (g)</label>
                                    <input
                                        type="number"
                                        name="fat"
                                        min="0"
                                        step="0.1"
                                        value={formData.fat}
                                        onChange={handleInputChange}
                                        className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition text-white"
                                    />
                                </div>
                            </div>

                            {/* Form Actions */}
                            <div className="pt-4 flex justify-end space-x-3">
                                <button
                                    type="button"
                                    onClick={resetForm}
                                    className="px-6 py-2.5 border border-gray-600 text-gray-300 rounded-lg hover:bg-gray-700 transition"
                                >
                                    ይቅር
                                </button>
                                <button
                                    type="submit"
                                    className="px-6 py-2.5 bg-teal-600 text-white font-semibold rounded-lg hover:bg-teal-700 transition shadow-lg"
                                >
                                    {selectedNutrition ? 'አልቅው' : 'ይመዝገብ'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            <Modal
                isOpen={showDeleteModal}
                title="ማስወገድን ያረጋግጡ"
                onCancel={() => setShowDeleteModal(false)}
                onConfirm={executeDelete}
                confirmText="አዎ ፣ ሰርዝ"
            >
                <p className="text-gray-300">ይህን የአመጋገብ ዝርዝር ለማስወገድ ፍጹም እርግጠኛ ነዎት? ይህ ድርጊት አይመለስም።</p>
            </Modal>

            {/* Close dropdowns when clicking outside */}
            <div
                className={`fixed inset-0 z-40 ${showFilters ? 'block' : 'hidden'}`}
                onClick={() => setShowFilters(false)}
            />
        </div>
    );
}