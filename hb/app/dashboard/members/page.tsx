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
    updateDoc,
    where,
    serverTimestamp,
    Timestamp
} from 'firebase/firestore';
import {
    Activity,
    AlertCircle,
    Calendar,
    Download,
    Edit,
    Eye,
    Filter,
    Menu,
    MoreVertical,
    Phone,
    Plus,
    Search,
    Trash2,
    Upload,
    User,
    Users,
    X,
    Clock,
    RefreshCw
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useCallback } from 'react';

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

// Ethiopian Calendar Utilities
const ethiopianMonths = [
    "መስከረም", "ጥቅምት", "ኅዳር", "ታህሳስ", "ጥር", "የካቲት",
    "መጋቢት", "ሚያዝያ", "ግንቦት", "ሰኔ", "ሐምሌ", "ነሐሴ", "ጳጉሜ"
];

const ethiopianDays = [
    "እሁድ", "ሰኞ", "ማክሰኞ", "ረቡዕ", "ሐሙስ", "አርብ", "ቅዳሜ"
];

const gregorianToEthiopian = (date: Date) => {
    const gregorianYear = date.getFullYear();
    const gregorianMonth = date.getMonth() + 1; // 1-12
    const gregorianDay = date.getDate();

    // Ethiopian calendar starts on September 11/12 in Gregorian calendar
    // This is a simplified conversion
    const ethiopianYear = gregorianYear - 8;
    let ethiopianMonth, ethiopianDay;

    if (gregorianMonth >= 9) {
        ethiopianMonth = gregorianMonth - 8;
    } else {
        ethiopianMonth = gregorianMonth + 4;
    }

    ethiopianDay = gregorianDay;

    // Adjust for months with 30 days
    if (ethiopianDay > 30 && ethiopianMonth !== 13) {
        ethiopianDay = 1;
        ethiopianMonth++;
    }

    return {
        year: ethiopianYear,
        month: ethiopianMonth,
        day: ethiopianDay,
        monthName: ethiopianMonths[ethiopianMonth - 1] || ethiopianMonths[12],
        dayName: ethiopianDays[date.getDay()]
    };
};

const formatEthiopianDate = (date: Date) => {
    const ethDate = gregorianToEthiopian(date);
    return `${ethDate.day} ${ethDate.monthName} ${ethDate.year}`;
};

const addEthiopianMonths = (date: Date, months: number): Date => {
    // Add months to Gregorian date for simplicity
    const newDate = new Date(date);
    newDate.setMonth(newDate.getMonth() + months);
    return newDate;
};

const isPastDueByMonths = (date: Date, months: number): boolean => {
    const now = new Date();
    const dueDate = new Date(date);
    dueDate.setMonth(dueDate.getMonth() + months);
    return now > dueDate;
};

// --- Helpers ---
const formatDate = (dateVal: any) => {
    if (!dateVal) return 'N/A';

    try {
        let date: Date;

        if (dateVal?.toDate) {
            date = dateVal.toDate();
        } else if (dateVal.seconds) {
            date = new Date(dateVal.seconds * 1000);
        } else if (typeof dateVal === 'string' || typeof dateVal === 'number') {
            date = new Date(dateVal);
        } else {
            return 'የለም';
        }

        return formatEthiopianDate(date);
    } catch (e) {
        console.error('Date formatting error:', e);
        return 'የለም';
    }
};

const formatGregorianDate = (dateVal: any): string => {
    if (!dateVal) return 'N/A';

    try {
        let date: Date;

        if (dateVal?.toDate) {
            date = dateVal.toDate();
        } else if (dateVal.seconds) {
            date = new Date(dateVal.seconds * 1000);
        } else if (typeof dateVal === 'string' || typeof dateVal === 'number') {
            date = new Date(dateVal);
        } else {
            return 'N/A';
        }

        return date.toISOString().split('T')[0];
    } catch (e) {
        console.error('Gregorian date formatting error:', e);
        return 'N/A';
    }
};

const getStatusColor = (status: string) => {
    const s = status?.toLowerCase() || '';
    if (s === 'active' || s === 'paid' || s === 'ንቁ' || s === 'የተከፈለ') return 'bg-green-500/20 text-green-400 border-green-500/30';
    if (s === 'expired' || s === 'inactive' || s === 'ዝግጅቱ ያለቀ' || s === 'ንቁ ያልሆነ') return 'bg-red-500/20 text-red-400 border-red-500/30';
    if (s === 'pending') return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
    return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
};

const getPlanColor = (plan: string) => {
    const p = plan?.toLowerCase() || '';
    if (p.includes('ቪአይፒ') || p.includes('vip')) return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
    if (p.includes('ፕሬሚየም') || p.includes('premium')) return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
    return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
};

const encodeImageToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
            const result = reader.result as string;
            const base64 = result.split(',')[1];
            resolve(base64);
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
};

const decodeImageFromBase64 = (base64: string, mimeType: string = 'image/jpeg'): string => {
    return `data:${mimeType};base64,${base64}`;
};

const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>): Promise<string | null> => {
    const file = e.target.files?.[0];
    if (!file) return null;

    if (!file.type.startsWith('image/')) {
        alert('እባክዎ የምስል ፋይል ይምረጡ');
        return null;
    }

    if (file.size > 5 * 1024 * 1024) {
        alert('የምስል መጠን 5 ሜጋባይት ከሚነሱ ያነሰ መሆን አለበት');
        return null;
    }

    try {
        const base64 = await encodeImageToBase64(file);
        return base64;
    } catch (error) {
        console.error('Error encoding image:', error);
        alert('ምስሉን ለማቀናበር አልተቻለም');
        return null;
    }
};

// Check if member is unpaid for 2+ months and update status
const checkAndUpdateMemberStatus = async (member: any): Promise<boolean> => {
    if (!member.lastPaymentDate) return false;

    try {
        const lastPaymentDate = member.lastPaymentDate?.toDate?.() || new Date(member.lastPaymentDate);
        const now = new Date();

        // Calculate months difference
        const monthsDiff = (now.getFullYear() - lastPaymentDate.getFullYear()) * 12 +
            (now.getMonth() - lastPaymentDate.getMonth());

        // If unpaid for 2+ months and currently active, mark as inactive
        if (monthsDiff >= 2 && member.status === 'ንቁ' && member.payment === 'ያልተከፈለ') {
            const memberRef = doc(db, 'member', member.id);
            await updateDoc(memberRef, {
                status: 'ንቁ ያልሆነ',
                updated_at: serverTimestamp()
            });
            return true;
        }

        // If paid and inactive, reactivate
        if (member.payment === 'የተከፈለ' && member.status === 'ንቁ ያልሆነ') {
            const memberRef = doc(db, 'member', member.id);
            await updateDoc(memberRef, {
                status: 'ንቁ',
                updated_at: serverTimestamp()
            });
            return true;
        }

        return false;
    } catch (error) {
        console.error('Error updating member status:', error);
        return false;
    }
};

// Mobile dropdown menu component
const MobileDropdown = ({ member, onEdit, onDelete }: { member: any, onEdit: () => void, onDelete: () => void }) => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="p-2 text-gray-400 hover:text-gray-200 hover:bg-gray-700 rounded-lg transition"
            >
                <MoreVertical size={16} />
            </button>
            {isOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-gray-800 rounded-lg shadow-lg border border-gray-700 z-10">
                    <button
                        onClick={() => {
                            onEdit();
                            setIsOpen(false);
                        }}
                        className="w-full px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 flex items-center gap-2 transition"
                    >
                        <Edit size={14} />
                        አርትዕ
                    </button>
                    <button
                        onClick={() => {
                            onDelete();
                            setIsOpen(false);
                        }}
                        className="w-full px-4 py-2 text-sm text-red-400 hover:bg-red-500/10 flex items-center gap-2 transition"
                    >
                        <Trash2 size={14} />
                        ሰርዝ
                    </button>
                    <button
                        onClick={() => setIsOpen(false)}
                        className="w-full px-4 py-2 text-sm text-gray-500 hover:bg-gray-700 transition"
                    >
                        ይቅር
                    </button>
                </div>
            )}
        </div>
    );
};

export default function App() {
    const router = useRouter();
    const [members, setMembers] = useState<any>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<any>(null);
    const [user, setUser] = useState<any>(null);
    const [searchTerm, setSearchTerm] = useState<any>('');
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [selectedMember, setSelectedMember] = useState<any>(null);
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [showUnpaidOnly, setShowUnpaidOnly] = useState(false);
    const [showMobileMenu, setShowMobileMenu] = useState(false);
    const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
    const [selectedStatus, setSelectedStatus] = useState<string>('all');
    const [selectedPlan, setSelectedPlan] = useState<string>('all');
    const [isCheckingStatus, setIsCheckingStatus] = useState(false);

    const [formData, setFormData] = useState({
        fullname: '',
        phone: '',
        plan: 'መሰረታዊ',
        status: 'ንቁ',
        payment: 'የተከፈለ',
        expire: new Date().toISOString().split('T')[0],
        image: '',
        lastPaymentDate: new Date().toISOString().split('T')[0],
        nextPaymentDate: addEthiopianMonths(new Date(), 1).toISOString().split('T')[0]
    });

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

    // 2. Fetch Data (Only after Auth)
    useEffect(() => {
        if (!user) return;

        setLoading(true);
        const q = query(collection(db, 'member'));

        const unsubscribeSnapshot = onSnapshot(q,
            async (snapshot) => {
                const memberList = snapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                }));

                // Check and update member statuses
                setIsCheckingStatus(true);
                try {
                    const updatePromises = memberList.map(async (member) => {
                        return await checkAndUpdateMemberStatus(member);
                    });
                    await Promise.all(updatePromises);
                } catch (error) {
                    console.error('Error checking member statuses:', error);
                } finally {
                    setIsCheckingStatus(false);
                }

                setMembers(memberList);
                setLoading(false);
            },
            (err) => {
                console.error("Firestore Error:", err);
                setError(`አባሎችን ለማምጣት ስህተት፡ ${err.message}። ለዝርዝሮች ኮንሶል ያረጋግጡ።`);
                setLoading(false);
            }
        );

        return () => unsubscribeSnapshot();
    }, [user]);

    // Auto-check member statuses daily
    useEffect(() => {
        const checkMembersDaily = () => {
            members.forEach(async (member: any) => {
                await checkAndUpdateMemberStatus(member);
            });
        };

        // Run once on mount
        checkMembersDaily();

        // Set interval to check daily (24 hours)
        const intervalId = setInterval(checkMembersDaily, 24 * 60 * 60 * 1000);

        return () => clearInterval(intervalId);
    }, [members]);

    // Close mobile menu when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target as HTMLElement;
            if (showMobileMenu && !target.closest('.mobile-menu') && !target.closest('.mobile-menu-button')) {
                setShowMobileMenu(false);
            }
        };

        document.addEventListener('click', handleClickOutside);
        return () => document.removeEventListener('click', handleClickOutside);
    }, [showMobileMenu]);

    // Handle form input changes
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;

        if (name === 'payment') {
            // When payment changes, update status accordingly
            setFormData(prev => ({
                ...prev,
                [name]: value,
                status: value === 'የተከፈለ' ? 'ንቁ' : prev.status
            }));
        } else if (name === 'lastPaymentDate' && value) {
            // When last payment date changes, update next payment date
            const lastPaymentDate = new Date(value);
            const nextPaymentDate = addEthiopianMonths(lastPaymentDate, 1);
            setFormData(prev => ({
                ...prev,
                [name]: value,
                nextPaymentDate: nextPaymentDate.toISOString().split('T')[0]
            }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };

    // Handle image upload
    const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setImageFile(file);
            const base64 = await handleImageUpload(e);
            if (base64) {
                setFormData(prev => ({ ...prev, image: base64 }));
            }
        }
    };

    // Calculate next payment date based on plan
    const calculateNextPaymentDate = (startDate: Date, plan: string): Date => {
        const monthsToAdd = plan === 'ቪአይፒ' ? 3 : plan === 'ፕሬሚየም' ? 6 : 1;
        return addEthiopianMonths(startDate, monthsToAdd);
    };

    // Handle form submission
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        const existingMember = members.find((member: any) =>
            member.phone === formData.phone
        );

        if (existingMember) {
            alert(`በ${formData.phone} ስልክ ቁጥር የተመዘገበ አባል አለ። እባክዎ የተለየ ስልክ ቁጥር ይጠቀሙ።`);
            return;
        }

        try {
            const lastPaymentDate = new Date(formData.lastPaymentDate);
            const nextPaymentDate = calculateNextPaymentDate(lastPaymentDate, formData.plan);

            await addDoc(collection(db, 'member'), {
                ...formData,
                lastPaymentDate: Timestamp.fromDate(lastPaymentDate),
                nextPaymentDate: Timestamp.fromDate(nextPaymentDate),
                created_at: serverTimestamp(),
                updated_at: serverTimestamp()
            });
            setShowCreateModal(false);
            resetForm();
        } catch (err) {
            console.error('Error creating member:', err);
            setError('አባል ለመፍጠር አልተቻለም');
        }
    };

    // Handle edit member
    const handleEdit = (member: any) => {
        setSelectedMember(member);

        // Format dates for the form
        const lastPaymentDate = formatGregorianDate(member.lastPaymentDate || member.created_at);
        const nextPaymentDate = formatGregorianDate(member.nextPaymentDate);

        setFormData({
            fullname: member.fullname || '',
            phone: member.phone || '',
            plan: member.plan || 'መሰረታዊ',
            status: member.status || 'ንቁ',
            payment: member.payment || 'የተከፈለ',
            expire: member.expire ? new Date(member.expire).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
            image: member.image || '',
            lastPaymentDate: lastPaymentDate,
            nextPaymentDate: nextPaymentDate
        });
        setShowEditModal(true);
    };

    // Handle update member
    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedMember) return;

        const existingMember = members.find((member: any) =>
            member.phone === formData.phone && member.id !== selectedMember.id
        );

        if (existingMember) {
            alert(`በ${formData.phone} ስልክ ቁጥር የተመዘገበ አባል አለ። እባክዎ የተለየ ስልክ ቁጥር ይጠቀሙ።`);
            return;
        }

        try {
            const lastPaymentDate = new Date(formData.lastPaymentDate);
            const nextPaymentDate = calculateNextPaymentDate(lastPaymentDate, formData.plan);

            const memberRef = doc(db, 'member', selectedMember.id);
            await updateDoc(memberRef, {
                ...formData,
                lastPaymentDate: Timestamp.fromDate(lastPaymentDate),
                nextPaymentDate: Timestamp.fromDate(nextPaymentDate),
                updated_at: serverTimestamp()
            });
            setShowEditModal(false);
            resetForm();
        } catch (err) {
            console.error('Error updating member:', err);
            setError('አባልን ለማዘመን አልተቻለም');
        }
    };

    // Handle delete member
    const handleDelete = async (memberId: string) => {
        if (window.confirm('ይህን አባል ለማስወገድ እርግጠኛ ነዎት?')) {
            try {
                await deleteDoc(doc(db, 'member', memberId));
            } catch (err) {
                console.error('Error deleting member:', err);
                setError('አባልን ለማስወገድ አልተቻለም');
            }
        }
    };

    // Manually check and update all member statuses
    const checkAllMemberStatuses = async () => {
        setIsCheckingStatus(true);
        try {
            const updatePromises = members.map(async (member: any) => {
                return await checkAndUpdateMemberStatus(member);
            });
            const results = await Promise.all(updatePromises);
            const updatedCount = results.filter(result => result).length;

            if (updatedCount > 0) {
                alert(`${updatedCount} አባሎች ሁኔታ ተዘምኗል`);
            } else {
                alert('ምንም አባል ሁኔታ መለወጥ የለበትም');
            }
        } catch (error) {
            console.error('Error checking all member statuses:', error);
            alert('አባሎችን ሁኔታ ለመፈተሽ አልተቻለም');
        } finally {
            setIsCheckingStatus(false);
        }
    };

    // Reset form
    const resetForm = () => {
        const now = new Date();
        const nextMonth = addEthiopianMonths(now, 1);

        setFormData({
            fullname: '',
            phone: '',
            plan: 'መሰረታዊ',
            status: 'ንቁ',
            payment: 'የተከፈለ',
            expire: now.toISOString().split('T')[0],
            image: '',
            lastPaymentDate: now.toISOString().split('T')[0],
            nextPaymentDate: nextMonth.toISOString().split('T')[0]
        });
        setImageFile(null);
        setShowCreateModal(false);
        setShowEditModal(false);
        setSelectedMember(null);
    };

    // Filter members
    const filteredMembers = members.filter((m: any) => {
        const matchesSearch = m.fullname?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            m.phone?.includes(searchTerm) ||
            m.id?.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesUnpaidFilter = !showUnpaidOnly ||
            (m.payment?.toLowerCase() === 'unpaid' || m.payment === 'ያልተከፈለ' || m.payment === 'Unpaid');

        const matchesStatus = selectedStatus === 'all' || m.status === selectedStatus;
        const matchesPlan = selectedPlan === 'all' || m.plan === selectedPlan;

        return matchesSearch && matchesUnpaidFilter && matchesStatus && matchesPlan;
    });

    // Calculate unpaid members
    const unpaidMembers = members.filter((m: any) =>
        m.payment?.toLowerCase() === 'unpaid' || m.payment === 'ያልተከፈለ' || m.payment === 'Unpaid'
    );

    // Calculate active members
    const activeMembers = members.filter((m: any) => m.status === 'ንቁ');

    // Calculate expired members
    const expiredMembers = members.filter((m: any) => {
        if (!m.expire) return false;
        try {
            const expireDate = m.expire?.toDate?.() || new Date(m.expire);
            const today = new Date();
            return expireDate < today;
        } catch {
            return false;
        }
    });

    // Calculate members overdue by 2+ months
    const overdueMembers = members.filter((m: any) => {
        if (!m.lastPaymentDate || m.payment === 'የተከፈለ') return false;

        try {
            const lastPaymentDate = m.lastPaymentDate?.toDate?.() || new Date(m.lastPaymentDate);
            return isPastDueByMonths(lastPaymentDate, 2);
        } catch {
            return false;
        }
    });

    // Close modals on escape key
    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                if (showCreateModal) setShowCreateModal(false);
                if (showEditModal) setShowEditModal(false);
                if (showMobileMenu) setShowMobileMenu(false);
            }
        };
        window.addEventListener('keydown', handleEscape);
        return () => window.removeEventListener('keydown', handleEscape);
    }, [showCreateModal, showEditModal, showMobileMenu]);

    return (
        <div className="min-h-screen bg-gray-900 text-gray-100 font-sans">
            {/* Mobile Menu Overlay */}
            {showMobileMenu && (
                <div
                    className="fixed inset-0 bg-black bg-opacity-70 z-40 lg:hidden"
                    onClick={() => setShowMobileMenu(false)}
                />
            )}

            {/* Header */}
            <header className="bg-gray-800 shadow-sm sticky top-0 z-30 border-b border-gray-700">
                <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 h-16 flex items-center justify-between">
                    {/* Left side - Logo and Mobile menu */}
                    <div className="flex items-center space-x-2 sm:space-x-3">
                        <button
                            onClick={() => setShowMobileMenu(true)}
                            className="lg:hidden p-2 rounded-lg hover:bg-gray-700 mobile-menu-button"
                            aria-label="Open menu"
                        >
                            <Menu size={20} className="text-gray-300" />
                        </button>
                        <div className="flex items-center space-x-2">
                            <div className="bg-teal-600 p-1.5 sm:p-2 rounded-lg">
                                <Users className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                            </div>
                            <h1 className="text-lg sm:text-xl font-bold text-white truncate max-w-[150px] sm:max-w-none">
                                የአባላት አስተዳደር
                            </h1>
                        </div>
                    </div>

                    {/* Right side - Create button and user info */}
                    <div className="flex items-center gap-2 sm:gap-4">
                        <button
                            onClick={checkAllMemberStatuses}
                            disabled={isCheckingStatus}
                            className="hidden sm:flex items-center gap-2 px-3 py-1.5 text-sm bg-gray-700 hover:bg-gray-600 rounded-lg text-gray-300 disabled:opacity-50"
                            title="አባሎችን ሁኔታ ያረጋግጡ"
                        >
                            <RefreshCw size={14} className={isCheckingStatus ? 'animate-spin' : ''} />
                            {isCheckingStatus ? 'በመፈተሽ ላይ...' : 'ሁኔታ ፈትሽ'}
                        </button>
                        <div className="hidden sm:block text-xs sm:text-sm text-gray-400">
                            {user ? 'ተገናኝቷል' : 'በመገናኘት ላይ...'}
                        </div>
                        <button
                            onClick={() => setShowCreateModal(true)}
                            className="bg-teal-600 hover:bg-teal-700 text-white px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg flex items-center gap-1 sm:gap-2 transition-colors text-sm sm:text-base whitespace-nowrap"
                        >
                            <Plus size={16} />
                            <span className="hidden sm:inline">አዲስ አባል</span>
                            <span className="sm:hidden">ጨምር</span>
                        </button>
                    </div>
                </div>

                {/* Mobile Menu */}
                <div className={`fixed left-0 top-16 w-64 h-[calc(100vh-4rem)] bg-gray-800 shadow-lg z-40 transform transition-transform duration-300 ease-in-out lg:hidden mobile-menu border-r border-gray-700 ${showMobileMenu ? 'translate-x-0' : '-translate-x-full'}`}>
                    <div className="p-4 border-b border-gray-700">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="font-semibold text-white">ፈልግ እና አስተካክል</h2>
                            <button onClick={() => setShowMobileMenu(false)} className="p-1 text-gray-400 hover:text-white">
                                <X size={18} />
                            </button>
                        </div>
                        <div className="space-y-4">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500" />
                                <input
                                    type="text"
                                    placeholder="አባላትን ይፈልጉ..."
                                    className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-gray-700 bg-gray-900 text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1">ሁኔታ ይምረጡ</label>
                                <select
                                    className="w-full px-3 py-2 text-sm rounded-lg border border-gray-700 bg-gray-900 text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                                    value={selectedStatus}
                                    onChange={(e) => setSelectedStatus(e.target.value)}
                                >
                                    <option value="all">ሁሉም ሁኔታዎች</option>
                                    <option value="ንቁ">ንቁ</option>
                                    <option value="ንቁ ያልሆነ">ንቁ ያልሆነ</option>
                                    <option value="ዝግጅቱ ያለቀ">ዝግጅቱ ያለቀ</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1">ፕላን ይምረጡ</label>
                                <select
                                    className="w-full px-3 py-2 text-sm rounded-lg border border-gray-700 bg-gray-900 text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                                    value={selectedPlan}
                                    onChange={(e) => setSelectedPlan(e.target.value)}
                                >
                                    <option value="all">ሁሉም ፕላኖች</option>
                                    <option value="መሰረታዊ">መሰረታዊ</option>
                                    <option value="ፕሬሚየም">ፕሬሚየም</option>
                                    <option value="ቪአይፒ">ቪአይፒ</option>
                                </select>
                            </div>
                            <div className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    id="unpaid-only"
                                    checked={showUnpaidOnly}
                                    onChange={(e) => setShowUnpaidOnly(e.target.checked)}
                                    className="rounded text-teal-600 focus:ring-teal-500 bg-gray-900 border-gray-700"
                                />
                                <label htmlFor="unpaid-only" className="text-sm text-gray-300">
                                    ያልተከፈሉትን ብቻ አሳይ
                                </label>
                            </div>
                        </div>
                    </div>
                    <div className="p-4">
                        <div className="mb-4">
                            <h3 className="font-semibold text-white mb-2">እይታ ዓይነት</h3>
                            <div className="flex gap-2">
                                <button
                                    onClick={() => setViewMode('grid')}
                                    className={`flex-1 py-2 rounded-lg flex items-center justify-center gap-2 ${viewMode === 'grid' ? 'bg-teal-600/20 text-teal-400 border border-teal-500/30' : 'bg-gray-900 text-gray-400 border border-gray-700'}`}
                                >
                                    <div className="grid grid-cols-2 gap-0.5">
                                        <div className="w-1.5 h-1.5 bg-current rounded-sm"></div>
                                        <div className="w-1.5 h-1.5 bg-current rounded-sm"></div>
                                        <div className="w-1.5 h-1.5 bg-current rounded-sm"></div>
                                        <div className="w-1.5 h-1.5 bg-current rounded-sm"></div>
                                    </div>
                                    <span className="text-xs">ፍርግርግ</span>
                                </button>
                                <button
                                    onClick={() => setViewMode('table')}
                                    className={`flex-1 py-2 rounded-lg flex items-center justify-center gap-2 ${viewMode === 'table' ? 'bg-teal-600/20 text-teal-400 border border-teal-500/30' : 'bg-gray-900 text-gray-400 border border-gray-700'}`}
                                >
                                    <div className="flex flex-col gap-0.5">
                                        <div className="w-4 h-0.5 bg-current"></div>
                                        <div className="w-4 h-0.5 bg-current"></div>
                                        <div className="w-4 h-0.5 bg-current"></div>
                                    </div>
                                    <span className="text-xs">ዝርዝር</span>
                                </button>
                            </div>
                        </div>
                        <button
                            onClick={checkAllMemberStatuses}
                            disabled={isCheckingStatus}
                            className="w-full mb-4 px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm text-gray-300 disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                            <RefreshCw size={14} className={isCheckingStatus ? 'animate-spin' : ''} />
                            {isCheckingStatus ? 'በመፈተሽ ላይ...' : 'አባሎችን ሁኔታ ፈትሽ'}
                        </button>
                        <div className="text-xs text-gray-500">
                            ጠቅላላ አባላት: {members.length}
                            <br />
                            የተጠበቁ: {overdueMembers.length}
                        </div>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-4 sm:py-6 lg:py-8">
                {/* Stats and Filters */}
                <div className="mb-6 space-y-4">
                    {/* Stats Cards - Responsive */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
                        <div className="bg-gray-800 p-3 sm:p-4 rounded-xl border border-gray-700 flex items-center gap-2 sm:gap-3">
                            <div className="p-1.5 sm:p-2 bg-teal-500/20 rounded-full text-teal-400">
                                <Users className="w-4 h-4 sm:w-5 sm:h-5" />
                            </div>
                            <div className="min-w-0">
                                <p className="text-xs sm:text-sm text-gray-400 font-medium truncate">ጠቅላላ</p>
                                <p className="text-lg sm:text-2xl font-bold text-white truncate">{members.length}</p>
                            </div>
                        </div>
                        <div className="bg-gray-800 p-3 sm:p-4 rounded-xl border border-gray-700 flex items-center gap-2 sm:gap-3">
                            <div className="p-1.5 sm:p-2 bg-green-500/20 rounded-full text-green-400">
                                <Activity className="w-4 h-4 sm:w-5 sm:h-5" />
                            </div>
                            <div className="min-w-0">
                                <p className="text-xs sm:text-sm text-gray-400 font-medium truncate">ንቁ</p>
                                <p className="text-lg sm:text-2xl font-bold text-white truncate">{activeMembers.length}</p>
                            </div>
                        </div>
                        <div className={`bg-gray-800 p-3 sm:p-4 rounded-xl border flex items-center gap-2 sm:gap-3 cursor-pointer hover:shadow-lg hover:shadow-red-500/10 transition-shadow ${showUnpaidOnly ? 'border-red-500/50 bg-red-500/10' : 'border-gray-700'}`}
                            onClick={() => setShowUnpaidOnly(!showUnpaidOnly)}>
                            <div className={`p-1.5 sm:p-2 rounded-full ${showUnpaidOnly ? 'bg-red-600 text-white' : 'bg-red-500/20 text-red-400'}`}>
                                <AlertCircle className="w-4 h-4 sm:w-5 sm:h-5" />
                            </div>
                            <div className="min-w-0">
                                <p className="text-xs sm:text-sm text-gray-400 font-medium truncate">ያልተከፈሉ</p>
                                <p className="text-lg sm:text-2xl font-bold text-white truncate">{unpaidMembers.length}</p>
                            </div>
                        </div>
                        <div className="bg-gray-800 p-3 sm:p-4 rounded-xl border border-gray-700 flex items-center gap-2 sm:gap-3">
                            <div className="p-1.5 sm:p-2 bg-orange-500/20 rounded-full text-orange-400">
                                <Calendar className="w-4 h-4 sm:w-5 sm:h-5" />
                            </div>
                            <div className="min-w-0">
                                <p className="text-xs sm:text-sm text-gray-400 font-medium truncate">ዝግጅቱ ያለቀ</p>
                                <p className="text-lg sm:text-2xl font-bold text-white truncate">{expiredMembers.length}</p>
                            </div>
                        </div>
                        <div className="bg-gray-800 p-3 sm:p-4 rounded-xl border border-gray-700 flex items-center gap-2 sm:gap-3">
                            <div className="p-1.5 sm:p-2 bg-purple-500/20 rounded-full text-purple-400">
                                <Filter className="w-4 h-4 sm:w-5 sm:h-5" />
                            </div>
                            <div className="min-w-0">
                                <p className="text-xs sm:text-sm text-gray-400 font-medium truncate">ከተፈለገ</p>
                                <p className="text-lg sm:text-2xl font-bold text-white truncate">{filteredMembers.length}</p>
                            </div>
                        </div>
                        <div className="bg-gray-800 p-3 sm:p-4 rounded-xl border border-gray-700 flex items-center gap-2 sm:gap-3">
                            <div className="p-1.5 sm:p-2 bg-yellow-500/20 rounded-full text-yellow-400">
                                <Clock className="w-4 h-4 sm:w-5 sm:h-5" />
                            </div>
                            <div className="min-w-0">
                                <p className="text-xs sm:text-sm text-gray-400 font-medium truncate">የተጠበቁ</p>
                                <p className="text-lg sm:text-2xl font-bold text-white truncate">{overdueMembers.length}</p>
                            </div>
                        </div>
                    </div>

                    {/* Desktop Filters */}
                    <div className="hidden lg:flex items-center justify-between gap-4">
                        <div className="flex-1 flex items-center gap-4">
                            <div className="relative flex-1 max-w-md">
                                <Search className="w-5 h-5 text-gray-500 absolute left-3 top-1/2 transform -translate-y-1/2" />
                                <input
                                    type="text"
                                    placeholder="አባላትን ይፈልጉ..."
                                    className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-700 bg-gray-800 text-white focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                            <select
                                className="px-3 py-2 rounded-lg border border-gray-700 bg-gray-800 text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                                value={selectedStatus}
                                onChange={(e) => setSelectedStatus(e.target.value)}
                            >
                                <option value="all">ሁሉም ሁኔታዎች</option>
                                <option value="ንቁ">ንቁ</option>
                                <option value="ንቁ ያልሆነ">ንቁ ያልሆነ</option>
                                <option value="ዝግጅቱ ያለቀ">ዝግጅቱ ያለቀ</option>
                            </select>
                            <select
                                className="px-3 py-2 rounded-lg border border-gray-700 bg-gray-800 text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                                value={selectedPlan}
                                onChange={(e) => setSelectedPlan(e.target.value)}
                            >
                                <option value="all">ሁሉም ፕላኖች</option>
                                <option value="መሰረታዊ">መሰረታዊ</option>
                                <option value="ፕሬሚየም">ፕሬሚየም</option>
                                <option value="ቪአይፒ">ቪአይፒ</option>
                            </select>
                            <div className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    id="desktop-unpaid"
                                    checked={showUnpaidOnly}
                                    onChange={(e) => setShowUnpaidOnly(e.target.checked)}
                                    className="rounded text-teal-600 focus:ring-teal-500 bg-gray-900 border-gray-700"
                                />
                                <label htmlFor="desktop-unpaid" className="text-sm text-gray-300">
                                    ያልተከፈሉትን ብቻ
                                </label>
                            </div>
                            {(searchTerm || selectedStatus !== 'all' || selectedPlan !== 'all' || showUnpaidOnly) && (
                                <button
                                    onClick={() => {
                                        setSearchTerm('');
                                        setSelectedStatus('all');
                                        setSelectedPlan('all');
                                        setShowUnpaidOnly(false);
                                    }}
                                    className="px-3 py-2 text-sm text-gray-400 hover:text-gray-200"
                                >
                                    አጽዳ
                                </button>
                            )}
                        </div>
                        <div className="flex items-center gap-4">
                            <button
                                onClick={checkAllMemberStatuses}
                                disabled={isCheckingStatus}
                                className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-700 hover:bg-gray-800 text-sm text-gray-300 disabled:opacity-50"
                            >
                                <RefreshCw size={14} className={isCheckingStatus ? 'animate-spin' : ''} />
                                ሁኔታ ፈትሽ
                            </button>
                            <button
                                onClick={() => setViewMode(viewMode === 'table' ? 'grid' : 'table')}
                                className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-700 hover:bg-gray-800 text-sm text-gray-300"
                            >
                                {viewMode === 'table' ? (
                                    <>
                                        <div className="grid grid-cols-2 gap-0.5">
                                            <div className="w-1.5 h-1.5 bg-gray-400 rounded-sm"></div>
                                            <div className="w-1.5 h-1.5 bg-gray-400 rounded-sm"></div>
                                            <div className="w-1.5 h-1.5 bg-gray-400 rounded-sm"></div>
                                            <div className="w-1.5 h-1.5 bg-gray-400 rounded-sm"></div>
                                        </div>
                                        ፍርግርግ
                                    </>
                                ) : (
                                    <>
                                        <div className="flex flex-col gap-0.5">
                                            <div className="w-4 h-0.5 bg-gray-400"></div>
                                            <div className="w-4 h-0.5 bg-gray-400"></div>
                                            <div className="w-4 h-0.5 bg-gray-400"></div>
                                        </div>
                                        ዝርዝር
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Mobile Filter Button */}
                <div className="lg:hidden mb-4">
                    <button
                        onClick={() => setShowMobileMenu(true)}
                        className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-gray-800 rounded-lg border border-gray-700 text-gray-300 hover:bg-gray-700"
                    >
                        <Filter size={16} />
                        <span>ፈልግ እና አስተካክል</span>
                    </button>
                </div>

                {/* Content Area */}
                {error ? (
                    <div className="bg-red-900/20 border border-red-800 rounded-xl p-6 text-center">
                        <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-3" />
                        <h3 className="text-lg font-semibold text-red-300 mb-2">የግንኙነት ስህተት</h3>
                        <p className="text-red-400 max-w-md mx-auto">{error}</p>
                    </div>
                ) : loading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 animate-pulse">
                        {[1, 2, 3, 4, 5, 6].map(i => (
                            <div key={i} className="bg-gray-800 h-48 rounded-xl border border-gray-700"></div>
                        ))}
                    </div>
                ) : filteredMembers.length === 0 ? (
                    <div className="text-center py-12 sm:py-20 bg-gray-800 rounded-xl border border-dashed border-gray-700">
                        <Users className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-white mb-2">አባል አልተገኘም</h3>
                        <p className="text-gray-400 mb-4">የፍለጋ ቃላትዎን ይለውጡና እንደገና ይሞክሩ።</p>
                        <button
                            onClick={() => setShowCreateModal(true)}
                            className="inline-flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors"
                        >
                            <Plus size={16} />
                            አዲስ አባል ፍጠር
                        </button>
                    </div>
                ) : viewMode === 'grid' ? (
                    // Grid View
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                        {filteredMembers.map((member: any) => (
                            <div key={member.id} className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden hover:shadow-lg hover:shadow-teal-500/10 transition-shadow">
                                <div className="p-4 sm:p-6">
                                    {/* Member Header */}
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="flex items-center space-x-3">
                                            <div className="flex-shrink-0 h-12 w-12">
                                                {member.image ? (
                                                    <img
                                                        className="h-12 w-12 rounded-full object-cover border-2 border-gray-700"
                                                        src={decodeImageFromBase64(member.image)}
                                                        alt={member.fullname}
                                                        onError={(e) => {
                                                            e.currentTarget.src = `https://ui-avatars.com/api/?background=random&name=${encodeURIComponent(member.fullname || 'User')}`;
                                                        }}
                                                    />
                                                ) : (
                                                    <div className="h-12 w-12 rounded-full bg-gray-700 flex items-center justify-center text-gray-300 font-bold text-lg">
                                                        {member.fullname?.charAt(0) || '?'}
                                                    </div>
                                                )}
                                            </div>
                                            <div className="min-w-0">
                                                <h3 className="text-sm font-semibold text-white truncate">
                                                    {member.fullname || 'ያልታወቀ'}
                                                </h3>
                                                <div className="flex items-center gap-1 text-xs text-gray-400">
                                                    <User size={12} />
                                                    <span className="truncate">መለያ፡ {member.id.substring(0, 8)}...</span>
                                                </div>
                                            </div>
                                        </div>
                                        <MobileDropdown
                                            member={member}
                                            onEdit={() => handleEdit(member)}
                                            onDelete={() => handleDelete(member.id)}
                                        />
                                    </div>

                                    {/* Member Details */}
                                    <div className="space-y-3">
                                        <div className="flex items-center text-sm">
                                            <Phone className="w-4 h-4 text-gray-400 mr-2 flex-shrink-0" />
                                            <span className="text-gray-300 truncate">{member.phone || 'ስልክ የለም'}</span>
                                        </div>

                                        <div className="grid grid-cols-2 gap-2">
                                            <div>
                                                <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getPlanColor(member.plan)}`}>
                                                    {member.plan || 'ፕላን የለም'}
                                                </span>
                                            </div>
                                            <div>
                                                <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(member.status)}`}>
                                                    {member.status === 'Active' ? 'ንቁ' :
                                                        member.status === 'Inactive' ? 'ንቁ ያልሆነ' :
                                                            member.status === 'Expired' ? 'ዝግጅቱ ያለቀ' :
                                                                member.status || 'ያልታወቀ'}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-2">
                                            <div>
                                                <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(member.payment)}`}>
                                                    {member.payment === 'Paid' ? 'የተከፈለ' :
                                                        member.payment === 'Unpaid' ? 'ያልተከፈለ' :
                                                            member.payment || 'ያልተከፈለ'}
                                                </span>
                                            </div>
                                            <div className="text-xs text-gray-400">
                                                <div className="flex items-center gap-1">
                                                    <Calendar size={12} />
                                                    {formatDate(member.nextPaymentDate || member.expire)}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Payment Dates */}
                                        <div className="pt-2 border-t border-gray-700">
                                            <div className="grid grid-cols-2 gap-2 text-xs">
                                                <div>
                                                    <div className="text-gray-500">የመጨረሻ ክፍያ</div>
                                                    <div className="text-gray-300">
                                                        {formatDate(member.lastPaymentDate)}
                                                    </div>
                                                </div>
                                                <div>
                                                    <div className="text-gray-500">የሚቀጥለው ክፍያ</div>
                                                    <div className="text-gray-300">
                                                        {formatDate(member.nextPaymentDate)}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="mt-4 pt-4 border-t border-gray-700 flex gap-2">
                                        <button
                                            onClick={() => handleEdit(member)}
                                            className="flex-1 py-2 text-sm font-medium text-blue-400 hover:text-blue-300 rounded-lg hover:bg-blue-500/10 transition-colors border border-blue-500/30"
                                        >
                                            አርትዕ
                                        </button>
                                        <button
                                            onClick={() => handleDelete(member.id)}
                                            className="flex-1 py-2 text-sm font-medium text-red-400 hover:text-red-300 rounded-lg hover:bg-red-500/10 transition-colors border border-red-500/30"
                                        >
                                            ሰርዝ
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    // Table View
                    <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-700">
                                <thead className="bg-gray-900">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">አባል</th>
                                        <th className="hidden sm:table-cell px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">ስልክ</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">ፕላን</th>
                                        <th className="hidden md:table-cell px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">ሁኔታ</th>
                                        <th className="hidden lg:table-cell px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">ክፍያ</th>
                                        <th className="hidden xl:table-cell px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">የመጨረሻ ክፍያ</th>
                                        <th className="hidden xl:table-cell px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">የሚቀጥለው ክፍያ</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">ድርጊቶች</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-gray-800 divide-y divide-gray-700">
                                    {filteredMembers.map((member: any) => (
                                        <tr key={member.id} className="hover:bg-gray-750 transition-colors">
                                            <td className="px-4 py-4">
                                                <div className="flex items-center min-w-0">
                                                    <div className="flex-shrink-0 h-10 w-12">
                                                        {member.image ? (
                                                            <img
                                                                className="h-10 w-12 rounded-lg object-cover border border-gray-700"
                                                                src={decodeImageFromBase64(member.image)}
                                                                alt={member.fullname}
                                                                onError={(e) => {
                                                                    e.currentTarget.src = `https://ui-avatars.com/api/?background=random&name=${encodeURIComponent(member.fullname || 'User')}`;
                                                                }}
                                                            />
                                                        ) : (
                                                            <div className="h-10 w-12 rounded-lg bg-gray-700 flex items-center justify-center text-gray-300 font-bold text-sm border border-gray-600">
                                                                {member.fullname?.charAt(0) || '?'}
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="ml-3 min-w-0">
                                                        <div className="text-sm font-medium text-white truncate max-w-[150px] sm:max-w-none">
                                                            {member.fullname || 'ያልታወቀ'}
                                                        </div>
                                                        <div className="text-xs text-gray-400 truncate max-w-[120px] sm:max-w-none">
                                                            መለያ፡ {member.id.substring(0, 8)}...
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="hidden sm:table-cell px-4 py-4 text-sm text-gray-300">
                                                {member.phone || 'ስልክ የለም'}
                                            </td>
                                            <td className="px-4 py-4">
                                                <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getPlanColor(member.plan)}`}>
                                                    {member.plan || 'ፕላን የለም'}
                                                </span>
                                            </td>
                                            <td className="hidden md:table-cell px-4 py-4">
                                                <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(member.status)}`}>
                                                    {member.status === 'Active' ? 'ንቁ' :
                                                        member.status === 'Inactive' ? 'ንቁ ያልሆነ' :
                                                            member.status === 'Expired' ? 'ዝግጅቱ ያለቀ' :
                                                                member.status || 'ያልታወቀ'}
                                                </span>
                                            </td>
                                            <td className="hidden lg:table-cell px-4 py-4">
                                                <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(member.payment)}`}>
                                                    {member.payment === 'Paid' ? 'የተከፈለ' :
                                                        member.payment === 'Unpaid' ? 'ያልተከፈለ' :
                                                            member.payment || 'ያልተከፈለ'}
                                                </span>
                                            </td>
                                            <td className="hidden xl:table-cell px-4 py-4 text-sm text-gray-300">
                                                {formatDate(member.lastPaymentDate)}
                                            </td>
                                            <td className="hidden xl:table-cell px-4 py-4 text-sm text-gray-300">
                                                {formatDate(member.nextPaymentDate)}
                                            </td>
                                            <td className="px-4 py-4">
                                                <div className="flex items-center gap-1 sm:gap-2">
                                                    <button
                                                        onClick={() => handleEdit(member)}
                                                        className="p-1.5 text-blue-400 hover:text-blue-300 rounded-full hover:bg-blue-500/10 border border-blue-500/30 sm:inline-flex sm:items-center sm:gap-1"
                                                        title="አርትዕ"
                                                    >
                                                        <Edit size={14} className="sm:w-4 sm:h-4" />
                                                        <span className="hidden sm:inline text-xs">አርትዕ</span>
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(member.id)}
                                                        className="p-1.5 text-red-400 hover:text-red-300 rounded-full hover:bg-red-500/10 border border-red-500/30 sm:inline-flex sm:items-center sm:gap-1"
                                                        title="ሰርዝ"
                                                    >
                                                        <Trash2 size={14} className="sm:w-4 sm:h-4" />
                                                        <span className="hidden sm:inline text-xs">ሰርዝ</span>
                                                    </button>
                                                    <div className="sm:hidden">
                                                        <MobileDropdown
                                                            member={member}
                                                            onEdit={() => handleEdit(member)}
                                                            onDelete={() => handleDelete(member.id)}
                                                        />
                                                    </div>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Pagination/Info */}
                {filteredMembers.length > 0 && (
                    <div className="mt-6 flex flex-col sm:flex-row items-center justify-between text-sm text-gray-400">
                        <div className="mb-2 sm:mb-0">
                            በአጠቃላይ {filteredMembers.length} አባላት ተገኝተዋል
                        </div>
                        <div className="flex items-center gap-4">
                            <button
                                onClick={() => setViewMode(viewMode === 'table' ? 'grid' : 'table')}
                                className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-gray-700 hover:bg-gray-800 text-gray-300"
                            >
                                {viewMode === 'table' ? (
                                    <>
                                        <div className="grid grid-cols-2 gap-0.5">
                                            <div className="w-1.5 h-1.5 bg-gray-400 rounded-sm"></div>
                                            <div className="w-1.5 h-1.5 bg-gray-400 rounded-sm"></div>
                                            <div className="w-1.5 h-1.5 bg-gray-400 rounded-sm"></div>
                                            <div className="w-1.5 h-1.5 bg-gray-400 rounded-sm"></div>
                                        </div>
                                        ፍርግርግ እይታ
                                    </>
                                ) : (
                                    <>
                                        <div className="flex flex-col gap-0.5">
                                            <div className="w-4 h-0.5 bg-gray-400"></div>
                                            <div className="w-4 h-0.5 bg-gray-400"></div>
                                            <div className="w-4 h-0.5 bg-gray-400"></div>
                                        </div>
                                        ዝርዝር እይታ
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
                className="fixed bottom-6 right-6 lg:hidden bg-teal-600 text-white p-4 rounded-full shadow-lg hover:bg-teal-700 transition-colors z-30"
                aria-label="Create new member"
            >
                <Plus size={24} />
            </button>

            {/* Modals (Create and Edit) */}
            {(showCreateModal || showEditModal) && (
                <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex items-center justify-center p-4">
                    <div className="bg-gray-800 rounded-xl max-w-md w-full max-h-[90vh] overflow-y-auto border border-gray-700">
                        <div className="p-4 sm:p-6 border-b border-gray-700">
                            <div className="flex items-center justify-between">
                                <h2 className="text-xl font-semibold text-white">
                                    {showEditModal ? 'አባል አርትዕ' : 'አዲስ አባል ያስገቡ'}
                                </h2>
                                <button
                                    onClick={resetForm}
                                    className="text-gray-400 hover:text-gray-200"
                                >
                                    <X size={20} />
                                </button>
                            </div>
                        </div>

                        <form onSubmit={showEditModal ? handleUpdate : handleSubmit} className="p-4 sm:p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-1">ሙሉ ስም</label>
                                <input
                                    type="text"
                                    name="fullname"
                                    value={formData.fullname}
                                    onChange={handleInputChange}
                                    className="w-full px-3 py-2 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 bg-gray-900 text-white"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-1">ስልክ</label>
                                <input
                                    type="tel"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleInputChange}
                                    className="w-full px-3 py-2 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 bg-gray-900 text-white"
                                    required
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1">ፕላን</label>
                                    <select
                                        name="plan"
                                        value={formData.plan}
                                        onChange={handleInputChange}
                                        className="w-full px-3 py-2 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 bg-gray-900 text-white"
                                    >
                                        <option value="መሰረታዊ">መሰረታዊ (ወርሃዊ)</option>
                                        <option value="ፕሬሚየም">ፕሬሚየም (ስድስት ወራት)</option>
                                        <option value="ቪአይፒ">ቪአይፒ (ሶስት ወራት)</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1">ሁኔታ</label>
                                    <select
                                        name="status"
                                        value={formData.status}
                                        onChange={handleInputChange}
                                        className="w-full px-3 py-2 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 bg-gray-900 text-white"
                                    >
                                        <option value="ንቁ">ንቁ</option>
                                        <option value="ንቁ ያልሆነ">ንቁ ያልሆነ</option>
                                        <option value="ዝግጅቱ ያለቀ">ዝግጅቱ ያለቀ</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1">ክፍያ</label>
                                    <select
                                        name="payment"
                                        value={formData.payment}
                                        onChange={handleInputChange}
                                        className="w-full px-3 py-2 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 bg-gray-900 text-white"
                                    >
                                        <option value="የተከፈለ">የተከፈለ</option>
                                        <option value="ያልተከፈለ">ያልተከፈለ</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1">የመጨረሻ ክፍያ</label>
                                    <input
                                        type="date"
                                        name="lastPaymentDate"
                                        value={formData.lastPaymentDate}
                                        onChange={handleInputChange}
                                        className="w-full px-3 py-2 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 bg-gray-900 text-white"
                                        required
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-1">የሚቀጥለው ክፍያ</label>
                                <input
                                    type="date"
                                    name="nextPaymentDate"
                                    value={formData.nextPaymentDate}
                                    onChange={handleInputChange}
                                    className="w-full px-3 py-2 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 bg-gray-900 text-white"
                                    required
                                    readOnly
                                />
                                <p className="text-xs text-gray-400 mt-1">
                                    ይህ ቀን በፕላን እና የመጨረሻ ክፍያ ቀን ላይ በመመስረት በራስ-ሰር ይሰላል።
                                </p>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-1">የመስጠት መጨረሻ ቀን</label>
                                <input
                                    type="date"
                                    name="expire"
                                    value={formData.expire}
                                    onChange={handleInputChange}
                                    className="w-full px-3 py-2 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 bg-gray-900 text-white"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-1">የአባል ፎቶ (አማራጭ)</label>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleImageChange}
                                    className="w-full px-3 py-2 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 bg-gray-900 text-white file:bg-gray-800 file:border-gray-700 file:text-gray-300 file:rounded-lg file:px-3 file:py-1"
                                />
                                {imageFile && (
                                    <p className="text-xs text-gray-400 mt-1">
                                        የተመረጠ፡ {imageFile.name} ({(imageFile.size / 1024 / 1024).toFixed(2)} ሜጋባይት)
                                    </p>
                                )}
                            </div>

                            <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-3">
                                <h4 className="text-sm font-semibold text-yellow-400 mb-1">ማሳሰቢያ</h4>
                                <ul className="text-xs text-yellow-300 space-y-1">
                                    <li>• አባል በአዲስ ምዝገባ የተከፈለ በሆነ ክፍያ ተዘርዝሯል።</li>
                                    <li>• ክፍያ ያልተከፈለ ለ2 ወራት ከቆየ በኋላ ራስ-ሰር ወደ "ንቁ ያልሆነ" ይቀየራል።</li>
                                    <li>• ክፍያ ከተከፈለ በኋላ ራስ-ሰር ወደ "ንቁ" ይቀየራል።</li>
                                </ul>
                            </div>

                            <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={resetForm}
                                    className="px-4 py-2 text-gray-300 border border-gray-700 rounded-lg hover:bg-gray-700 transition-colors order-2 sm:order-1"
                                >
                                    ይቅር
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors order-1 sm:order-2"
                                >
                                    {showEditModal ? 'አባል አልቅው' : 'አባል ፍጠር'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}