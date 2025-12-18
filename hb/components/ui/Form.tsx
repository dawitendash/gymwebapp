"use client";

import React, { ReactNode } from 'react';

const cn = (...classes: (string | undefined | null | false)[]) => {
    return classes.filter(Boolean).join(' ');
};

export interface FormField {
    name: string;
    label?: string;
    required?: boolean;
    children: ReactNode;
}

export interface FormProps {
    title?: string;
    description?: string;
    fields: FormField[];
    onSubmit?: (e: React.FormEvent) => void;
    submitText?: string;
    cancelText?: string;
    onCancel?: () => void;
    loading?: boolean;
    className?: string;
    submitButtonClassName?: string;
    cancelButtonClassName?: string;
}

export function Form({
    title,
    description,
    fields,
    onSubmit,
    submitText = "Submit",
    cancelText,
    onCancel,
    loading = false,
    className,
    submitButtonClassName,
    cancelButtonClassName,
}: FormProps) {
    return (
        <form onSubmit={onSubmit} className={cn("space-y-6", className)}>
            {title && (
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
                    {description && (
                        <p className="mt-1 text-sm text-gray-600">{description}</p>
                    )}
                </div>
            )}

            <div className="space-y-4">
                {fields.map((field, index) => (
                    <div key={field.name} className="space-y-1">
                        {field.label && (
                            <label className="block text-sm font-medium text-gray-700">
                                {field.label}
                                {field.required && <span className="text-red-500 ml-1">*</span>}
                            </label>
                        )}
                        {field.children}
                    </div>
                ))}
            </div>

            <div className="flex justify-end space-x-3">
                {onCancel && (
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={loading}
                        className={cn(
                            "px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed",
                            cancelButtonClassName
                        )}
                    >
                        {cancelText}
                    </button>
                )}
                <button
                    type="submit"
                    disabled={loading}
                    className={cn(
                        "px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed",
                        submitButtonClassName
                    )}
                >
                    {loading ? (
                        <div className="flex items-center">
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                            Loading...
                        </div>
                    ) : (
                        submitText
                    )}
                </button>
            </div>
        </form>
    );
}

export interface FormSectionProps {
    title?: string;
    description?: string;
    children: ReactNode;
    className?: string;
}

export function FormSection({ title, description, children, className }: FormSectionProps) {
    return (
        <div className={cn("space-y-4", className)}>
            {title && (
                <div>
                    <h3 className="text-lg font-medium text-gray-900">{title}</h3>
                    {description && (
                        <p className="mt-1 text-sm text-gray-600">{description}</p>
                    )}
                </div>
            )}
            {children}
        </div>
    );
}


