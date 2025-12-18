"use client";

import React from 'react';

export interface TableColumn<T = any> {
    key: keyof T;
    title: string;
    className?: string;
    render?: (value: any, record: T, index: number) => React.ReactNode;
}

export interface TableProps<T = any> {
    columns: TableColumn<T>[];
    data: T[];
    className?: string;
    headerClassName?: string;
    rowClassName?: string | ((record: T, index: number) => string);
    emptyMessage?: string;
    loading?: boolean;
    striped?: boolean;
    hover?: boolean;
}

function Table<T extends Record<string, any>>({
    columns,
    data,
    className,
    headerClassName,
    rowClassName,
    emptyMessage = "No data available",
    loading = false,
    striped = true,
    hover = true,
}: TableProps<T>) {
    const cn = (...classes: (string | undefined | null | false)[]) => {
        return classes.filter(Boolean).join(' ');
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    if (!data || data.length === 0) {
        return (
            <div className="text-center py-8 text-gray-500">
                {emptyMessage}
            </div>
        );
    }

    return (
        <div className="overflow-x-auto">
            <table className={cn("min-w-full divide-y divide-gray-200", className)}>
                <thead className={cn("bg-gray-50", headerClassName)}>
                    <tr>
                        {columns.map((column, index) => (
                            <th
                                key={index}
                                scope="col"
                                className={cn(
                                    "px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider",
                                    column.className
                                )}
                            >
                                {column.title}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody className={cn("bg-white divide-y divide-gray-200")}>
                    {data.map((record, rowIndex) => (
                        <tr
                            key={rowIndex}
                            className={cn(
                                striped && rowIndex % 2 === 1 && "bg-gray-50",
                                hover && "hover:bg-gray-100",
                                typeof rowClassName === 'function' ? rowClassName(record, rowIndex) : rowClassName
                            )}
                        >
                            {columns.map((column, colIndex) => (
                                <td
                                    key={colIndex}
                                    className={cn(
                                        "px-6 py-4 whitespace-nowrap text-sm text-gray-900",
                                        column.className
                                    )}
                                >
                                    {column.render
                                        ? column.render(record[column.key], record, rowIndex)
                                        : record[column.key]}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export { Table };

