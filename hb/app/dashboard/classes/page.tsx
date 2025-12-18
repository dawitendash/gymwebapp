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
import { Edit, Filter, Menu, Plus, Search, Trash2, X, Grid, List, Calendar, Users, Clock } from 'lucide-react';
import { useEffect, useState } from 'react';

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

interface GymClass {
    id: string;
    name: string;
    description: string;
    instructor: string;
    category: string;
    date: string;
    startTime: string;
    endTime: string;
    capacity: number;
    created_at?: any;
    updated_at?: any;
}

// --- Custom Confirmation Modal Component ---
interface ConfirmationModalProps {
    message: string;
    onConfirm: () => void;
    onCancel: () => void;
    isOpen: boolean;
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({ message, onConfirm, onCancel, isOpen }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-gray-800 rounded-xl max-w-sm w-full p-6">
                <div className="flex justify-between items-start mb-4">
                    <h3 className="text-lg font-bold text-gray-800 dark:text-white">{message}</h3>
                    <button onClick={onCancel} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                        <X size={20} />
                    </button>
                </div>
                <div className="flex justify-end space-x-3">
                    <button
                        onClick={onCancel}
                        className="px-4 py-2 text-gray-600 dark:text-gray-300 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                    >
                        ይቅር
                    </button>
                    <button
                        onClick={onConfirm}
                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                    >
                        ሰርዝ
                    </button>
                </div>
            </div>
        </div>
    );
};

// --- Main Application Component ---
const App = () => {
    const [classes, setClasses] = useState<GymClass[]>([]);
    const [trainers, setTrainers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<any>(null);
    const [user, setUser] = useState<any>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [selectedClass, setSelectedClass] = useState<GymClass | null>(null);
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [classToDelete, setClassToDelete] = useState<string | null>(null);
    const [showMobileMenu, setShowMobileMenu] = useState(false);
    const [viewMode, setViewMode] = useState<'list' | 'grid'>('list'); // 'list' or 'grid'
    const [selectedCategory, setSelectedCategory] = useState<string>('all');
    const [selectedDate, setSelectedDate] = useState<string>('');

    const [formData, setFormData] = useState({
        name: '',
        description: '',
        instructor: '',
        category: 'ዮጋ',
        date: new Date().toISOString().split('T')[0],
        startTime: '09:00',
        endTime: '10:00',
        capacity: 20
    });

    const categories = ['ዮጋ', 'ሂአይቲ', 'የኃይል ማሰልጠኛ', 'ካርዲዮ', 'ፒላተስ', 'ክሮስፊት', 'ዳንስ', 'ቦክሲንጅ'];
    const timeSlots = [
        '06:00', '07:00', '08:00', '09:00', '10:00', '11:00', '12:00',
        '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00'
    ];

    // 1. Handle Authentication
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser);
            if (!currentUser) {
                signInAnonymously(auth).catch((err) => {
                    console.error("Auth Error:", err);
                    setError("ማረጋገጫ አልተሳካም። እባክዎ የFirebase ቅንብሮችን ያረጋግጡ።");
                });
            }
        });
        return () => unsubscribe();
    }, []);

    // 2. Fetch Classes Data
    useEffect(() => {
        if (!user) return;

        setLoading(true);
        const q = query(collection(db, 'class'));

        const unsubscribeSnapshot = onSnapshot(q,
            (snapshot) => {
                const classList = snapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                } as GymClass));
                setClasses(classList);
                setLoading(false);
            },
            (err) => {
                console.error("Firestore Error:", err);
                setError(`ክፍሎችን ለማምጣት ስህተት፡ ${err.message}። ለዝርዝሮች ኮንሶል ያረጋግጡ።`);
                setLoading(false);
            }
        );

        return () => unsubscribeSnapshot();
    }, [user]);

    // 3. Fetch Trainers Data
    useEffect(() => {
        if (!user) return;

        const q = query(collection(db, 'trainers'));
        const unsubscribeSnapshot = onSnapshot(q,
            (snapshot) => {
                const trainerList = snapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                }));
                setTrainers(trainerList);
            },
            (err) => {
                console.error("Error fetching trainers:", err);
                setError(`ሰልጣኞችን ለማምጣት ስህተት፡ ${err.message}`);
            }
        );

        return () => unsubscribeSnapshot();
    }, [user]);

    // Handle form input changes
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: name === 'capacity' ? parseInt(value, 10) || 0 : value
        }));
    };

    // Handle form submission
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.name || !formData.instructor || !formData.date) {
            alert('እባክዎ የክፍል ስም፣ መምህር እና ቀን ያስገቡ።');
            return;
        }

        try {
            const classData = {
                ...formData,
                created_at: selectedClass ? undefined : new Date(),
                updated_at: new Date()
            };

            if (selectedClass) {
                const classRef = doc(db, 'class', selectedClass.id);
                await updateDoc(classRef, classData);
                setShowEditModal(false);
            } else {
                await addDoc(collection(db, 'class'), classData);
                setShowCreateModal(false);
            }
            resetForm();
        } catch (err: any) {
            console.error('Error saving class:', err);
            setError(`ክፍል ለመፍጠር/ማዘመን አልተቻለም: ${err.message}`);
        }
    };

    // Handle edit class
    const handleEdit = (cls: GymClass) => {
        setSelectedClass(cls);
        setFormData({
            name: cls.name || '',
            description: cls.description || '',
            instructor: cls.instructor || '',
            category: cls.category || 'ዮጋ',
            date: cls.date || new Date().toISOString().split('T')[0],
            startTime: cls.startTime || '09:00',
            endTime: cls.endTime || '10:00',
            capacity: cls.capacity || 20
        });
        setShowEditModal(true);
    };

    // Handle delete class
    const handleDelete = (classId: string) => {
        setClassToDelete(classId);
        setShowConfirmModal(true);
    };

    const executeDelete = async () => {
        if (!classToDelete) return;

        try {
            await deleteDoc(doc(db, 'class', classToDelete));
            setShowConfirmModal(false);
            setClassToDelete(null);
        } catch (err: any) {
            console.error('Error deleting class:', err);
            setError(`ክፍልን ለማስወገድ አልተቻለም: ${err.message}`);
        }
    };

    // Reset form
    const resetForm = () => {
        setFormData({
            name: '',
            description: '',
            instructor: '',
            category: 'ዮጋ',
            date: new Date().toISOString().split('T')[0],
            startTime: '09:00',
            endTime: '10:00',
            capacity: 20
        });
        setSelectedClass(null);
        setShowCreateModal(false);
        setShowEditModal(false);
    };

    // Filter classes
    const filteredClasses = classes.filter((cls) => {
        // Search filter
        const matchesSearch = searchTerm ? (
            cls.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            cls.instructor?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            cls.category?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            cls.description?.toLowerCase().includes(searchTerm.toLowerCase())
        ) : true;

        // Category filter
        const matchesCategory = selectedCategory === 'all' || cls.category === selectedCategory;

        // Date filter
        const matchesDate = !selectedDate || cls.date === selectedDate;

        return matchesSearch && matchesCategory && matchesDate;
    });

    // Get only active trainers for the dropdown
    const activeTrainers = trainers.filter(trainer =>
        trainer.status === 'Active' || trainer.status === undefined
    );

    const getCategoryColor = (category: string) => {
        const cat = category?.toLowerCase() || '';
        if (cat.includes('ዮጋ')) return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300';
        if (cat.includes('ሂአይቲ')) return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300';
        if (cat.includes('ኃይል')) return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300';
        if (cat.includes('ካርዲዮ')) return 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300';
        if (cat.includes('ፒላተስ')) return 'bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-300';
        if (cat.includes('ክሮስፊት')) return 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300';
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    };

    const formatTime = (time: string) => {
        if (!time) return '';
        const [hours, minutes] = time.split(':');
        const hour = parseInt(hours, 10);
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const displayHour = hour % 12 || 12;
        return `${displayHour}:${minutes} ${ampm}`;
    };

    const formatDate = (dateString: string) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleDateString('am-ET', {
            weekday: 'short',
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    // Mobile menu toggle
    const toggleMobileMenu = () => {
        setShowMobileMenu(!showMobileMenu);
    };

    // Close modals on escape key
    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                if (showCreateModal) setShowCreateModal(false);
                if (showEditModal) setShowEditModal(false);
                if (showConfirmModal) setShowConfirmModal(false);
                if (showMobileMenu) setShowMobileMenu(false);
            }
        };
        window.addEventListener('keydown', handleEscape);
        return () => window.removeEventListener('keydown', handleEscape);
    }, [showCreateModal, showEditModal, showConfirmModal, showMobileMenu]);

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-gray-200 font-sans">
            {/* Mobile Menu Overlay */}
            {showMobileMenu && (
                <div
                    className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
                    onClick={toggleMobileMenu}
                />
            )}

            {/* Header */}
            <header className="bg-white dark:bg-gray-800 shadow-sm sticky top-0 z-30">
                <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 h-16 flex items-center justify-between">
                    {/* Left side - Logo and Mobile menu */}
                    <div className="flex items-center space-x-2 sm:space-x-3">
                        <button
                            onClick={toggleMobileMenu}
                            className="lg:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                            aria-label="Open menu"
                        >
                            <Menu size={20} />
                        </button>
                        <div className="flex items-center space-x-2">
                            <div className="bg-blue-600 p-1.5 sm:p-2 rounded-lg">
                                <svg className="w-5 h-5 sm:w-6 sm:h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                                </svg>
                            </div>
                            <h1 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white truncate max-w-[150px] sm:max-w-none">
                                የጂም ክፍል አስተዳደር
                            </h1>
                        </div>
                    </div>

                    {/* Right side - User info and create button */}
                    <div className="flex items-center gap-2 sm:gap-4">
                        <div className="hidden sm:block text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                            {user ? 'ተገናኝቷል' : 'በመገናኘት ላይ...'}
                        </div>
                        <button
                            onClick={() => setShowCreateModal(true)}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg flex items-center gap-1 sm:gap-2 transition-colors text-sm sm:text-base whitespace-nowrap"
                        >
                            <Plus size={16} />
                            <span className="hidden sm:inline">አዲስ ክፍል</span>
                            <span className="sm:hidden">ጨምር</span>
                        </button>
                    </div>
                </div>

                {/* Mobile Menu */}
                <div className={`fixed left-0 top-16 w-64 h-[calc(100vh-4rem)] bg-white dark:bg-gray-800 shadow-lg z-40 transform transition-transform duration-300 ease-in-out lg:hidden ${showMobileMenu ? 'translate-x-0' : '-translate-x-full'}`}>
                    <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="font-semibold text-gray-800 dark:text-white">ፈልግ እና አስተካክል</h2>
                            <button onClick={toggleMobileMenu} className="p-1">
                                <X size={18} />
                            </button>
                        </div>
                        <div className="space-y-4">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="ክፍሎችን ይፈልጉ..."
                                    className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">ምድብ ይምረጡ</label>
                                <select
                                    className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    value={selectedCategory}
                                    onChange={(e) => setSelectedCategory(e.target.value)}
                                >
                                    <option value="all">ሁሉም ምድቦች</option>
                                    {categories.map(cat => (
                                        <option key={cat} value={cat}>{cat}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">በቀን ፈልግ</label>
                                <input
                                    type="date"
                                    className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    value={selectedDate}
                                    onChange={(e) => setSelectedDate(e.target.value)}
                                />
                            </div>
                        </div>
                    </div>
                    <div className="p-4">
                        <div className="mb-4">
                            <h3 className="font-semibold text-gray-800 dark:text-white mb-2">እይታ ዓይነት</h3>
                            <div className="flex gap-2">
                                <button
                                    onClick={() => setViewMode('grid')}
                                    className={`flex-1 py-2 rounded-lg flex items-center justify-center gap-2 ${viewMode === 'grid' ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400'}`}
                                >
                                    <Grid size={16} />
                                    <span className="text-sm">ፍርግርግ</span>
                                </button>
                                <button
                                    onClick={() => setViewMode('list')}
                                    className={`flex-1 py-2 rounded-lg flex items-center justify-center gap-2 ${viewMode === 'list' ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400'}`}
                                >
                                    <List size={16} />
                                    <span className="text-sm">ዝርዝር</span>
                                </button>
                            </div>
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                            ጠቅላላ ክፍሎች: {classes.length}
                        </div>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-4 sm:py-6 lg:py-8">
                {/* Stats and Filters - Responsive */}
                <div className="mb-6 space-y-4">
                    {/* Stats Cards */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                        <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center gap-2 sm:gap-3">
                            <div className="p-1.5 sm:p-2 bg-blue-50 dark:bg-blue-900/20 rounded-full text-blue-600 dark:text-blue-400">
                                <Calendar className="w-4 h-4 sm:w-5 sm:h-5" />
                            </div>
                            <div className="min-w-0">
                                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 font-medium truncate">ጠቅላላ ክፍሎች</p>
                                <p className="text-lg sm:text-2xl font-bold text-gray-900 dark:text-white truncate">{classes.length}</p>
                            </div>
                        </div>
                        <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center gap-2 sm:gap-3">
                            <div className="p-1.5 sm:p-2 bg-green-50 dark:bg-green-900/20 rounded-full text-green-600 dark:text-green-400">
                                <Users className="w-4 h-4 sm:w-5 sm:h-5" />
                            </div>
                            <div className="min-w-0">
                                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 font-medium truncate">ሰልጣኞች</p>
                                <p className="text-lg sm:text-2xl font-bold text-gray-900 dark:text-white truncate">{trainers.length}</p>
                            </div>
                        </div>
                        <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center gap-2 sm:gap-3">
                            <div className="p-1.5 sm:p-2 bg-yellow-50 dark:bg-yellow-900/20 rounded-full text-yellow-600 dark:text-yellow-400">
                                <Clock className="w-4 h-4 sm:w-5 sm:h-5" />
                            </div>
                            <div className="min-w-0">
                                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 font-medium truncate">ንቁ ሰልጣኞች</p>
                                <p className="text-lg sm:text-2xl font-bold text-gray-900 dark:text-white truncate">{activeTrainers.length}</p>
                            </div>
                        </div>
                        <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center gap-2 sm:gap-3">
                            <div className="p-1.5 sm:p-2 bg-purple-50 dark:bg-purple-900/20 rounded-full text-purple-600 dark:text-purple-400">
                                <Filter className="w-4 h-4 sm:w-5 sm:h-5" />
                            </div>
                            <div className="min-w-0">
                                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 font-medium truncate">ከተፈለገ</p>
                                <p className="text-lg sm:text-2xl font-bold text-gray-900 dark:text-white truncate">{filteredClasses.length}</p>
                            </div>
                        </div>
                    </div>

                    {/* Desktop Filters */}
                    <div className="hidden lg:flex items-center justify-between gap-4">
                        <div className="flex-1 flex items-center gap-4">
                            <div className="relative flex-1 max-w-md">
                                <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                                <input
                                    type="text"
                                    placeholder="ክፍሎችን ይፈልጉ..."
                                    className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                            <select
                                className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                value={selectedCategory}
                                onChange={(e) => setSelectedCategory(e.target.value)}
                            >
                                <option value="all">ሁሉም ምድቦች</option>
                                {categories.map(cat => (
                                    <option key={cat} value={cat}>{cat}</option>
                                ))}
                            </select>
                            <input
                                type="date"
                                className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                value={selectedDate}
                                onChange={(e) => setSelectedDate(e.target.value)}
                            />
                            <button
                                onClick={() => {
                                    setSearchTerm('');
                                    setSelectedCategory('all');
                                    setSelectedDate('');
                                }}
                                className="px-3 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-300"
                            >
                                አጽዳ
                            </button>
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setViewMode('grid')}
                                className={`p-2 rounded-lg ${viewMode === 'grid' ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'}`}
                                title="ፍርግርግ እይታ"
                            >
                                <Grid size={20} />
                            </button>
                            <button
                                onClick={() => setViewMode('list')}
                                className={`p-2 rounded-lg ${viewMode === 'list' ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'}`}
                                title="ዝርዝር እይታ"
                            >
                                <List size={20} />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Mobile Filter Button */}
                <div className="lg:hidden mb-4">
                    <button
                        onClick={toggleMobileMenu}
                        className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300"
                    >
                        <Filter size={16} />
                        <span>ፈልግ እና አስተካክል</span>
                    </button>
                </div>

                {/* Content Area */}
                {error ? (
                    <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-6 text-center">
                        <svg className="w-12 h-12 text-red-500 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <h3 className="text-lg font-semibold text-red-800 dark:text-red-400 mb-2">የግንኙነት ስህተት</h3>
                        <p className="text-red-600 dark:text-red-300 max-w-md mx-auto">{error}</p>
                    </div>
                ) : loading ? (
                    <div className={`grid gap-4 ${viewMode === 'grid' ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}>
                        {[1, 2, 3, 4, 5, 6].map(i => (
                            <div key={i} className="bg-white dark:bg-gray-800 h-48 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 animate-pulse"></div>
                        ))}
                    </div>
                ) : filteredClasses.length === 0 ? (
                    <div className="text-center py-12 sm:py-20 bg-white dark:bg-gray-800 rounded-xl border border-dashed border-gray-300 dark:border-gray-700">
                        <svg className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">ክፍል አልተገኘም</h3>
                        <p className="text-gray-500 dark:text-gray-400 mb-4">የፍለጋ ቃላትዎን ይለውጡና እንደገና ይሞክሩ።</p>
                        <button
                            onClick={() => setShowCreateModal(true)}
                            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                        >
                            <Plus size={16} />
                            አዲስ ክፍል ፍጠር
                        </button>
                    </div>
                ) : viewMode === 'grid' ? (
                    // Grid View
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                        {filteredClasses.map((cls) => {
                            const trainer = trainers.find(t => t.name === cls.instructor);
                            return (
                                <div key={cls.id} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden hover:shadow-md transition-shadow">
                                    <div className="p-4 sm:p-6">
                                        <div className="flex justify-between items-start mb-3">
                                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white truncate pr-2">
                                                {cls.name || 'ያልታወቀ ክፍል'}
                                            </h3>
                                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${getCategoryColor(cls.category)} flex-shrink-0`}>
                                                {cls.category || 'ምድብ የለም'}
                                            </span>
                                        </div>

                                        <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2">
                                            {cls.description || 'መግለጫ የለም'}
                                        </p>

                                        <div className="space-y-2 mb-4">
                                            <div className="flex items-center text-sm">
                                                <Users className="w-4 h-4 text-gray-400 mr-2 flex-shrink-0" />
                                                <span className="text-gray-700 dark:text-gray-300 truncate">
                                                    {cls.instructor || 'መምህር የለም'}
                                                </span>
                                            </div>
                                            <div className="flex items-center text-sm">
                                                <Calendar className="w-4 h-4 text-gray-400 mr-2 flex-shrink-0" />
                                                <span className="text-gray-700 dark:text-gray-300">
                                                    {formatDate(cls.date)}
                                                </span>
                                            </div>
                                            <div className="flex items-center text-sm">
                                                <Clock className="w-4 h-4 text-gray-400 mr-2 flex-shrink-0" />
                                                <span className="text-gray-700 dark:text-gray-300">
                                                    {formatTime(cls.startTime)} - {formatTime(cls.endTime)}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="flex justify-between items-center pt-4 border-t border-gray-100 dark:border-gray-700">
                                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                                {cls.capacity} ቦታዎች
                                            </span>
                                            <div className="flex gap-1">
                                                <button
                                                    onClick={() => handleEdit(cls)}
                                                    className="p-2 text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 rounded-full hover:bg-blue-50 dark:hover:bg-blue-900/20"
                                                    title="አርትዕ"
                                                >
                                                    <Edit size={16} />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(cls.id)}
                                                    className="p-2 text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 rounded-full hover:bg-red-50 dark:hover:bg-red-900/20"
                                                    title="ሰርዝ"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    // List View
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                <thead className="bg-gray-50 dark:bg-gray-700">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">ክፍል</th>
                                        <th className="hidden md:table-cell px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">መምህር</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">ምድብ</th>
                                        <th className="hidden sm:table-cell px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">መርሐግብር</th>
                                        <th className="hidden lg:table-cell px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">መጠን</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">ድርጊቶች</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-100 dark:divide-gray-700">
                                    {filteredClasses.map((cls) => {
                                        const trainer = trainers.find(t => t.name === cls.instructor);
                                        return (
                                            <tr key={cls.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                                                <td className="px-4 py-4">
                                                    <div className="min-w-0">
                                                        <div className="text-sm font-medium text-gray-900 dark:text-white truncate">
                                                            {cls.name || 'ያልታወቀ'}
                                                        </div>
                                                        <div className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-[200px]">
                                                            {cls.description || 'መግለጫ የለም'}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="hidden md:table-cell px-4 py-4">
                                                    <div className="flex items-center min-w-0">
                                                        {trainer?.image ? (
                                                            <img
                                                                src={trainer.image}
                                                                alt={trainer.name}
                                                                className="h-8 w-8 rounded-full mr-3 object-cover flex-shrink-0"
                                                            />
                                                        ) : (
                                                            <div className="h-8 w-8 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-400 flex items-center justify-center font-bold mr-3 flex-shrink-0">
                                                                {trainer?.name?.charAt(0)?.toUpperCase() || '?'}
                                                            </div>
                                                        )}
                                                        <div className="min-w-0">
                                                            <div className="text-sm font-medium text-gray-900 dark:text-white truncate">
                                                                {cls.instructor || 'መምህር የለም'}
                                                            </div>
                                                            {trainer?.specialty && (
                                                                <div className="text-xs text-gray-500 dark:text-gray-400 truncate">{trainer.specialty}</div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-4">
                                                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getCategoryColor(cls.category)}`}>
                                                        {cls.category || 'ምድብ የለም'}
                                                    </span>
                                                </td>
                                                <td className="hidden sm:table-cell px-4 py-4">
                                                    <div className="text-sm font-medium text-gray-900 dark:text-white">{formatDate(cls.date)}</div>
                                                    <div className="text-xs text-gray-500 dark:text-gray-400">
                                                        {formatTime(cls.startTime)} - {formatTime(cls.endTime)}
                                                    </div>
                                                </td>
                                                <td className="hidden lg:table-cell px-4 py-4">
                                                    <span className="px-2 py-1 text-xs font-medium rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-800 dark:text-indigo-300">
                                                        {cls.capacity} ቦታዎች
                                                    </span>
                                                </td>
                                                <td className="px-4 py-4">
                                                    <div className="flex items-center gap-2">
                                                        <button
                                                            onClick={() => handleEdit(cls)}
                                                            className="p-1.5 text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 rounded-full hover:bg-blue-50 dark:hover:bg-blue-900/20"
                                                            title="አርትዕ"
                                                        >
                                                            <Edit size={16} />
                                                        </button>
                                                        <button
                                                            onClick={() => handleDelete(cls.id)}
                                                            className="p-1.5 text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 rounded-full hover:bg-red-50 dark:hover:bg-red-900/20"
                                                            title="ሰርዝ"
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Pagination/Info */}
                {filteredClasses.length > 0 && (
                    <div className="mt-6 flex flex-col sm:flex-row items-center justify-between text-sm text-gray-500 dark:text-gray-400">
                        <div className="mb-2 sm:mb-0">
                            በአጠቃላይ {filteredClasses.length} ክፍሎች ተገኝተዋል
                        </div>
                        <div className="flex items-center gap-4">
                            <button
                                onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
                                className="flex items-center gap-1 px-3 py-1 rounded-lg border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700"
                            >
                                {viewMode === 'grid' ? (
                                    <>
                                        <List size={14} />
                                        <span>ዝርዝር እይታ</span>
                                    </>
                                ) : (
                                    <>
                                        <Grid size={14} />
                                        <span>ፍርግርግ እይታ</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                )}
            </main>

            {/* Floating Action Button for Mobile */}
            <button
                onClick={() => setShowCreateModal(true)}
                className="fixed bottom-6 right-6 lg:hidden bg-blue-600 text-white p-4 rounded-full shadow-lg hover:bg-blue-700 transition-colors z-30"
                aria-label="Create new class"
            >
                <Plus size={24} />
            </button>

            {/* Modals (Create and Edit) */}
            {(showCreateModal || showEditModal) && (
                <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-gray-800 rounded-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-4 sm:p-6 border-b border-gray-200 dark:border-gray-700">
                            <div className="flex items-center justify-between">
                                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                                    {showEditModal ? 'ክፍል አርትዕ' : 'አዲስ ክፍል ያስገቡ'}
                                </h2>
                                <button
                                    onClick={resetForm}
                                    className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                                >
                                    <X size={20} />
                                </button>
                            </div>
                        </div>

                        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">የክፍል ስም</label>
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">መግለጫ</label>
                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleInputChange}
                                    rows={3}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700"
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">መምህር</label>
                                    <select
                                        name="instructor"
                                        value={formData.instructor}
                                        onChange={handleInputChange}
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700"
                                        required
                                    >
                                        <option value="">መምህር ይምረጡ...</option>
                                        {activeTrainers.map(trainer => (
                                            <option key={trainer.id} value={trainer.name}>
                                                {trainer.name} {trainer.specialty ? `(${trainer.specialty})` : ''}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">ምድብ</label>
                                    <select
                                        name="category"
                                        value={formData.category}
                                        onChange={handleInputChange}
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700"
                                    >
                                        {categories.map(category => (
                                            <option key={category} value={category}>{category}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">ቀን</label>
                                    <input
                                        type="date"
                                        name="date"
                                        value={formData.date}
                                        onChange={handleInputChange}
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">መጀመሪያ</label>
                                    <select
                                        name="startTime"
                                        value={formData.startTime}
                                        onChange={handleInputChange}
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700"
                                    >
                                        {timeSlots.map(time => (
                                            <option key={time} value={time}>{time}</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">መጨረሻ</label>
                                    <select
                                        name="endTime"
                                        value={formData.endTime}
                                        onChange={handleInputChange}
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700"
                                    >
                                        {timeSlots.map(time => (
                                            <option key={time} value={time}>{time}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">ከፍተኛ ተሳታፊዎች</label>
                                <input
                                    type="number"
                                    name="capacity"
                                    min="1"
                                    max="100"
                                    value={formData.capacity}
                                    onChange={handleInputChange}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700"
                                />
                            </div>

                            <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={resetForm}
                                    className="px-4 py-2 text-gray-600 dark:text-gray-300 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors order-2 sm:order-1"
                                >
                                    ይቅር
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors order-1 sm:order-2"
                                >
                                    {showEditModal ? 'ክፍል አልቅው' : 'ክፍል ፍጠር'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            <ConfirmationModal
                message="ይህን ክፍል ለማስወገድ እርግጠኛ ነዎት?"
                onConfirm={executeDelete}
                onCancel={() => {
                    setShowConfirmModal(false);
                    setClassToDelete(null);
                }}
                isOpen={showConfirmModal}
            />
        </div>
    );
}

export default App;