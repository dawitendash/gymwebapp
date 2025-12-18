# Reusable Components

This directory contains reusable UI components for your Next.js project.

## Available Components

### 1. Input Component
A flexible input field with support for labels, error states, helper text, and icons.

```tsx
import { Input } from '@/components/ui';

<Input
  label="Email"
  type="email"
  placeholder="Enter your email"
  startIcon={<Mail className="h-4 w-4" />}
  error="Invalid email format"
  helperText="We'll never share your email"
/>
```

**Props:**
- `label?: string` - Label text
- `error?: string` - Error message
- `helperText?: string` - Helper text shown below input
- `startIcon?: React.ReactNode` - Icon on the left side
- `endIcon?: React.ReactNode` - Icon on the right side
- Extends all standard HTML input attributes

### 2. Textarea Component
A textarea field with label, error, and helper text support.

```tsx
import { Textarea } from '@/components/ui';

<Textarea
  label="Message"
  placeholder="Enter your message"
  rows={4}
  error="Message is required"
  helperText="Maximum 500 characters"
/>
```

**Props:**
- `label?: string` - Label text
- `error?: string` - Error message
- `helperText?: string` - Helper text shown below textarea
- Extends all standard HTML textarea attributes

### 3. Table Component
A flexible table component with customizable columns and rendering.

```tsx
import { Table } from '@/components/ui';

<Table
  columns={[
    { key: 'name', title: 'Name' },
    { key: 'email', title: 'Email' },
    {
      key: 'status',
      title: 'Status',
      render: (value) => <Badge>{value}</Badge>
    }
  ]}
  data={users}
  striped
  hover
/>
```

**Props:**
- `columns: TableColumn[]` - Array of column definitions
- `data: T[]` - Array of data objects
- `striped?: boolean` - Add striped rows (default: true)
- `hover?: boolean` - Add hover effect (default: true)
- `loading?: boolean` - Show loading state
- `emptyMessage?: string` - Message when no data

### 4. Form Component
A complete form wrapper with field management and submission handling.

```tsx
import { Form, Input, Textarea } from '@/components/ui';

<Form
  title="Contact Form"
  description="Get in touch with us"
  fields={[
    {
      name: 'name',
      label: 'Name',
      required: true,
      children: <Input placeholder="Enter your name" />
    },
    {
      name: 'message',
      label: 'Message',
      required: true,
      children: <Textarea placeholder="Your message" />
    }
  ]}
  onSubmit={handleSubmit}
  submitText="Send"
  cancelText="Cancel"
  onCancel={handleCancel}
/>
```

**Props:**
- `title?: string` - Form title
- `description?: string` - Form description
- `fields: FormField[]` - Array of form fields
- `onSubmit?: (e: FormEvent) => void` - Submit handler
- `submitText?: string` - Submit button text
- `cancelText?: string` - Cancel button text
- `onCancel?: () => void` - Cancel handler
- `loading?: boolean` - Loading state

## Usage

### Import Components
```tsx
// Import individual components
import { Input, Textarea, Table, Form } from '@/components/ui';

// Or import all
import * as UI from '@/components/ui';
```

### Styling
All components use Tailwind CSS and can be customized with the `className` prop. They also support the `cn()` utility function for conditional styling.

### TypeScript Support
All components include full TypeScript support with proper type definitions.

## Examples

See `/components/examples/ExampleUsage.tsx` for comprehensive usage examples of all components.
