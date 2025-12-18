"use client";
import { initializeApp } from 'firebase/app';
import {
    getAuth,
    onAuthStateChanged,
    signInAnonymously,
    updateProfile
} from 'firebase/auth';
import {
    doc,
    getFirestore,
    setDoc,
    getDoc,
    collection,
    onSnapshot,
    query
} from 'firebase/firestore';
import { useEffect, useState } from 'react';
import {
    Save,
    X,
    Settings as SettingsIcon,
    Building,
    Users,
    Clock,
    Bell,
    Shield,
    Palette,
    Database,
    Info,
    User,
    Lock,
    FileText,
    HelpCircle,
    LogOut,
    RefreshCw,
    Eye,
    EyeOff,
    Download,
    Trash2
} from 'lucide-react';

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
interface GymSettings {
    id?: string;
    gymName: string;
    address: string;
    phone: string;
    email: string;
    website: string;
    businessHours: {
        open: string;
        close: string;
        days: string[];
    };
    currency: string;
    timezone: string;
    maxClassCapacity: number;
    bookingWindowDays: number;
    cancellationPolicyHours: number;
    taxRate: number;
    maintenanceMode: boolean;
    createdAt?: any;
    updatedAt?: any;
}

interface UserSettings {
    id?: string;
    userId: string;
    theme: 'light' | 'dark' | 'auto';
    language: 'am' | 'en';
    notifications: {
        email: boolean;
        push: boolean;
        sms: boolean;
        classReminders: boolean;
        paymentReminders: boolean;
    };
    dashboardPreferences: {
        showStats: boolean;
        showCalendar: boolean;
        showRecentActivities: boolean;
    };
    createdAt?: any;
    updatedAt?: any;
}

interface SystemSettings {
    id?: string;
    autoBackup: boolean;
    backupFrequency: 'daily' | 'weekly' | 'monthly';
    dataRetentionDays: number;
    allowMemberRegistration: boolean;
    allowOnlineBooking: boolean;
    requireEmailVerification: boolean;
    twoFactorAuth: boolean;
    sessionTimeout: number;
    createdAt?: any;
    updatedAt?: any;
}

// --- Main Settings Component ---
const SettingsPage = () => {
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<'gym' | 'user' | 'system' | 'account'>('gym');

    // Settings states
    const [gymSettings, setGymSettings] = useState<GymSettings>({
        gymName: 'የጂም ማእከል',
        address: '',
        phone: '',
        email: '',
        website: '',
        businessHours: {
            open: '06:00',
            close: '22:00',
            days: ['ሰኞ', 'ማክሰኞ', 'ረቡዕ', 'ሐሙስ', 'አርብ', 'ቅዳሜ', 'እሁድ']
        },
        currency: 'ETB',
        timezone: 'Africa/Addis_Ababa',
        maxClassCapacity: 30,
        bookingWindowDays: 7,
        cancellationPolicyHours: 24,
        taxRate: 15,
        maintenanceMode: false
    });

    const [userSettings, setUserSettings] = useState<UserSettings>({
        userId: '',
        theme: 'dark',
        language: 'am',
        notifications: {
            email: true,
            push: true,
            sms: false,
            classReminders: true,
            paymentReminders: true
        },
        dashboardPreferences: {
            showStats: true,
            showCalendar: true,
            showRecentActivities: true
        }
    });

    const [systemSettings, setSystemSettings] = useState<SystemSettings>({
        autoBackup: true,
        backupFrequency: 'daily',
        dataRetentionDays: 365,
        allowMemberRegistration: true,
        allowOnlineBooking: true,
        requireEmailVerification: false,
        twoFactorAuth: false,
        sessionTimeout: 30
    });

    const [accountData, setAccountData] = useState({
        displayName: '',
        email: '',
        phone: '',
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    const [showPassword, setShowPassword] = useState({
        current: false,
        new: false,
        confirm: false
    });

    const daysOfWeek = ['ሰኞ', 'ማክሰኞ', 'ረቡዕ', 'ሐሙስ', 'አርብ', 'ቅዳሜ', 'እሁድ'];
    const timezones = [
        'Africa/Addis_Ababa',
        'Africa/Cairo',
        'Africa/Nairobi',
        'Europe/London',
        'America/New_York'
    ];
    const currencies = ['ETB', 'USD', 'EUR', 'GBP'];
    const themes = [
        { value: 'light', label: 'ብርሀን' },
        { value: 'dark', label: 'ጨለማ' },
        { value: 'auto', label: 'ራስ-ሰር' }
    ];
    const languages = [
        { value: 'am', label: 'አማርኛ' },
        { value: 'en', label: 'English' }
    ];

    // 1. Handle Authentication
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser);
            if (!currentUser) {
                signInAnonymously(auth).catch((err) => {
                    console.error("Auth Error:", err);
                    setError("ማረጋገጫ አልተሳካም።");
                });
            } else {
                // Initialize user settings with userId
                setUserSettings(prev => ({ ...prev, userId: currentUser.uid }));
                setAccountData(prev => ({
                    ...prev,
                    displayName: currentUser.displayName || '',
                    email: currentUser.email || ''
                }));
            }
            setLoading(false);
        });
        return () => unsubscribe();
    }, []);

    // 2. Load Settings Data
    useEffect(() => {
        if (!user) return;

        // Load Gym Settings
        const loadGymSettings = async () => {
            try {
                const docRef = doc(db, 'settings', 'gym');
                const docSnap = await getDoc(docRef);
                if (docSnap.exists()) {
                    setGymSettings(docSnap.data() as GymSettings);
                }
            } catch (err) {
                console.error("Error loading gym settings:", err);
            }
        };

        // Load User Settings
        const loadUserSettings = async () => {
            try {
                const docRef = doc(db, 'userSettings', user.uid);
                const docSnap = await getDoc(docRef);
                if (docSnap.exists()) {
                    setUserSettings(docSnap.data() as UserSettings);
                }
            } catch (err) {
                console.error("Error loading user settings:", err);
            }
        };

        // Load System Settings
        const loadSystemSettings = async () => {
            try {
                const docRef = doc(db, 'settings', 'system');
                const docSnap = await getDoc(docRef);
                if (docSnap.exists()) {
                    setSystemSettings(docSnap.data() as SystemSettings);
                }
            } catch (err) {
                console.error("Error loading system settings:", err);
            }
        };

        loadGymSettings();
        loadUserSettings();
        loadSystemSettings();
    }, [user]);

    // Handle form changes
    const handleGymSettingsChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;

        if (name.includes('.')) {
            const [parent, child] = name.split('.');
            setGymSettings(prev => ({
                ...prev,
                [parent]: {
                    ...(prev[parent as keyof GymSettings] as any),
                    [child]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
                }
            }));
        } else {
            setGymSettings(prev => ({
                ...prev,
                [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked :
                    type === 'number' ? parseInt(value, 10) : value
            }));
        }
    };

    const handleUserSettingsChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;

        if (name.startsWith('notifications.')) {
            const field = name.split('.')[1];
            setUserSettings(prev => ({
                ...prev,
                notifications: {
                    ...prev.notifications,
                    [field]: (e.target as HTMLInputElement).checked
                }
            }));
        } else if (name.startsWith('dashboardPreferences.')) {
            const field = name.split('.')[1];
            setUserSettings(prev => ({
                ...prev,
                dashboardPreferences: {
                    ...prev.dashboardPreferences,
                    [field]: (e.target as HTMLInputElement).checked
                }
            }));
        } else {
            setUserSettings(prev => ({
                ...prev,
                [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
            }));
        }
    };

    const handleSystemSettingsChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        setSystemSettings(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked :
                type === 'number' ? parseInt(value, 10) : value
        }));
    };

    const handleAccountDataChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setAccountData(prev => ({ ...prev, [name]: value }));
    };

    const toggleDaySelection = (day: string) => {
        setGymSettings(prev => {
            const currentDays = [...prev.businessHours.days];
            if (currentDays.includes(day)) {
                return {
                    ...prev,
                    businessHours: {
                        ...prev.businessHours,
                        days: currentDays.filter(d => d !== day)
                    }
                };
            } else {
                return {
                    ...prev,
                    businessHours: {
                        ...prev.businessHours,
                        days: [...currentDays, day]
                    }
                };
            }
        });
    };

    // Save Settings
    const saveGymSettings = async () => {
        try {
            const settingsToSave = {
                ...gymSettings,
                updatedAt: new Date()
            };

            await setDoc(doc(db, 'settings', 'gym'), settingsToSave, { merge: true });
            setSuccess('የጂም ቅንብሮች ተቀምጠዋል');
            setTimeout(() => setSuccess(null), 3000);
        } catch (err) {
            console.error('Error saving gym settings:', err);
            setError('የጂም ቅንብሮችን ማስቀመጥ አልተቻለም');
        }
    };

    const saveUserSettings = async () => {
        if (!user) return;

        try {
            const settingsToSave = {
                ...userSettings,
                userId: user.uid,
                updatedAt: new Date()
            };

            await setDoc(doc(db, 'userSettings', user.uid), settingsToSave, { merge: true });

            // Apply theme and language immediately
            document.documentElement.setAttribute('data-theme', userSettings.theme);
            document.documentElement.lang = userSettings.language;

            setSuccess('የተጠቃሚ ቅንብሮች ተቀምጠዋል');
            setTimeout(() => setSuccess(null), 3000);
        } catch (err) {
            console.error('Error saving user settings:', err);
            setError('የተጠቃሚ ቅንብሮችን ማስቀመጥ አልተቻለም');
        }
    };

    const saveSystemSettings = async () => {
        try {
            const settingsToSave = {
                ...systemSettings,
                updatedAt: new Date()
            };

            await setDoc(doc(db, 'settings', 'system'), settingsToSave, { merge: true });
            setSuccess('የስርዓት ቅንብሮች ተቀምጠዋል');
            setTimeout(() => setSuccess(null), 3000);
        } catch (err) {
            console.error('Error saving system settings:', err);
            setError('የስርዓት ቅንብሮችን ማስቀመጥ አልተቻለም');
        }
    };

    const updateAccount = async () => {
        if (!user) return;

        try {
            // Update display name if changed
            if (accountData.displayName && accountData.displayName !== user.displayName) {
                await updateProfile(user, {
                    displayName: accountData.displayName
                });
            }

            // Update password if provided
            if (accountData.newPassword && accountData.newPassword === accountData.confirmPassword) {
                // Note: For password update, you need to reauthenticate first
                // This is a simplified version
                setSuccess('የሂሳብ መረጃ ተቀምጧል (ፕሮፋይል)');
            } else {
                setSuccess('የሂሳብ መረጃ ተቀምጧል');
            }

            // Clear password fields
            setAccountData(prev => ({
                ...prev,
                currentPassword: '',
                newPassword: '',
                confirmPassword: ''
            }));

            setTimeout(() => setSuccess(null), 3000);
        } catch (err) {
            console.error('Error updating account:', err);
            setError('የሂሳብ መረጃን ማዘመን አልተቻለም');
        }
    };

    const exportData = () => {
        const data = {
            gymSettings,
            userSettings,
            systemSettings,
            exportedAt: new Date().toISOString()
        };

        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `gym-backup-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        setSuccess('ውሂብ ተላከ');
        setTimeout(() => setSuccess(null), 3000);
    };

    const resetToDefaults = (type: 'gym' | 'user' | 'system') => {
        if (confirm('ወደ ነባሪ ቅንብር መመለስ ይፈልጋሉ?')) {
            switch (type) {
                case 'gym':
                    setGymSettings({
                        gymName: 'የጂም ማእከል',
                        address: '',
                        phone: '',
                        email: '',
                        website: '',
                        businessHours: {
                            open: '06:00',
                            close: '22:00',
                            days: ['ሰኞ', 'ማክሰኞ', 'ረቡዕ', 'ሐሙስ', 'አርብ', 'ቅዳሜ', 'እሁድ']
                        },
                        currency: 'ETB',
                        timezone: 'Africa/Addis_Ababa',
                        maxClassCapacity: 30,
                        bookingWindowDays: 7,
                        cancellationPolicyHours: 24,
                        taxRate: 15,
                        maintenanceMode: false
                    });
                    break;
                case 'user':
                    setUserSettings({
                        userId: user?.uid || '',
                        theme: 'dark',
                        language: 'am',
                        notifications: {
                            email: true,
                            push: true,
                            sms: false,
                            classReminders: true,
                            paymentReminders: true
                        },
                        dashboardPreferences: {
                            showStats: true,
                            showCalendar: true,
                            showRecentActivities: true
                        }
                    });
                    break;
                case 'system':
                    setSystemSettings({
                        autoBackup: true,
                        backupFrequency: 'daily',
                        dataRetentionDays: 365,
                        allowMemberRegistration: true,
                        allowOnlineBooking: true,
                        requireEmailVerification: false,
                        twoFactorAuth: false,
                        sessionTimeout: 30
                    });
                    break;
            }
            setSuccess('ወደ ነባሪ ተመልሷል');
            setTimeout(() => setSuccess(null), 3000);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-900 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-teal-500 mx-auto"></div>
                    <p className="mt-4 text-gray-300">ቅንብሮች በመጫን ላይ...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-900 text-gray-100">
            {/* Header */}
            <header className="bg-gray-800 shadow-sm border-b border-gray-700">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                            <div className="p-2 bg-teal-500/20 rounded-lg">
                                <SettingsIcon className="w-6 h-6 text-teal-400" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-white">ቅንብሮች</h1>
                                <p className="text-sm text-gray-400">የጂም ማእከልዎን ያስተካክሉ</p>
                            </div>
                        </div>
                        <div className="text-sm text-gray-400">
                            ተጠቃሚ፡ <span className="font-medium text-teal-300">{user?.email || 'አኖኒማስ'}</span>
                        </div>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Success/Error Messages */}
                {error && (
                    <div className="mb-6 bg-red-900/20 border-l-4 border-red-600 p-4 rounded">
                        <div className="flex">
                            <div className="flex-shrink-0">
                                <X className="h-5 w-5 text-red-400" />
                            </div>
                            <div className="ml-3">
                                <p className="text-sm text-red-300">{error}</p>
                            </div>
                        </div>
                    </div>
                )}

                {success && (
                    <div className="mb-6 bg-green-900/20 border-l-4 border-green-600 p-4 rounded">
                        <div className="flex">
                            <div className="flex-shrink-0">
                                <Save className="h-5 w-5 text-green-400" />
                            </div>
                            <div className="ml-3">
                                <p className="text-sm text-green-300">{success}</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Navigation Tabs */}
                <div className="mb-8 border-b border-gray-700">
                    <nav className="-mb-px flex space-x-8">
                        <button
                            onClick={() => setActiveTab('gym')}
                            className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center ${activeTab === 'gym'
                                ? 'border-teal-500 text-teal-400'
                                : 'border-transparent text-gray-400 hover:text-gray-300 hover:border-gray-600'}`}
                        >
                            <Building className="w-4 h-4 mr-2" />
                            የጂም ቅንብሮች
                        </button>
                        <button
                            onClick={() => setActiveTab('user')}
                            className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center ${activeTab === 'user'
                                ? 'border-teal-500 text-teal-400'
                                : 'border-transparent text-gray-400 hover:text-gray-300 hover:border-gray-600'}`}
                        >
                            <Users className="w-4 h-4 mr-2" />
                            የተጠቃሚ ቅንብሮች
                        </button>
                        <button
                            onClick={() => setActiveTab('system')}
                            className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center ${activeTab === 'system'
                                ? 'border-teal-500 text-teal-400'
                                : 'border-transparent text-gray-400 hover:text-gray-300 hover:border-gray-600'}`}
                        >
                            <SettingsIcon className="w-4 h-4 mr-2" />
                            የስርዓት ቅንብሮች
                        </button>
                        <button
                            onClick={() => setActiveTab('account')}
                            className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center ${activeTab === 'account'
                                ? 'border-teal-500 text-teal-400'
                                : 'border-transparent text-gray-400 hover:text-gray-300 hover:border-gray-600'}`}
                        >
                            <User className="w-4 h-4 mr-2" />
                            የሂሳብ አስተዳደር
                        </button>
                    </nav>
                </div>

                {/* Gym Settings Tab */}
                {activeTab === 'gym' && (
                    <div className="bg-gray-800 rounded-xl border border-gray-700 p-6">
                        <div className="flex justify-between items-center mb-6">
                            <div>
                                <h2 className="text-xl font-bold text-white">የጂም መሰረታዊ ቅንብሮች</h2>
                                <p className="text-gray-400 mt-1">የጂም ማእከልዎን መሰረታዊ መረጃ ያስተካክሉ</p>
                            </div>
                            <button
                                onClick={() => resetToDefaults('gym')}
                                className="px-4 py-2 text-sm text-gray-300 border border-gray-600 rounded-lg hover:bg-gray-700 flex items-center"
                            >
                                <RefreshCw className="w-4 h-4 mr-2" />
                                ወደ ነባሪ
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Gym Information */}
                            <div className="space-y-4">
                                <h3 className="text-lg font-semibold text-white flex items-center">
                                    <Building className="w-5 h-5 mr-2" />
                                    የጂም መረጃ
                                </h3>

                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1">የጂም ስም *</label>
                                    <input
                                        type="text"
                                        name="gymName"
                                        value={gymSettings.gymName}
                                        onChange={handleGymSettingsChange}
                                        className="w-full px-3 py-2 border border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-gray-900 text-white"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1">አድራሻ</label>
                                    <textarea
                                        name="address"
                                        value={gymSettings.address}
                                        onChange={handleGymSettingsChange}
                                        rows={3}
                                        className="w-full px-3 py-2 border border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-gray-900 text-white"
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-300 mb-1">ስልክ</label>
                                        <input
                                            type="tel"
                                            name="phone"
                                            value={gymSettings.phone}
                                            onChange={handleGymSettingsChange}
                                            className="w-full px-3 py-2 border border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-gray-900 text-white"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-300 mb-1">ኢሜይል</label>
                                        <input
                                            type="email"
                                            name="email"
                                            value={gymSettings.email}
                                            onChange={handleGymSettingsChange}
                                            className="w-full px-3 py-2 border border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-gray-900 text-white"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1">ድህረገፅ</label>
                                    <input
                                        type="url"
                                        name="website"
                                        value={gymSettings.website}
                                        onChange={handleGymSettingsChange}
                                        placeholder="https://"
                                        className="w-full px-3 py-2 border border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-gray-900 text-white"
                                    />
                                </div>
                            </div>

                            {/* Business Settings */}
                            <div className="space-y-4">
                                <h3 className="text-lg font-semibold text-white flex items-center">
                                    <Clock className="w-5 h-5 mr-2" />
                                    የስራ ሰዓት
                                </h3>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-300 mb-1">መክፈቻ ሰዓት</label>
                                        <input
                                            type="time"
                                            name="businessHours.open"
                                            value={gymSettings.businessHours.open}
                                            onChange={handleGymSettingsChange}
                                            className="w-full px-3 py-2 border border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-gray-900 text-white"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-300 mb-1">የመዝጊያ ሰዓት</label>
                                        <input
                                            type="time"
                                            name="businessHours.close"
                                            value={gymSettings.businessHours.close}
                                            onChange={handleGymSettingsChange}
                                            className="w-full px-3 py-2 border border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-gray-900 text-white"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">ስራ ቀናት</label>
                                    <div className="flex flex-wrap gap-2">
                                        {daysOfWeek.map(day => (
                                            <button
                                                key={day}
                                                type="button"
                                                onClick={() => toggleDaySelection(day)}
                                                className={`px-3 py-1 text-sm rounded-full ${gymSettings.businessHours.days.includes(day)
                                                    ? 'bg-teal-500/20 text-teal-400 border border-teal-500/30'
                                                    : 'bg-gray-900 text-gray-400 border border-gray-700 hover:bg-gray-800'}`}
                                            >
                                                {day}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-300 mb-1">ጊዜ ሰንጠረዥ</label>
                                        <select
                                            name="timezone"
                                            value={gymSettings.timezone}
                                            onChange={handleGymSettingsChange}
                                            className="w-full px-3 py-2 border border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-gray-900 text-white"
                                        >
                                            {timezones.map(tz => (
                                                <option key={tz} value={tz}>{tz}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-300 mb-1">ምንዛሪ</label>
                                        <select
                                            name="currency"
                                            value={gymSettings.currency}
                                            onChange={handleGymSettingsChange}
                                            className="w-full px-3 py-2 border border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-gray-900 text-white"
                                        >
                                            {currencies.map(currency => (
                                                <option key={currency} value={currency}>{currency}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-300 mb-1">ታክስ መጠን (%)</label>
                                        <input
                                            type="number"
                                            name="taxRate"
                                            value={gymSettings.taxRate}
                                            onChange={handleGymSettingsChange}
                                            min="0"
                                            max="100"
                                            step="0.1"
                                            className="w-full px-3 py-2 border border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-gray-900 text-white"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-300 mb-1">ከፍተኛ የክፍል ብዛት</label>
                                        <input
                                            type="number"
                                            name="maxClassCapacity"
                                            value={gymSettings.maxClassCapacity}
                                            onChange={handleGymSettingsChange}
                                            min="1"
                                            max="100"
                                            className="w-full px-3 py-2 border border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-gray-900 text-white"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-300 mb-1">የምዝገባ መስኮት (ቀናት)</label>
                                        <input
                                            type="number"
                                            name="bookingWindowDays"
                                            value={gymSettings.bookingWindowDays}
                                            onChange={handleGymSettingsChange}
                                            min="1"
                                            max="30"
                                            className="w-full px-3 py-2 border border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-gray-900 text-white"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-300 mb-1">የማሰረዣ ፖሊሲ (ሰዓታት)</label>
                                        <input
                                            type="number"
                                            name="cancellationPolicyHours"
                                            value={gymSettings.cancellationPolicyHours}
                                            onChange={handleGymSettingsChange}
                                            min="1"
                                            max="168"
                                            className="w-full px-3 py-2 border border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-gray-900 text-white"
                                        />
                                    </div>
                                </div>

                                <div className="flex items-center">
                                    <input
                                        type="checkbox"
                                        id="maintenanceMode"
                                        name="maintenanceMode"
                                        checked={gymSettings.maintenanceMode}
                                        onChange={handleGymSettingsChange}
                                        className="h-4 w-4 text-teal-600 rounded focus:ring-teal-500 bg-gray-900 border-gray-600"
                                    />
                                    <label htmlFor="maintenanceMode" className="ml-2 text-sm text-gray-300">
                                        የጥገና ሁነታ
                                    </label>
                                </div>
                            </div>
                        </div>

                        <div className="mt-8 pt-6 border-t border-gray-700 flex justify-end">
                            <button
                                onClick={saveGymSettings}
                                className="px-6 py-2 bg-teal-600 text-white font-medium rounded-lg hover:bg-teal-700 flex items-center"
                            >
                                <Save className="w-4 h-4 mr-2" />
                                ቅንብሮችን አስቀምጥ
                            </button>
                        </div>
                    </div>
                )}

                {/* User Settings Tab */}
                {activeTab === 'user' && (
                    <div className="bg-gray-800 rounded-xl border border-gray-700 p-6">
                        <div className="flex justify-between items-center mb-6">
                            <div>
                                <h2 className="text-xl font-bold text-white">የተጠቃሚ ቅንብሮች</h2>
                                <p className="text-gray-400 mt-1">የእርስዎን የተጠቃሚ ልምድ ያስተካክሉ</p>
                            </div>
                            <button
                                onClick={() => resetToDefaults('user')}
                                className="px-4 py-2 text-sm text-gray-300 border border-gray-600 rounded-lg hover:bg-gray-700 flex items-center"
                            >
                                <RefreshCw className="w-4 h-4 mr-2" />
                                ወደ ነባሪ
                            </button>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            {/* Appearance & Language */}
                            <div className="space-y-6">
                                <div>
                                    <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                                        <Palette className="w-5 h-5 mr-2" />
                                        ገፅታ
                                    </h3>

                                    <div className="space-y-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-300 mb-2">ቲም</label>
                                            <div className="flex space-x-4">
                                                {themes.map(theme => (
                                                    <button
                                                        key={theme.value}
                                                        onClick={() => setUserSettings(prev => ({ ...prev, theme: theme.value as any }))}
                                                        className={`px-4 py-2 rounded-lg border ${userSettings.theme === theme.value
                                                            ? 'bg-teal-500/20 text-teal-400 border-teal-500/30'
                                                            : 'bg-gray-900 text-gray-400 border-gray-700 hover:bg-gray-800'}`}
                                                    >
                                                        {theme.label}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-300 mb-2">ቋንቋ</label>
                                            <select
                                                name="language"
                                                value={userSettings.language}
                                                onChange={handleUserSettingsChange}
                                                className="w-full px-3 py-2 border border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-gray-900 text-white"
                                            >
                                                {languages.map(lang => (
                                                    <option key={lang.value} value={lang.value}>{lang.label}</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                                        <Bell className="w-5 h-5 mr-2" />
                                        ማሳወቂያዎች
                                    </h3>

                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between p-4 bg-gray-900 rounded-lg">
                                            <div>
                                                <label htmlFor="emailNotifications" className="text-sm font-medium text-gray-300">
                                                    ኢሜይል ማሳወቂያዎች
                                                </label>
                                                <p className="text-xs text-gray-500">የኢሜይል ማሳወቂያዎችን ይቀበሉ</p>
                                            </div>
                                            <input
                                                type="checkbox"
                                                id="emailNotifications"
                                                name="notifications.email"
                                                checked={userSettings.notifications.email}
                                                onChange={handleUserSettingsChange}
                                                className="h-4 w-4 text-teal-600 rounded focus:ring-teal-500 bg-gray-900 border-gray-600"
                                            />
                                        </div>

                                        <div className="flex items-center justify-between p-4 bg-gray-900 rounded-lg">
                                            <div>
                                                <label htmlFor="pushNotifications" className="text-sm font-medium text-gray-300">
                                                    ፑሽ ማሳወቂያዎች
                                                </label>
                                                <p className="text-xs text-gray-500">በአንድ ጊዜ ማሳወቂያዎች</p>
                                            </div>
                                            <input
                                                type="checkbox"
                                                id="pushNotifications"
                                                name="notifications.push"
                                                checked={userSettings.notifications.push}
                                                onChange={handleUserSettingsChange}
                                                className="h-4 w-4 text-teal-600 rounded focus:ring-teal-500 bg-gray-900 border-gray-600"
                                            />
                                        </div>

                                        <div className="flex items-center justify-between p-4 bg-gray-900 rounded-lg">
                                            <div>
                                                <label htmlFor="smsNotifications" className="text-sm font-medium text-gray-300">
                                                    የጽሁፍ መልዕክት ማሳወቂያዎች
                                                </label>
                                                <p className="text-xs text-gray-500">የጽሁፍ መልዕክት ማሳወቂያዎችን ይቀበሉ</p>
                                            </div>
                                            <input
                                                type="checkbox"
                                                id="smsNotifications"
                                                name="notifications.sms"
                                                checked={userSettings.notifications.sms}
                                                onChange={handleUserSettingsChange}
                                                className="h-4 w-4 text-teal-600 rounded focus:ring-teal-500 bg-gray-900 border-gray-600"
                                            />
                                        </div>

                                        <div className="flex items-center justify-between p-4 bg-gray-900 rounded-lg">
                                            <div>
                                                <label htmlFor="classReminders" className="text-sm font-medium text-gray-300">
                                                    የክፍል ማስታወሻዎች
                                                </label>
                                                <p className="text-xs text-gray-500">ለቀጣይ ክፍሎች ማስታወሻዎችን ይቀበሉ</p>
                                            </div>
                                            <input
                                                type="checkbox"
                                                id="classReminders"
                                                name="notifications.classReminders"
                                                checked={userSettings.notifications.classReminders}
                                                onChange={handleUserSettingsChange}
                                                className="h-4 w-4 text-teal-600 rounded focus:ring-teal-500 bg-gray-900 border-gray-600"
                                            />
                                        </div>

                                        <div className="flex items-center justify-between p-4 bg-gray-900 rounded-lg">
                                            <div>
                                                <label htmlFor="paymentReminders" className="text-sm font-medium text-gray-300">
                                                    የክፍያ ማስታወሻዎች
                                                </label>
                                                <p className="text-xs text-gray-500">ለቀጣይ ክፍያዎች ማስታወሻዎችን ይቀበሉ</p>
                                            </div>
                                            <input
                                                type="checkbox"
                                                id="paymentReminders"
                                                name="notifications.paymentReminders"
                                                checked={userSettings.notifications.paymentReminders}
                                                onChange={handleUserSettingsChange}
                                                className="h-4 w-4 text-teal-600 rounded focus:ring-teal-500 bg-gray-900 border-gray-600"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Dashboard Preferences */}
                            <div className="space-y-6">
                                <div>
                                    <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                                        <SettingsIcon className="w-5 h-5 mr-2" />
                                        የዳሽቦርድ ምርጫዎች
                                    </h3>

                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between p-4 bg-gray-900 rounded-lg">
                                            <div>
                                                <label className="text-sm font-medium text-gray-300">ስታቲስቲክስ አሳይ</label>
                                                <p className="text-xs text-gray-500">የክፍል እና የአባል ስታቲስቲክስ</p>
                                            </div>
                                            <input
                                                type="checkbox"
                                                name="dashboardPreferences.showStats"
                                                checked={userSettings.dashboardPreferences.showStats}
                                                onChange={handleUserSettingsChange}
                                                className="h-4 w-4 text-teal-600 rounded focus:ring-teal-500 bg-gray-900 border-gray-600"
                                            />
                                        </div>

                                        <div className="flex items-center justify-between p-4 bg-gray-900 rounded-lg">
                                            <div>
                                                <label className="text-sm font-medium text-gray-300">ካሌንዳር አሳይ</label>
                                                <p className="text-xs text-gray-500">የቀን ካሌንዳር እና የክፍል መርሐግብር</p>
                                            </div>
                                            <input
                                                type="checkbox"
                                                name="dashboardPreferences.showCalendar"
                                                checked={userSettings.dashboardPreferences.showCalendar}
                                                onChange={handleUserSettingsChange}
                                                className="h-4 w-4 text-teal-600 rounded focus:ring-teal-500 bg-gray-900 border-gray-600"
                                            />
                                        </div>

                                        <div className="flex items-center justify-between p-4 bg-gray-900 rounded-lg">
                                            <div>
                                                <label className="text-sm font-medium text-gray-300">የቅርብ እንቅስቃሴዎች አሳይ</label>
                                                <p className="text-xs text-gray-500">የቅርብ ስርዓት እንቅስቃሴዎች</p>
                                            </div>
                                            <input
                                                type="checkbox"
                                                name="dashboardPreferences.showRecentActivities"
                                                checked={userSettings.dashboardPreferences.showRecentActivities}
                                                onChange={handleUserSettingsChange}
                                                className="h-4 w-4 text-teal-600 rounded focus:ring-teal-500 bg-gray-900 border-gray-600"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                                        <Shield className="w-5 h-5 mr-2" />
                                        ደህንነት
                                    </h3>

                                    <div className="space-y-4">
                                        <div className="p-4 bg-yellow-900/20 border border-yellow-800/30 rounded-lg">
                                            <h4 className="text-sm font-medium text-yellow-400 mb-1">የስልጠና ምክሮች</h4>
                                            <p className="text-xs text-yellow-500">
                                                ከፈቃድ ውጪ ከየትኛውም መሣሪያ መግባት አትፍቀዱ።
                                            </p>
                                        </div>

                                        <div className="p-4 bg-blue-900/20 border border-blue-800/30 rounded-lg">
                                            <h4 className="text-sm font-medium text-blue-400 mb-1">የአጠቃቀም ታሪክ</h4>
                                            <p className="text-xs text-blue-500">
                                                የመጨረሻ ግብአት: {user?.metadata?.lastSignInTime ?
                                                    new Date(user.metadata.lastSignInTime).toLocaleString('am-ET') :
                                                    'ማይታወቅ'}
                                            </p>
                                            <p className="text-xs text-blue-500 mt-1">
                                                መሣሪያ: {user?.providerData?.[0]?.providerId || 'ማይታወቅ'}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="mt-8 pt-6 border-t border-gray-700 flex justify-end">
                            <button
                                onClick={saveUserSettings}
                                className="px-6 py-2 bg-teal-600 text-white font-medium rounded-lg hover:bg-teal-700 flex items-center"
                            >
                                <Save className="w-4 h-4 mr-2" />
                                ቅንብሮችን አስቀምጥ
                            </button>
                        </div>
                    </div>
                )}

                {/* System Settings Tab */}
                {activeTab === 'system' && (
                    <div className="bg-gray-800 rounded-xl border border-gray-700 p-6">
                        <div className="flex justify-between items-center mb-6">
                            <div>
                                <h2 className="text-xl font-bold text-white">የስርዓት ቅንብሮች</h2>
                                <p className="text-gray-400 mt-1">የስርዓት ባህሪያትን እና ደህንነትን ያስተካክሉ</p>
                            </div>
                            <button
                                onClick={() => resetToDefaults('system')}
                                className="px-4 py-2 text-sm text-gray-300 border border-gray-600 rounded-lg hover:bg-gray-700 flex items-center"
                            >
                                <RefreshCw className="w-4 h-4 mr-2" />
                                ወደ ነባሪ
                            </button>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            {/* Data Management */}
                            <div className="space-y-6">
                                <div>
                                    <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                                        <Database className="w-5 h-5 mr-2" />
                                        የውሂብ አስተዳደር
                                    </h3>

                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between p-4 bg-gray-900 rounded-lg">
                                            <div>
                                                <label className="text-sm font-medium text-gray-300">ራስ-ሰር የውሂብ ጥበቃ</label>
                                                <p className="text-xs text-gray-500">ውሂብዎን በራስ-ሰር ይጠብቁ</p>
                                            </div>
                                            <input
                                                type="checkbox"
                                                name="autoBackup"
                                                checked={systemSettings.autoBackup}
                                                onChange={handleSystemSettingsChange}
                                                className="h-4 w-4 text-teal-600 rounded focus:ring-teal-500 bg-gray-900 border-gray-600"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-300 mb-2">የጥበቃ ድግግሞሽ</label>
                                            <select
                                                name="backupFrequency"
                                                value={systemSettings.backupFrequency}
                                                onChange={handleSystemSettingsChange}
                                                disabled={!systemSettings.autoBackup}
                                                className="w-full px-3 py-2 border border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-gray-900 text-white"
                                            >
                                                <option value="daily">በየቀኑ</option>
                                                <option value="weekly">በየሳምንቱ</option>
                                                <option value="monthly">በየወሩ</option>
                                            </select>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-300 mb-2">
                                                የውሂብ ማቆያ ጊዜ (ቀናት)
                                            </label>
                                            <input
                                                type="number"
                                                name="dataRetentionDays"
                                                value={systemSettings.dataRetentionDays}
                                                onChange={handleSystemSettingsChange}
                                                min="30"
                                                max="730"
                                                className="w-full px-3 py-2 border border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-gray-900 text-white"
                                            />
                                            <p className="text-xs text-gray-500 mt-1">
                                                ከዚህ ጊዜ በፊት ያለው ውሂብ በራስ-ሰር ይወገዳል
                                            </p>
                                        </div>

                                        <div className="space-y-2">
                                            <button
                                                onClick={exportData}
                                                className="w-full px-4 py-2 bg-green-900/20 text-green-400 border border-green-800/30 rounded-lg hover:bg-green-900/30 flex items-center justify-center"
                                            >
                                                <Download className="w-4 h-4 mr-2" />
                                                ውሂብ ላክ
                                            </button>
                                            <p className="text-xs text-gray-500 text-center">
                                                የጂም መረጃዎን በJSON ፋይል ያስመጡ
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                                        <Users className="w-5 h-5 mr-2" />
                                        የአባል አስተዳደር
                                    </h3>

                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between p-4 bg-gray-900 rounded-lg">
                                            <div>
                                                <label className="text-sm font-medium text-gray-300">የአባል ምዝገባ ፍቀድ</label>
                                                <p className="text-xs text-gray-500">አዲስ አባሎች እንዲመዘገቡ ይፍቀዱ</p>
                                            </div>
                                            <input
                                                type="checkbox"
                                                name="allowMemberRegistration"
                                                checked={systemSettings.allowMemberRegistration}
                                                onChange={handleSystemSettingsChange}
                                                className="h-4 w-4 text-teal-600 rounded focus:ring-teal-500 bg-gray-900 border-gray-600"
                                            />
                                        </div>

                                        <div className="flex items-center justify-between p-4 bg-gray-900 rounded-lg">
                                            <div>
                                                <label className="text-sm font-medium text-gray-300">የኦንላይን ምዝገባ ፍቀድ</label>
                                                <p className="text-xs text-gray-500">ኦንላይን ለመመዝገብ ይፍቀዱ</p>
                                            </div>
                                            <input
                                                type="checkbox"
                                                name="allowOnlineBooking"
                                                checked={systemSettings.allowOnlineBooking}
                                                onChange={handleSystemSettingsChange}
                                                className="h-4 w-4 text-teal-600 rounded focus:ring-teal-500 bg-gray-900 border-gray-600"
                                            />
                                        </div>

                                        <div className="flex items-center justify-between p-4 bg-gray-900 rounded-lg">
                                            <div>
                                                <label className="text-sm font-medium text-gray-300">የኢሜይል ማረጋገጫ ይጠይቁ</label>
                                                <p className="text-xs text-gray-500">አዲስ አባሎች ኢሜይላቸውን ማረጋገጥ አለባቸው</p>
                                            </div>
                                            <input
                                                type="checkbox"
                                                name="requireEmailVerification"
                                                checked={systemSettings.requireEmailVerification}
                                                onChange={handleSystemSettingsChange}
                                                className="h-4 w-4 text-teal-600 rounded focus:ring-teal-500 bg-gray-900 border-gray-600"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Security Settings */}
                            <div className="space-y-6">
                                <div>
                                    <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                                        <Shield className="w-5 h-5 mr-2" />
                                        ደህንነት
                                    </h3>

                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between p-4 bg-gray-900 rounded-lg">
                                            <div>
                                                <label className="text-sm font-medium text-gray-300">የሁለት-ደረጃ ማረጋገጫ</label>
                                                <p className="text-xs text-gray-500">ለተጨማሪ ደህንነት 2FA ያክሉ</p>
                                            </div>
                                            <input
                                                type="checkbox"
                                                name="twoFactorAuth"
                                                checked={systemSettings.twoFactorAuth}
                                                onChange={handleSystemSettingsChange}
                                                className="h-4 w-4 text-teal-600 rounded focus:ring-teal-500 bg-gray-900 border-gray-600"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-300 mb-2">
                                                የስልጠና ጊዜ መቆጣጠሪያ (ደቂቃዎች)
                                            </label>
                                            <input
                                                type="number"
                                                name="sessionTimeout"
                                                value={systemSettings.sessionTimeout}
                                                onChange={handleSystemSettingsChange}
                                                min="5"
                                                max="240"
                                                className="w-full px-3 py-2 border border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-gray-900 text-white"
                                            />
                                            <p className="text-xs text-gray-500 mt-1">
                                                ከዚህ ጊዜ በኋላ ተጠቃሚዎች በራስ-ሰር ይወገዳሉ
                                            </p>
                                        </div>

                                        <div className="p-4 bg-red-900/20 border border-red-800/30 rounded-lg">
                                            <h4 className="text-sm font-medium text-red-400 mb-2">ማስጠንቀቂያ</h4>
                                            <p className="text-xs text-red-500">
                                                የስርዓት ቅንብሮችን ለመለወጥ አስተዋይ ይሁኑ። የተሳሳቱ ለውጦች ስርዓቱን ሊያበላሹ ይችላሉ።
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                                        <Info className="w-5 h-5 mr-2" />
                                        ስርዓት መረጃ
                                    </h3>

                                    <div className="space-y-3 p-4 bg-gray-900 rounded-lg">
                                        <div className="flex justify-between">
                                            <span className="text-sm text-gray-400">የስርዓት ስሪት</span>
                                            <span className="text-sm font-medium text-gray-300">1.0.0</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-sm text-gray-400">የመጨረሻ አፈናወት</span>
                                            <span className="text-sm font-medium text-gray-300">2024-01-15</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-sm text-gray-400">Firebase Project</span>
                                            <span className="text-sm font-medium text-gray-300">gym-ce94f</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-sm text-gray-400">ተጠቃሚዎች</span>
                                            <span className="text-sm font-medium text-gray-300">1 ንቁ</span>
                                        </div>
                                    </div>

                                    <div className="mt-4 p-4 bg-blue-900/20 border border-blue-800/30 rounded-lg">
                                        <h4 className="text-sm font-medium text-blue-400 mb-1">የድጋፍ መረጃ</h4>
                                        <p className="text-xs text-blue-500">
                                            ችግር ካጋጠመዎት፡ support@gym-center.et
                                        </p>
                                        <p className="text-xs text-blue-500 mt-1">
                                            ስልክ፡ +251 911 234 567
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="mt-8 pt-6 border-t border-gray-700 flex justify-end">
                            <button
                                onClick={saveSystemSettings}
                                className="px-6 py-2 bg-teal-600 text-white font-medium rounded-lg hover:bg-teal-700 flex items-center"
                            >
                                <Save className="w-4 h-4 mr-2" />
                                ቅንብሮችን አስቀምጥ
                            </button>
                        </div>
                    </div>
                )}

                {/* Account Management Tab */}
                {activeTab === 'account' && (
                    <div className="bg-gray-800 rounded-xl border border-gray-700 p-6">
                        <div className="mb-6">
                            <h2 className="text-xl font-bold text-white">የሂሳብ አስተዳደር</h2>
                            <p className="text-gray-400 mt-1">የግል መረጃዎን እና የይለፍ ቃልዎን ያስተካክሉ</p>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            {/* Profile Information */}
                            <div className="space-y-6">
                                <div>
                                    <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                                        <User className="w-5 h-5 mr-2" />
                                        የግል መረጃ
                                    </h3>

                                    <div className="space-y-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-300 mb-1">ሙሉ ስም</label>
                                            <input
                                                type="text"
                                                name="displayName"
                                                value={accountData.displayName}
                                                onChange={handleAccountDataChange}
                                                className="w-full px-3 py-2 border border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-gray-900 text-white"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-300 mb-1">ኢሜይል</label>
                                            <input
                                                type="email"
                                                name="email"
                                                value={accountData.email}
                                                onChange={handleAccountDataChange}
                                                className="w-full px-3 py-2 border border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-gray-900 text-white"
                                                disabled
                                            />
                                            <p className="text-xs text-gray-500 mt-1">ኢሜይል ለመለወጥ የድጋፍ እገዛ ያግኙ</p>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-300 mb-1">ስልክ ቁጥር</label>
                                            <input
                                                type="tel"
                                                name="phone"
                                                value={accountData.phone}
                                                onChange={handleAccountDataChange}
                                                className="w-full px-3 py-2 border border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-gray-900 text-white"
                                            />
                                        </div>

                                        <div className="p-4 bg-gray-900 rounded-lg">
                                            <h4 className="text-sm font-medium text-gray-300 mb-2">የሂሳብ ሁኔታ</h4>
                                            <div className="space-y-1">
                                                <div className="flex justify-between text-sm">
                                                    <span className="text-gray-400">የተፈጠረው</span>
                                                    <span className="font-medium text-gray-300">
                                                        {user?.metadata?.creationTime ?
                                                            new Date(user.metadata.creationTime).toLocaleDateString('am-ET') :
                                                            'ማይታወቅ'}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between text-sm">
                                                    <span className="text-gray-400">የመጨረሻ ግብአት</span>
                                                    <span className="font-medium text-gray-300">
                                                        {user?.metadata?.lastSignInTime ?
                                                            new Date(user.metadata.lastSignInTime).toLocaleString('am-ET') :
                                                            'ማይታወቅ'}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between text-sm">
                                                    <span className="text-gray-400">የሂሳብ ዓይነት</span>
                                                    <span className="font-medium text-gray-300">አስተዳዳሪ</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Password Change */}
                            <div className="space-y-6">
                                <div>
                                    <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                                        <Lock className="w-5 h-5 mr-2" />
                                        የይለፍ ቃል ለውጥ
                                    </h3>

                                    <div className="space-y-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-300 mb-1">የአሁኑ የይለፍ ቃል</label>
                                            <div className="relative">
                                                <input
                                                    type={showPassword.current ? "text" : "password"}
                                                    name="currentPassword"
                                                    value={accountData.currentPassword}
                                                    onChange={handleAccountDataChange}
                                                    className="w-full px-3 py-2 border border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-gray-900 text-white"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowPassword(prev => ({ ...prev, current: !prev.current }))}
                                                    className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-300"
                                                >
                                                    {showPassword.current ? <EyeOff size={18} /> : <Eye size={18} />}
                                                </button>
                                            </div>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-300 mb-1">አዲስ የይለፍ ቃል</label>
                                            <div className="relative">
                                                <input
                                                    type={showPassword.new ? "text" : "password"}
                                                    name="newPassword"
                                                    value={accountData.newPassword}
                                                    onChange={handleAccountDataChange}
                                                    className="w-full px-3 py-2 border border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-gray-900 text-white"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowPassword(prev => ({ ...prev, new: !prev.new }))}
                                                    className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-300"
                                                >
                                                    {showPassword.new ? <EyeOff size={18} /> : <Eye size={18} />}
                                                </button>
                                            </div>
                                            <p className="text-xs text-gray-500 mt-1">
                                                ቢያንስ 8 ቁምፊዎች፣ ቁጥር እና ልዩ ቁምፊ ይኑረው
                                            </p>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-300 mb-1">አዲሱን የይለፍ ቃል ያረጋግጡ</label>
                                            <div className="relative">
                                                <input
                                                    type={showPassword.confirm ? "text" : "password"}
                                                    name="confirmPassword"
                                                    value={accountData.confirmPassword}
                                                    onChange={handleAccountDataChange}
                                                    className="w-full px-3 py-2 border border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-gray-900 text-white"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowPassword(prev => ({ ...prev, confirm: !prev.confirm }))}
                                                    className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-300"
                                                >
                                                    {showPassword.confirm ? <EyeOff size={18} /> : <Eye size={18} />}
                                                </button>
                                            </div>
                                        </div>

                                        <div className="p-4 bg-yellow-900/20 border border-yellow-800/30 rounded-lg">
                                            <h4 className="text-sm font-medium text-yellow-400 mb-1">የይለፍ ቃል ምክሮች</h4>
                                            <ul className="text-xs text-yellow-500 space-y-1">
                                                <li>• የረጅም እና ውስብስብ የይለፍ ቃል ይጠቀሙ</li>
                                                <li>• በየጊዜው የይለፍ ቃልዎን ይቀይሩ</li>
                                                <li>• የይለፍ ቃልዎን ከማንም አታካፍሉ</li>
                                            </ul>
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                                        <HelpCircle className="w-5 h-5 mr-2" />
                                        ሌሎች ድርጊቶች
                                    </h3>

                                    <div className="space-y-3">
                                        <button
                                            onClick={() => window.print()}
                                            className="w-full px-4 py-2 bg-gray-900 text-gray-300 border border-gray-700 rounded-lg hover:bg-gray-800 flex items-center justify-center"
                                        >
                                            <FileText className="w-4 h-4 mr-2" />
                                            የሂሳብ መረጃ አትም
                                        </button>

                                        <button
                                            onClick={() => {
                                                if (confirm('ከስርዓቱ መውጣት ይፈልጋሉ?')) {
                                                    auth.signOut();
                                                }
                                            }}
                                            className="w-full px-4 py-2 bg-red-900/20 text-red-400 border border-red-800/30 rounded-lg hover:bg-red-900/30 flex items-center justify-center"
                                        >
                                            <LogOut className="w-4 h-4 mr-2" />
                                            ከስርዓቱ ይውጡ
                                        </button>

                                        <button
                                            onClick={() => {
                                                if (confirm('ይህ የሂሳብ ሒሳብዎን ለዘላለም ያስወግደዋል። መቀጠል ይፈልጋሉ?')) {
                                                    // Account deletion logic
                                                    setSuccess('የሂሳብ ማስወገድ ጥያቄ ቀርቧል');
                                                }
                                            }}
                                            className="w-full px-4 py-2 bg-red-600 text-white border border-red-700 rounded-lg hover:bg-red-700 flex items-center justify-center"
                                        >
                                            <Trash2 className="w-4 h-4 mr-2" />
                                            ሂሳብ ሰርዝ
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="mt-8 pt-6 border-t border-gray-700 flex justify-between">
                            <button
                                onClick={() => {
                                    // Clear password fields
                                    setAccountData(prev => ({
                                        ...prev,
                                        currentPassword: '',
                                        newPassword: '',
                                        confirmPassword: ''
                                    }));
                                    setShowPassword({ current: false, new: false, confirm: false });
                                }}
                                className="px-4 py-2 text-gray-300 border border-gray-600 rounded-lg hover:bg-gray-700"
                            >
                                አጽዳ
                            </button>
                            <button
                                onClick={updateAccount}
                                className="px-6 py-2 bg-teal-600 text-white font-medium rounded-lg hover:bg-teal-700 flex items-center"
                            >
                                <Save className="w-4 h-4 mr-2" />
                                ለውጦችን አስቀምጥ
                            </button>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default SettingsPage;