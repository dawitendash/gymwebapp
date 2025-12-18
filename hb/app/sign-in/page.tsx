"use client";

import { app } from "@/lib/firebase";
import { getAuth, signInWithEmailAndPassword } from "firebase/auth";
import { Dumbbell, LogIn } from 'lucide-react';
import { useRouter } from "next/navigation";
import { useState } from 'react';

const SignInPage = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isSigningIn, setIsSigningIn] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const router = useRouter();

    const handleSignIn = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSigningIn(true);
        setError(null);

        try {
            const auth = getAuth(app);

            // For demo purposes, accept the default credentials
            if (email === 'admin@gymhouse.com' && password === 'admin123') {
                // Set a mock user session
                localStorage.setItem('gym-user', JSON.stringify({ email: 'admin@gymhouse.com', uid: 'demo-user' }));
                // Redirect to dashboard
                router.push('/dashboard');
                return;
            }

            await signInWithEmailAndPassword(auth, email, password);
            router.push('/dashboard');
        } catch (error: any) {
            console.error("Sign-in error:", error);
            let errorMessage = "Failed to sign in";

            if (error.code === 'auth/user-not-found') {
                errorMessage = "User not found. Use admin@gymhouse.com";
            } else if (error.code === 'auth/wrong-password') {
                errorMessage = "Wrong password. Use admin123";
            } else if (error.code === 'auth/invalid-email') {
                errorMessage = "Invalid email format";
            } else if (error.code === 'auth/too-many-requests') {
                errorMessage = "Too many failed attempts. Try again later";
            } else if (error.message) {
                errorMessage = error.message;
            }

            setError(errorMessage);
        } finally {
            setIsSigningIn(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white px-4">
            <div className="w-full max-w-md bg-gray-800 rounded-2xl shadow-xl p-8">
                <div className="text-center mb-8">
                    <div className="bg-teal-500 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Dumbbell className="w-8 h-8 text-white" />
                    </div>
                    <h1 className="text-2xl font-bold text-teal-400 mb-2">Gym House</h1>
                    <p className="text-gray-400">Sign in to access your dashboard</p>
                </div>

                <form onSubmit={handleSignIn} className="space-y-5">
                    <div>
                        <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-2">
                            Email
                        </label>
                        <input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full px-4 py-3 rounded-lg bg-gray-700 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent text-white placeholder-gray-400"
                            placeholder="admin@gymhouse.com"
                            required
                        />
                    </div>
                    <div>
                        <label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-2">
                            Password
                        </label>
                        <input
                            id="password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-4 py-3 rounded-lg bg-gray-700 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent text-white placeholder-gray-400"
                            placeholder="••••••••"
                            required
                        />
                    </div>

                    {error && (
                        <div className="bg-red-900/50 border border-red-700 text-red-200 px-4 py-3 rounded-lg text-sm">
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={isSigningIn}
                        className="w-full mt-2 bg-teal-500 hover:bg-teal-600 disabled:bg-teal-700 text-white font-semibold py-3 rounded-lg transition duration-200 flex items-center justify-center gap-2"
                    >
                        {isSigningIn ? (
                            <>
                                <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white"></div>
                                Signing in...
                            </>
                        ) : (
                            <>
                                <LogIn className="w-4 h-4" />
                                Sign In
                            </>
                        )}
                    </button>
                </form>

                <div className="mt-6 text-center text-sm text-gray-400">
                    <p>Default credentials:</p>
                    <p>Email: admin@gymhouse.com</p>
                    <p>Password: admin123</p>
                </div>

                <p className="mt-6 text-xs text-center text-gray-400">
                    © 2024 Habib Belay Gym House
                </p>
            </div>
        </div>
    );
};

export default SignInPage;
