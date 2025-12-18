"use client";

import { Mail, Phone, User } from 'lucide-react';
import React, { useState } from 'react';
import { Form, Input, Table, Textarea } from '../ui';

// Example data for table
interface User {
    id: number;
    name: string;
    email: string;
    role: string;
    status: 'active' | 'inactive';
}

const exampleUsers: User[] = [
    { id: 1, name: 'John Doe', email: 'john@example.com', role: 'Admin', status: 'active' },
    { id: 2, name: 'Jane Smith', email: 'jane@example.com', role: 'User', status: 'active' },
    { id: 3, name: 'Bob Johnson', email: 'bob@example.com', role: 'User', status: 'inactive' },
];

export default function ExampleUsage() {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        message: '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        console.log('Form submitted:', formData);
    };

    const handleInputChange = (field: string, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    return (
        <div className="p-8 space-y-8 max-w-4xl mx-auto">
            <h1 className="text-3xl font-bold text-gray-900 mb-8">Component Examples</h1>

            {/* Input Examples */}
            <section>
                <h2 className="text-xl font-semibold text-gray-800 mb-4">Input Components</h2>
                <div className="space-y-4">
                    <Input
                        label="Name"
                        placeholder="Enter your name"
                        value={formData.name}
                        onChange={(e) => handleInputChange('name', e.target.value)}
                        startIcon={<User className="h-4 w-4 text-gray-400" />}
                    />

                    <Input
                        label="Email"
                        type="email"
                        placeholder="Enter your email"
                        value={formData.email}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                        startIcon={<Mail className="h-4 w-4 text-gray-400" />}
                        helperText="We'll never share your email with anyone else."
                    />

                    <Input
                        label="Phone"
                        type="tel"
                        placeholder="Enter your phone number"
                        startIcon={<Phone className="h-4 w-4 text-gray-400" />}
                    />

                    <Input
                        label="Password"
                        type="password"
                        placeholder="Enter your password"
                        error="Password must be at least 8 characters"
                    />
                </div>
            </section>

            {/* Textarea Examples */}
            <section>
                <h2 className="text-xl font-semibold text-gray-800 mb-4">Textarea Component</h2>
                <div className="space-y-4">
                    <Textarea
                        label="Message"
                        placeholder="Enter your message here..."
                        value={formData.message}
                        onChange={(e) => handleInputChange('message', e.target.value)}
                        rows={4}
                        helperText="Maximum 500 characters"
                    />
                </div>
            </section>

            {/* Table Examples */}
            <section>
                <h2 className="text-xl font-semibold text-gray-800 mb-4">Table Component</h2>
                <Table
                    columns={[
                        {
                            key: 'id',
                            title: 'ID',
                            className: 'font-medium',
                        },
                        {
                            key: 'name',
                            title: 'Name',
                            render: (value: string, record: User) => (
                                <div className="flex items-center">
                                    <div className="h-8 w-8 rounded-full bg-gray-200 flex items-center justify-center mr-3">
                                        <span className="text-xs font-medium">{value.charAt(0)}</span>
                                    </div>
                                    {value}
                                </div>
                            ),
                        },
                        {
                            key: 'email',
                            title: 'Email',
                        },
                        {
                            key: 'role',
                            title: 'Role',
                        },
                        {
                            key: 'status',
                            title: 'Status',
                            render: (value: 'active' | 'inactive') => (
                                <span
                                    className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${value === 'active'
                                            ? 'bg-green-100 text-green-800'
                                            : 'bg-red-100 text-red-800'
                                        }`}
                                >
                                    {value}
                                </span>
                            ),
                        },
                    ]}
                    data={exampleUsers}
                    striped
                    hover
                />
            </section>

            {/* Form Examples */}
            <section>
                <h2 className="text-xl font-semibold text-gray-800 mb-4">Form Component</h2>
                <Form
                    title="Contact Form"
                    description="Fill out the form below to get in touch with us."
                    fields={[
                        {
                            name: 'name',
                            label: 'Full Name',
                            required: true,
                            children: (
                                <Input
                                    placeholder="Enter your full name"
                                    value={formData.name}
                                    onChange={(e) => handleInputChange('name', e.target.value)}
                                />
                            ),
                        },
                        {
                            name: 'email',
                            label: 'Email Address',
                            required: true,
                            children: (
                                <Input
                                    type="email"
                                    placeholder="Enter your email"
                                    value={formData.email}
                                    onChange={(e) => handleInputChange('email', e.target.value)}
                                />
                            ),
                        },
                        {
                            name: 'message',
                            label: 'Message',
                            required: true,
                            children: (
                                <Textarea
                                    placeholder="Enter your message"
                                    value={formData.message}
                                    onChange={(e) => handleInputChange('message', e.target.value)}
                                    rows={4}
                                />
                            ),
                        },
                    ]}
                    onSubmit={handleSubmit}
                    submitText="Send Message"
                    cancelText="Cancel"
                    onCancel={() => setFormData({ name: '', email: '', message: '' })}
                />
            </section>
        </div>
    );
}
