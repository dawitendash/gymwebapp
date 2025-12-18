"use client"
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
import { Calendar, Camera, Clock, Edit, Filter, Loader2, MoreVertical, Plus, Search, Trash2, UserCircle2, Users, X } from 'lucide-react';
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
type Trainer = {
    id: string;
    fullname: string;
    specialty: string;
    experience: string;
    phone: string;
    shift: string;
    status: 'Active' | 'Inactive' | 'On Leave' | 'ንቁ' | 'ንቁ ያልሆነ' | 'በፈቃድ ላይ';
    image?: string;
    created_at?: any;
    updated_at?: any;
};

type FormData = Omit<Trainer, 'id' | 'created_at' | 'updated_at'> & {
    imageFile?: File;
};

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
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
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

// --- Utility Functions for Image Handling ---
const encodeImageToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = error => reject(error);
    });
};

// --- Main Application Component ---
const TrainerManagement = () => {
    const router = useRouter();
    const [trainers, setTrainers] = useState<Trainer[]>([]);
    const [filteredTrainers, setFilteredTrainers] = useState<Trainer[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [user, setUser] = useState<any>(null);
    const [showFormModal, setShowFormModal] = useState(false);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [uploadingImage, setUploadingImage] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('all');
    const [showFilters, setShowFilters] = useState(false);
    const [activeTrainerMenu, setActiveTrainerMenu] = useState<string | null>(null);

    const [formData, setFormData] = useState<FormData>({
        fullname: '',
        specialty: '',
        experience: '',
        phone: '',
        shift: '',
        status: 'ንቁ',
        image: ''
    });
    const [editingTrainerId, setEditingTrainerId] = useState<string | null>(null);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [trainerToDelete, setTrainerToDelete] = useState<string | null>(null);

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
        const q = query(collection(db, 'trainers'));

        const unsubscribeSnapshot = onSnapshot(q,
            (snapshot) => {
                const trainerList = snapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                } as Trainer));
                setTrainers(trainerList);
                setFilteredTrainers(trainerList);
                setLoading(false);
            },
            (err) => {
                console.error("Firestore Error:", err);
                setError("ሰልጣኞችን ማምጣት አልተቻለም");
                setLoading(false);
            }
        );

        return () => unsubscribeSnapshot();
    }, [user]);

    // 3. Filter trainers based on search and status
    useEffect(() => {
        let result = trainers;

        // Search filter
        if (searchTerm) {
            result = result.filter(trainer =>
                trainer.fullname?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                trainer.specialty?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                trainer.phone?.includes(searchTerm)
            );
        }

        // Status filter
        if (statusFilter !== 'all') {
            result = result.filter(trainer => trainer.status === statusFilter);
        }

        setFilteredTrainers(result);
    }, [searchTerm, statusFilter, trainers]);

    const resetForm = () => {
        setFormData({
            fullname: '',
            specialty: '',
            experience: '',
            phone: '',
            shift: '',
            status: 'ንቁ',
            image: ''
        });
        setImagePreview(null);
        setEditingTrainerId(null);
        setShowFormModal(false);
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Check file type
        if (!file.type.startsWith('image/')) {
            setError('እባክዎ የምስል ፋይል ይምረጡ።');
            return;
        }

        // Check file size (max 2MB)
        if (file.size > 2 * 1024 * 1024) {
            setError('የምስሉ መጠን ከ 2MB መብለጥ የለበትም።');
            return;
        }

        setUploadingImage(true);
        try {
            // Create preview
            const reader = new FileReader();
            reader.onload = (e) => {
                setImagePreview(e.target?.result as string);
            };
            reader.readAsDataURL(file);

            // Encode image to Base64
            const base64Image = await encodeImageToBase64(file);
            setFormData(prev => ({
                ...prev,
                image: base64Image,
                imageFile: file
            }));
            setError(null);
        } catch (err) {
            console.error('Error encoding image:', err);
            setError('ምስሉን ማምጣት አልተቻለም።');
        } finally {
            setUploadingImage(false);
        }
    };

    const removeImage = () => {
        setFormData(prev => ({ ...prev, image: '' }));
        setImagePreview(null);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.fullname || !formData.specialty || !formData.phone) {
            setError("እባክዎ ስም፣ ልዩ የሙያ ብቃት እና ስልክ ቁጥር ይሙሉ።");
            return;
        }

        setError(null);

        try {
            const trainerData: Omit<Trainer, 'id'> = {
                fullname: formData.fullname,
                specialty: formData.specialty,
                experience: formData.experience,
                phone: formData.phone,
                shift: formData.shift,
                status: formData.status,
                image: formData.image,
                updated_at: new Date()
            };

            if (editingTrainerId) {
                // Update existing trainer
                const trainerRef = doc(db, 'trainers', editingTrainerId);
                await updateDoc(trainerRef, trainerData);
            } else {
                // Create new trainer
                trainerData.created_at = new Date();
                await addDoc(collection(db, 'trainers'), trainerData);
            }
            setShowFormModal(false);
            resetForm();
        } catch (err) {
            console.error('Error saving trainer:', err);
            setError('ሰልጣኝን ማስቀመጥ አልተቻለም');
        }
    };

    const handleEdit = (trainer: Trainer) => {
        setFormData({
            fullname: trainer.fullname || '',
            specialty: trainer.specialty || '',
            experience: trainer.experience || '',
            phone: trainer.phone || '',
            shift: trainer.shift || '',
            status: trainer.status || 'ንቁ',
            image: trainer.image || ''
        });

        if (trainer.image && trainer.image.startsWith('data:image')) {
            setImagePreview(trainer.image);
        } else {
            setImagePreview(null);
        }

        setEditingTrainerId(trainer.id);
        setShowFormModal(true);
        setActiveTrainerMenu(null);
    };

    const openDeleteModal = (id: string) => {
        setTrainerToDelete(id);
        setIsDeleteModalOpen(true);
        setActiveTrainerMenu(null);
    };

    const handleDelete = async () => {
        if (!trainerToDelete) {
            setError("ለመሰረዝ አልተቻለም");
            setIsDeleteModalOpen(false);
            return;
        }

        setError(null);

        try {
            await deleteDoc(doc(db, 'trainers', trainerToDelete));
            setTrainerToDelete(null);
            setIsDeleteModalOpen(false);
        } catch (err) {
            console.error('Error deleting trainer:', err);
            setError('ሰልጣኝን ማስወገድ አልተቻለም');
            setIsDeleteModalOpen(false);
        }
    };

    const statusStyles = useMemo(() => ({
        'Active': 'bg-green-500/20 text-green-400 border-green-500/30',
        'Inactive': 'bg-red-500/20 text-red-400 border-red-500/30',
        'On Leave': 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
        'ንቁ': 'bg-green-500/20 text-green-400 border-green-500/30',
        'ንቁ ያልሆነ': 'bg-red-500/20 text-red-400 border-red-500/30',
        'በፈቃድ ላይ': 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
    }), []);

    const specialtyOptions = [
        'ዮጋ',
        'ሂአይቲ',
        'የኃይል ማሰልጠኛ',
        'ካርዲዮ',
        'ፒላተስ',
        'ክሮስፊት',
        'ዳንስ',
        'ቦክሲንግ',
        'ዋትር ኤሮቢን',
        'ዙምባ'
    ];

    const experienceOptions = [
        'የለም',
        '1 አመት',
        '2 አመታት',
        '3 አመታት',
        '4 አመታት',
        '5+ አመታት',
        '10+ አመታት'
    ];

    const shiftOptions = [
        'ጠዋት (6፡00 - 12፡00)',
        'ከሰዓት (12፡00 - 6፡00)',
        'ማታ (6፡00 - 10፡00)',
        'ሙሉ ቀን'
    ];

    // Stats calculation
    const stats = useMemo(() => ({
        total: trainers.length,
        active: trainers.filter(t => t.status === 'ንቁ' || t.status === 'Active').length,
        inactive: trainers.filter(t => t.status === 'ንቁ ያልሆነ' || t.status === 'Inactive').length,
        onLeave: trainers.filter(t => t.status === 'በፈቃድ ላይ' || t.status === 'On Leave').length
    }), [trainers]);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-900">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-teal-500 mx-auto mb-4"></div>
                    <div className="text-gray-300">ሰልጣኞች በመጫን ላይ...</div>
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
                            <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">የሰልጣኞች አስተዳደር</h1>
                            <p className="text-gray-400">ጠቅላላ ሰልጣኞች: {trainers.length}</p>
                        </div>
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => router.push('/overview')}
                                className="px-4 py-2 text-sm bg-gray-800 hover:bg-gray-700 rounded-lg transition"
                            >
                                ← ወደ ዳሽቦርድ
                            </button>
                            <button
                                onClick={() => setShowFormModal(true)}
                                className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg flex items-center gap-2 transition"
                            >
                                <Plus size={18} />
                                <span className="hidden sm:inline">አዲስ ሰልጣኝ</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                    <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-xl p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-400">ጠቅላላ</p>
                                <p className="text-2xl font-bold text-white">{stats.total}</p>
                            </div>
                            <Users className="h-8 w-8 text-teal-500/30" />
                        </div>
                    </div>
                    <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-xl p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-400">ንቁ</p>
                                <p className="text-2xl font-bold text-white">{stats.active}</p>
                            </div>
                            <div className="h-8 w-8 rounded-full bg-green-500/20 flex items-center justify-center">
                                <div className="h-4 w-4 rounded-full bg-green-500"></div>
                            </div>
                        </div>
                    </div>
                    <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-xl p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-400">ንቁ ያልሆነ</p>
                                <p className="text-2xl font-bold text-white">{stats.inactive}</p>
                            </div>
                            <div className="h-8 w-8 rounded-full bg-red-500/20 flex items-center justify-center">
                                <div className="h-4 w-4 rounded-full bg-red-500"></div>
                            </div>
                        </div>
                    </div>
                    <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-xl p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-400">በፈቃድ ላይ</p>
                                <p className="text-2xl font-bold text-white">{stats.onLeave}</p>
                            </div>
                            <div className="h-8 w-8 rounded-full bg-yellow-500/20 flex items-center justify-center">
                                <div className="h-4 w-4 rounded-full bg-yellow-500"></div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Search and Filter Bar */}
                <div className="mb-6">
                    <div className="flex flex-col md:flex-row gap-3">
                        <div className="flex-1 relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 h-5 w-5" />
                            <input
                                type="text"
                                placeholder="ሰልጣኞችን ይፈልጉ..."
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
                                            <p className="text-sm text-gray-400 mb-2">ሁኔታ በመሠረት</p>
                                            <select
                                                value={statusFilter}
                                                onChange={(e) => setStatusFilter(e.target.value)}
                                                className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg text-sm"
                                            >
                                                <option value="all">ሁሉም</option>
                                                <option value="ንቁ">ንቁ</option>
                                                <option value="ንቁ ያልሆነ">ንቁ ያልሆነ</option>
                                                <option value="በፈቃድ ላይ">በፈቃድ ላይ</option>
                                            </select>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Trainer List */}
                <div className="bg-gray-800/30 backdrop-blur-sm border border-gray-700 rounded-xl overflow-hidden">
                    {filteredTrainers.length === 0 ? (
                        <div className="p-8 text-center">
                            <Users className="h-12 w-12 text-gray-600 mx-auto mb-4" />
                            <p className="text-gray-400 mb-2">ምንም ሰልጣኝ አልተገኘም</p>
                            <p className="text-gray-500 text-sm mb-4">የፍለጋዎን ቃል ይቀይሩ ወይም አዲስ ሰልጣኝ ይጨምሩ</p>
                        </div>
                    ) : (
                        <div className="divide-y divide-gray-700/50">
                            {filteredTrainers.map((trainer) => (
                                <div key={trainer.id} className="p-4 hover:bg-gray-800/50 transition group">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-4 flex-1 min-w-0">
                                            <div className="relative">
                                                {trainer.image ? (
                                                    <img
                                                        src={trainer.image}
                                                        alt={trainer.fullname}
                                                        className="h-12 w-12 rounded-full object-cover border-2 border-gray-700"
                                                    />
                                                ) : (
                                                    <div className="h-12 w-12 rounded-full bg-gray-700 border-2 border-gray-600 flex items-center justify-center">
                                                        <UserCircle2 className="h-6 w-6 text-gray-400" />
                                                    </div>
                                                )}
                                                <div className={`absolute -bottom-1 -right-1 h-4 w-4 rounded-full border-2 border-gray-800 ${trainer.status === 'ንቁ' ? 'bg-green-500' :
                                                        trainer.status === 'ንቁ ያልሆነ' ? 'bg-red-500' : 'bg-yellow-500'
                                                    }`}></div>
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-3 mb-1">
                                                    <h3 className="font-semibold text-white truncate">{trainer.fullname}</h3>
                                                    <span className={`px-2 py-0.5 text-xs rounded-full border ${statusStyles[trainer.status]}`}>
                                                        {trainer.status}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-4 text-sm text-gray-400">
                                                    <span className="flex items-center gap-1">
                                                        <div className="h-1.5 w-1.5 rounded-full bg-teal-500"></div>
                                                        {trainer.specialty}
                                                    </span>
                                                    <span className="flex items-center gap-1">
                                                        <Clock className="h-3.5 w-3.5" />
                                                        {trainer.shift || 'ሰዓት የለም'}
                                                    </span>
                                                    <span className="flex items-center gap-1">
                                                        <Calendar className="h-3.5 w-3.5" />
                                                        {trainer.experience}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="relative">
                                            <button
                                                onClick={() => setActiveTrainerMenu(activeTrainerMenu === trainer.id ? null : trainer.id)}
                                                className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition"
                                            >
                                                <MoreVertical size={20} />
                                            </button>
                                            {activeTrainerMenu === trainer.id && (
                                                <div className="absolute right-0 top-full mt-1 w-36 bg-gray-800 border border-gray-700 rounded-lg shadow-lg z-10">
                                                    <button
                                                        onClick={() => handleEdit(trainer)}
                                                        className="w-full px-4 py-2 text-sm text-left hover:bg-gray-700 flex items-center gap-2 transition"
                                                    >
                                                        <Edit size={16} />
                                                        አርትዕ
                                                    </button>
                                                    <button
                                                        onClick={() => openDeleteModal(trainer.id)}
                                                        className="w-full px-4 py-2 text-sm text-left text-red-400 hover:bg-gray-700 flex items-center gap-2 transition"
                                                    >
                                                        <Trash2 size={16} />
                                                        ሰርዝ
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    <div className="mt-3 pt-3 border-t border-gray-700/50 hidden group-hover:block">
                                        <div className="flex items-center justify-between text-sm">
                                            <a href={`tel:${trainer.phone}`} className="text-teal-400 hover:text-teal-300 transition">
                                                📞 {trainer.phone}
                                            </a>
                                            <span className="text-gray-500 text-xs">
                                                የተመዘገበው: {trainer.created_at?.toDate?.().toLocaleDateString('am-ET') || 'የለም'}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Results Info */}
                <div className="mt-4 text-sm text-gray-500">
                    {filteredTrainers.length} ሰልጣኞች ተገኝተዋል
                </div>
            </div>

            {/* Trainer Form Modal */}
            {showFormModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-gray-800 border border-gray-700 rounded-xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
                        <div className="sticky top-0 bg-gray-800 border-b border-gray-700 p-6">
                            <div className="flex items-center justify-between">
                                <h3 className="text-xl font-bold text-white">
                                    {editingTrainerId ? 'የሰልጣኝ መረጃ አርትዕ' : 'አዲስ ሰልጣኝ ጨምር'}
                                </h3>
                                <button onClick={resetForm} className="text-gray-400 hover:text-gray-200 transition">
                                    <X size={20} />
                                </button>
                            </div>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            {/* Image Upload */}
                            <div className="space-y-3">
                                <label className="block text-sm font-semibold text-gray-300">ፕሮፋይል ምስል</label>
                                <div className="flex items-center justify-center w-full">
                                    <label className={`flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer 
                                        ${imagePreview ? 'border-gray-600' : 'border-gray-700 hover:border-teal-500'} 
                                        transition duration-150 bg-gray-900/50`}>
                                        {imagePreview ? (
                                            <div className="relative w-full h-full">
                                                <img
                                                    src={imagePreview}
                                                    alt="Preview"
                                                    className="w-full h-full object-cover rounded-lg"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={removeImage}
                                                    className="absolute top-2 right-2 bg-red-600 text-white p-1.5 rounded-full hover:bg-red-700 transition"
                                                >
                                                    <X size={14} />
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                                <Camera className="w-10 h-10 mb-3 text-gray-500" />
                                                <p className="mb-2 text-sm text-gray-400">
                                                    ምስል ይጎትቱ ወይም ይምረጡ
                                                </p>
                                                <p className="text-xs text-gray-500">ከ 2MB በታች</p>
                                            </div>
                                        )}
                                        <input
                                            type="file"
                                            className="hidden"
                                            accept="image/*"
                                            onChange={handleImageUpload}
                                        />
                                    </label>
                                </div>
                                {uploadingImage && (
                                    <div className="flex items-center justify-center text-teal-400">
                                        <Loader2 className="animate-spin mr-2" size={16} />
                                        በመጫን ላይ...
                                    </div>
                                )}
                            </div>

                            {/* Form Fields Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-semibold text-gray-300 mb-1">ሙሉ ስም *</label>
                                    <input
                                        type="text"
                                        name="fullname"
                                        value={formData.fullname}
                                        onChange={handleInputChange}
                                        className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition text-white"
                                        placeholder="ሰልጣኝ ስም"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-300 mb-1">ልዩ ብቃት *</label>
                                    <select
                                        name="specialty"
                                        value={formData.specialty}
                                        onChange={handleInputChange}
                                        className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition text-white"
                                        required
                                    >
                                        <option value="" className="bg-gray-800">ይምረጡ...</option>
                                        {specialtyOptions.map((specialty) => (
                                            <option key={specialty} value={specialty} className="bg-gray-800">{specialty}</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-300 mb-1">ልምድ</label>
                                    <select
                                        name="experience"
                                        value={formData.experience}
                                        onChange={handleInputChange}
                                        className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition text-white"
                                    >
                                        <option value="" className="bg-gray-800">ይምረጡ...</option>
                                        {experienceOptions.map((exp) => (
                                            <option key={exp} value={exp} className="bg-gray-800">{exp}</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-300 mb-1">ስልክ *</label>
                                    <input
                                        type="tel"
                                        name="phone"
                                        value={formData.phone}
                                        onChange={handleInputChange}
                                        className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition text-white"
                                        placeholder="0912345678"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-300 mb-1">ሰዓት</label>
                                    <select
                                        name="shift"
                                        value={formData.shift}
                                        onChange={handleInputChange}
                                        className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition text-white"
                                    >
                                        <option value="" className="bg-gray-800">ይምረጡ...</option>
                                        {shiftOptions.map((shift) => (
                                            <option key={shift} value={shift} className="bg-gray-800">{shift}</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-300 mb-1">ሁኔታ</label>
                                    <select
                                        name="status"
                                        value={formData.status}
                                        onChange={handleInputChange}
                                        className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition text-white"
                                    >
                                        <option value="ንቁ">ንቁ</option>
                                        <option value="ንቁ ያልሆነ">ንቁ ያልሆነ</option>
                                        <option value="በፈቃድ ላይ">በፈቃድ ላይ</option>
                                    </select>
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
                                    {editingTrainerId ? 'አልቅው' : 'ይመዝገብ'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Deletion Confirmation Modal */}
            <Modal
                isOpen={isDeleteModalOpen}
                title="ማስወገድን ያረጋግጡ"
                onCancel={() => setIsDeleteModalOpen(false)}
                onConfirm={handleDelete}
                confirmText="አዎ ፣ ሰርዝ"
            >
                <p className="text-gray-300">ይህን የሰልጣኝ መረጃ ለማስወገድ ፍጹም እርግጠኛ ነዎት? ይህ ድርጊት አይመለስም።</p>
            </Modal>

            {/* Close dropdowns when clicking outside */}
            <div
                className={`fixed inset-0 z-40 ${(showFilters || activeTrainerMenu) ? 'block' : 'hidden'}`}
                onClick={() => {
                    setShowFilters(false);
                    setActiveTrainerMenu(null);
                }}
            />
        </div>
    );
}

export default TrainerManagement;