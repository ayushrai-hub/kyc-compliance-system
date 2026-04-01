# Design System Documentation

## Overview

The KYC Compliance System features a modern, accessible, and consistent design system built with React, TypeScript, and Tailwind CSS. The design system emphasizes clarity, efficiency, and user experience while maintaining professional aesthetics suitable for enterprise compliance software.

## Design Principles

### 1. Clarity First
- Information hierarchy is clear and intuitive
- Complex data is presented in digestible formats
- Actions and navigation are predictable
- Error states provide clear guidance

### 2. Efficiency
- Minimize clicks to complete common tasks
- Keyboard shortcuts for power users
- Batch operations where possible
- Real-time feedback on actions

### 3. Accessibility
- WCAG 2.1 AA compliance
- Keyboard navigation support
- Screen reader compatibility
- High contrast mode support

### 4. Consistency
- Unified component library
- Consistent spacing and typography
- Predictable interaction patterns
- Standardized iconography

## Color System

### Primary Palette

```css
/* Primary Colors */
--color-primary-50: #eff6ff;
--color-primary-100: #dbeafe;
--color-primary-200: #bfdbfe;
--color-primary-300: #93c5fd;
--color-primary-400: #60a5fa;
--color-primary-500: #3b82f6;  /* Main Primary */
--color-primary-600: #2563eb;
--color-primary-700: #1d4ed8;
--color-primary-800: #1e40af;
--color-primary-900: #1e3a8a;

/* Neutral Colors */
--color-neutral-50: #fafafa;
--color-neutral-100: #f5f5f5;
--color-neutral-200: #e5e5e5;
--color-neutral-300: #d4d4d4;
--color-neutral-400: #a3a3a3;
--color-neutral-500: #737373;
--color-neutral-600: #525252;
--color-neutral-700: #404040;
--color-neutral-800: #262626;
--color-neutral-900: #171717;

/* Semantic Colors */
--color-success: #10b981;
--color-warning: #f59e0b;
--color-error: #ef4444;
--color-info: #3b82f6;
```

### Color Usage Guidelines

#### Primary Actions
```css
.btn-primary {
  background-color: var(--color-primary-500);
  color: white;
}

.btn-primary:hover {
  background-color: var(--color-primary-600);
}

.btn-primary:active {
  background-color: var(--color-primary-700);
}
```

#### Status Indicators
```css
.status-pending {
  background-color: var(--color-warning);
  color: white;
}

.status-processing {
  background-color: var(--color-info);
  color: white;
}

.status-completed {
  background-color: var(--color-success);
  color: white;
}

.status-error {
  background-color: var(--color-error);
  color: white;
}
```

#### Backgrounds
```css
.bg-page {
  background-color: var(--color-neutral-50);
}

.bg-card {
  background-color: white;
}

.bg-sidebar {
  background-color: var(--color-neutral-900);
}

.bg-header {
  background-color: white;
}
```

## Typography

### Font Family

```css
/* Primary Font */
--font-sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;

/* Monospace Font */
--font-mono: 'Fira Code', 'Consolas', 'Monaco', monospace;
```

### Type Scale

```css
/* Display */
.text-display-xl {
  font-size: 3.75rem;
  font-weight: 700;
  line-height: 1.1;
  letter-spacing: -0.02em;
}

.text-display-lg {
  font-size: 3rem;
  font-weight: 700;
  line-height: 1.1;
  letter-spacing: -0.02em;
}

/* Headings */
.text-heading-xl {
  font-size: 2.25rem;
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: -0.01em;
}

.text-heading-lg {
  font-size: 1.875rem;
  font-weight: 600;
  line-height: 1.2;
}

.text-heading {
  font-size: 1.5rem;
  font-weight: 600;
  line-height: 1.3;
}

.text-heading-sm {
  font-size: 1.25rem;
  font-weight: 600;
  line-height: 1.3;
}

/* Body */
.text-body-lg {
  font-size: 1.125rem;
  font-weight: 400;
  line-height: 1.5;
}

.text-body {
  font-size: 1rem;
  font-weight: 400;
  line-height: 1.5;
}

.text-body-sm {
  font-size: 0.875rem;
  font-weight: 400;
  line-height: 1.5;
}

.text-body-xs {
  font-size: 0.75rem;
  font-weight: 400;
  line-height: 1.4;
}

/* Monospace */
.text-mono {
  font-family: var(--font-mono);
  font-size: 0.875rem;
  line-height: 1.5;
}
```

### Typography Usage

#### Page Titles
```tsx
<h1 className="text-display-lg text-neutral-900">
  KYC Compliance Dashboard
</h1>
```

#### Section Headers
```tsx
<h2 className="text-heading-xl text-neutral-900">
  Document Processing
</h2>
```

#### Card Titles
```tsx
<h3 className="text-heading text-neutral-900">
  Recent Documents
</h3>
```

#### Body Text
```tsx
<p className="text-body text-neutral-700">
  Upload your KYC documents for verification.
</p>
```

#### Captions & Labels
```tsx
<span className="text-body-sm text-neutral-500">
  Last updated: 2 hours ago
</span>
```

## Spacing System

### Base Scale

```css
/* Spacing Scale (based on 4px grid) */
--spacing-0: 0;
--spacing-1: 0.25rem;   /* 4px */
--spacing-2: 0.5rem;    /* 8px */
--spacing-3: 0.75rem;   /* 12px */
--spacing-4: 1rem;      /* 16px */
--spacing-5: 1.25rem;   /* 20px */
--spacing-6: 1.5rem;    /* 24px */
--spacing-8: 2rem;      /* 32px */
--spacing-10: 2.5rem;   /* 40px */
--spacing-12: 3rem;     /* 48px */
--spacing-16: 4rem;     /* 64px */
--spacing-20: 5rem;     /* 80px */
--spacing-24: 6rem;     /* 96px */
```

### Layout Spacing

```css
/* Container Padding */
.container-padding {
  padding-left: var(--spacing-6);
  padding-right: var(--spacing-6);
}

@media (min-width: 768px) {
  .container-padding {
    padding-left: var(--spacing-8);
    padding-right: var(--spacing-8);
  }
}

/* Card Padding */
.card-padding {
  padding: var(--spacing-6);
}

/* Section Spacing */
.section-spacing {
  margin-bottom: var(--spacing-12);
}

/* Component Spacing */
.component-spacing {
  margin-bottom: var(--spacing-6);
}
```

## Component Library

### Buttons

#### Primary Button
```tsx
interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
  children: React.ReactNode;
  onClick?: () => void;
}

const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  icon,
  children,
  onClick
}) => {
  return (
    <button
      className={`
        btn btn-${variant} btn-${size}
        ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        ${loading ? 'pointer-events-none' : ''}
      `}
      disabled={disabled || loading}
      onClick={onClick}
    >
      {loading ? (
        <LoadingSpinner size={size} />
      ) : (
        <>
          {icon && <span className="btn-icon">{icon}</span>}
          {children}
        </>
      )}
    </button>
  );
};
```

#### Button Variants
```css
.btn-primary {
  @apply bg-primary-500 text-white font-medium rounded-lg;
  @apply hover:bg-primary-600 active:bg-primary-700;
  @apply focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2;
  @apply transition-colors duration-200;
}

.btn-secondary {
  @apply bg-neutral-200 text-neutral-900 font-medium rounded-lg;
  @apply hover:bg-neutral-300 active:bg-neutral-400;
  @apply focus:outline-none focus:ring-2 focus:ring-neutral-500 focus:ring-offset-2;
  @apply transition-colors duration-200;
}

.btn-outline {
  @apply bg-transparent border-2 border-primary-500 text-primary-500 font-medium rounded-lg;
  @apply hover:bg-primary-50 active:bg-primary-100;
  @apply focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2;
  @apply transition-colors duration-200;
}

.btn-ghost {
  @apply bg-transparent text-neutral-700 font-medium rounded-lg;
  @apply hover:bg-neutral-100 active:bg-neutral-200;
  @apply focus:outline-none focus:ring-2 focus:ring-neutral-500 focus:ring-offset-2;
  @apply transition-colors duration-200;
}
```

#### Button Sizes
```css
.btn-sm {
  @apply px-3 py-1.5 text-sm;
}

.btn-md {
  @apply px-4 py-2 text-base;
}

.btn-lg {
  @apply px-6 py-3 text-lg;
}
```

### Form Elements

#### Input Field
```tsx
interface InputProps {
  label?: string;
  error?: string;
  hint?: string;
  icon?: React.ReactNode;
  disabled?: boolean;
  required?: boolean;
  type?: 'text' | 'email' | 'password' | 'number' | 'search';
  placeholder?: string;
  value?: string;
  onChange?: (value: string) => void;
}

const Input: React.FC<InputProps> = ({
  label,
  error,
  hint,
  icon,
  disabled = false,
  required = false,
  type = 'text',
  placeholder,
  value,
  onChange
}) => {
  return (
    <div className="form-group">
      {label && (
        <label className="form-label">
          {label}
          {required && <span className="text-error">*</span>}
        </label>
      )}
      
      <div className={`input-wrapper ${icon ? 'has-icon' : ''}`}>
        {icon && <span className="input-icon">{icon}</span>}
        <input
          type={type}
          className={`input ${error ? 'input-error' : ''} ${disabled ? 'input-disabled' : ''}`}
          placeholder={placeholder}
          value={value}
          disabled={disabled}
          onChange={(e) => onChange?.(e.target.value)}
        />
      </div>
      
      {error && <p className="form-error">{error}</p>}
      {hint && !error && <p className="form-hint">{hint}</p>}
    </div>
  );
};
```

#### Input Styles
```css
.form-group {
  @apply mb-4;
}

.form-label {
  @apply block text-body-sm font-medium text-neutral-700 mb-2;
}

.input-wrapper {
  @apply relative;
}

.input {
  @apply w-full px-4 py-2 border border-neutral-300 rounded-lg;
  @apply text-body text-neutral-900 placeholder-neutral-400;
  @apply focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent;
  @apply transition-all duration-200;
}

.input.has-icon {
  @apply pl-10;
}

.input-icon {
  @apply absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400;
}

.input-error {
  @apply border-error focus:ring-error;
}

.input-disabled {
  @apply bg-neutral-100 cursor-not-allowed opacity-60;
}

.form-error {
  @apply mt-1 text-body-sm text-error;
}

.form-hint {
  @apply mt-1 text-body-sm text-neutral-500;
}
```

#### Select Dropdown
```tsx
interface SelectProps {
  label?: string;
  options: Array<{ value: string; label: string }>;
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
}

const Select: React.FC<SelectProps> = ({
  label,
  options,
  value,
  onChange,
  placeholder = 'Select an option',
  error,
  disabled = false
}) => {
  return (
    <div className="form-group">
      {label && <label className="form-label">{label}</label>}
      
      <div className="select-wrapper">
        <select
          className={`select ${error ? 'select-error' : ''} ${disabled ? 'select-disabled' : ''}`}
          value={value}
          disabled={disabled}
          onChange={(e) => onChange?.(e.target.value)}
        >
          <option value="" disabled>
            {placeholder}
          </option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        
        <ChevronDownIcon className="select-icon" />
      </div>
      
      {error && <p className="form-error">{error}</p>}
    </div>
  );
};
```

### Cards

#### Basic Card
```tsx
interface CardProps {
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

const Card: React.FC<CardProps> = ({
  title,
  subtitle,
  actions,
  children,
  className
}) => {
  return (
    <div className={`card ${className}`}>
      {(title || actions) && (
        <div className="card-header">
          <div className="card-header-content">
            {title && <h3 className="card-title">{title}</h3>}
            {subtitle && <p className="card-subtitle">{subtitle}</p>}
          </div>
          {actions && <div className="card-actions">{actions}</div>}
        </div>
      )}
      
      <div className="card-body">
        {children}
      </div>
    </div>
  );
};
```

#### Card Styles
```css
.card {
  @apply bg-white rounded-xl shadow-sm border border-neutral-200;
  @apply overflow-hidden;
}

.card-header {
  @apply px-6 py-4 border-b border-neutral-200;
  @apply flex items-center justify-between;
}

.card-title {
  @apply text-heading-sm font-semibold text-neutral-900;
}

.card-subtitle {
  @apply text-body-sm text-neutral-500 mt-1;
}

.card-actions {
  @apply flex items-center gap-2;
}

.card-body {
  @apply px-6 py-4;
}
```

### Data Display

#### Table
```tsx
interface TableProps {
  columns: ColumnDef[];
  data: any[];
  onRowClick?: (row: any) => void;
  loading?: boolean;
  emptyMessage?: string;
}

const Table: React.FC<TableProps> = ({
  columns,
  data,
  onRowClick,
  loading = false,
  emptyMessage = 'No data available'
}) => {
  return (
    <div className="table-container">
      <table className="table">
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key} className="table-header">
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={columns.length} className="table-loading">
                <LoadingSpinner />
              </td>
            </tr>
          ) : data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="table-empty">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((row, rowIndex) => (
              <tr 
                key={rowIndex} 
                className={`table-row ${onRowClick ? 'cursor-pointer hover:bg-neutral-50' : ''}`}
                onClick={() => onRowClick?.(row)}
              >
                {columns.map((column) => (
                  <td key={column.key} className="table-cell">
                    {column.render ? column.render(row[column.key], row) : row[column.key]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};
```

#### Table Styles
```css
.table-container {
  @apply overflow-x-auto;
}

.table {
  @apply w-full border-collapse;
}

.table-header {
  @apply px-4 py-3 text-left text-body-sm font-semibold text-neutral-700;
  @apply border-b border-neutral-200 bg-neutral-50;
}

.table-row {
  @apply border-b border-neutral-100 transition-colors;
}

.table-row:hover {
  @apply bg-neutral-50;
}

.table-cell {
  @apply px-4 py-3 text-body text-neutral-900;
}

.table-loading,
.table-empty {
  @apply px-4 py-8 text-center text-neutral-500;
}
```

#### Status Badge
```tsx
interface BadgeProps {
  variant: 'success' | 'warning' | 'error' | 'info' | 'neutral';
  children: React.ReactNode;
  size?: 'sm' | 'md';
}

const Badge: React.FC<BadgeProps> = ({
  variant,
  children,
  size = 'md'
}) => {
  return (
    <span className={`badge badge-${variant} badge-${size}`}>
      {children}
    </span>
  );
};
```

#### Badge Styles
```css
.badge {
  @apply inline-flex items-center font-medium rounded-full;
}

.badge-sm {
  @apply px-2 py-0.5 text-xs;
}

.badge-md {
  @apply px-2.5 py-0.5 text-sm;
}

.badge-success {
  @apply bg-success/10 text-success;
}

.badge-warning {
  @apply bg-warning/10 text-warning;
}

.badge-error {
  @apply bg-error/10 text-error;
}

.badge-info {
  @apply bg-info/10 text-info;
}

.badge-neutral {
  @apply bg-neutral-100 text-neutral-700;
}
```

### Feedback Components

#### Alert
```tsx
interface AlertProps {
  variant: 'success' | 'warning' | 'error' | 'info';
  title?: string;
  children: React.ReactNode;
  onDismiss?: () => void;
}

const Alert: React.FC<AlertProps> = ({
  variant,
  title,
  children,
  onDismiss
}) => {
  return (
    <div className={`alert alert-${variant}`} role="alert">
      <div className="alert-content">
        {title && <h4 className="alert-title">{title}</h4>}
        <div className="alert-message">{children}</div>
      </div>
      
      {onDismiss && (
        <button className="alert-dismiss" onClick={onDismiss}>
          <CloseIcon />
        </button>
      )}
    </div>
  );
};
```

#### Alert Styles
```css
.alert {
  @apply rounded-lg p-4 flex items-start gap-3;
}

.alert-success {
  @apply bg-success/10 border border-success/20;
}

.alert-warning {
  @apply bg-warning/10 border border-warning/20;
}

.alert-error {
  @apply bg-error/10 border border-error/20;
}

.alert-info {
  @apply bg-info/10 border border-info/20;
}

.alert-title {
  @apply text-body font-semibold mb-1;
}

.alert-message {
  @apply text-body-sm;
}

.alert-dismiss {
  @apply ml-auto -mx-1.5 -my-1.5 p-1.5 rounded-lg;
  @apply hover:bg-neutral-100 transition-colors;
}
```

#### Modal
```tsx
interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  footer,
  size = 'md'
}) => {
  if (!isOpen) return null;
  
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div 
        className={`modal modal-${size}`} 
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2 className="modal-title">{title}</h2>
          <button className="modal-close" onClick={onClose}>
            <CloseIcon />
          </button>
        </div>
        
        <div className="modal-body">
          {children}
        </div>
        
        {footer && (
          <div className="modal-footer">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};
```

#### Modal Styles
```css
.modal-overlay {
  @apply fixed inset-0 bg-neutral-900/50 flex items-center justify-center;
  @apply z-50 p-4;
  @apply animate-fadeIn;
}

.modal {
  @apply bg-white rounded-xl shadow-xl w-full max-h-[90vh] overflow-hidden;
  @apply animate-slideUp;
}

.modal-sm { @apply max-w-md; }
.modal-md { @apply max-w-lg; }
.modal-lg { @apply max-w-2xl; }
.modal-xl { @apply max-w-4xl; }

.modal-header {
  @apply px-6 py-4 border-b border-neutral-200 flex items-center justify-between;
}

.modal-title {
  @apply text-heading font-semibold text-neutral-900;
}

.modal-close {
  @apply text-neutral-400 hover:text-neutral-600 transition-colors;
}

.modal-body {
  @apply px-6 py-4 overflow-y-auto;
}

.modal-footer {
  @apply px-6 py-4 border-t border-neutral-200 flex justify-end gap-3;
}
```

### Layout Components

#### Sidebar
```tsx
interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  navigation: NavigationItem[];
  user?: User;
}

const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onClose,
  navigation,
  user
}) => {
  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div className="sidebar-overlay" onClick={onClose} />
      )}
      
      <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-header">
          <Logo className="sidebar-logo" />
        </div>
        
        {user && (
          <div className="sidebar-user">
            <Avatar user={user} size="sm" />
            <div className="sidebar-user-info">
              <p className="sidebar-user-name">{user.name}</p>
              <p className="sidebar-user-role">{user.role}</p>
            </div>
          </div>
        )}
        
        <nav className="sidebar-nav">
          {navigation.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              icon={item.icon}
              active={item.active}
              onClick={item.onClick}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
};
```

#### Sidebar Styles
```css
.sidebar {
  @apply fixed left-0 top-0 h-full w-64 bg-neutral-900 text-white;
  @apply transform -translate-x-full transition-transform duration-300;
  @apply z-40 flex flex-col;
}

.sidebar-open {
  @apply translate-x-0;
}

@media (min-width: 1024px) {
  .sidebar {
    @apply translate-x-0;
  }
}

.sidebar-overlay {
  @apply fixed inset-0 bg-neutral-900/50 z-30 lg:hidden;
}

.sidebar-header {
  @apply p-4 border-b border-neutral-800;
}

.sidebar-user {
  @apply p-4 border-b border-neutral-800 flex items-center gap-3;
}

.sidebar-user-info {
  @apply flex-1 min-w-0;
}

.sidebar-user-name {
  @apply text-body font-medium truncate;
}

.sidebar-user-role {
  @apply text-body-sm text-neutral-400 truncate;
}

.sidebar-nav {
  @apply flex-1 py-4 overflow-y-auto;
}
```

## Responsive Design

### Breakpoints

```css
/* Mobile First Approach */
--breakpoint-sm: 640px;   /* Small devices */
--breakpoint-md: 768px;   /* Medium devices (tablets) */
--breakpoint-lg: 1024px;  /* Large devices (desktops) */
--breakpoint-xl: 1280px;  /* Extra large devices */
--breakpoint-2xl: 1536px; /* 2X extra large devices */
```

### Responsive Utilities

```css
/* Hide/Show based on screen size */
.hidden-mobile {
  @apply hidden lg:block;
}

.hidden-desktop {
  @apply block lg:hidden;
}

/* Responsive Grid */
.grid-responsive {
  @apply grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6;
}

/* Responsive Spacing */
.responsive-padding {
  @apply px-4 md:px-6 lg:px-8;
}

.responsive-margin {
  @apply mb-4 md:mb-6 lg:mb-8;
}
```

## Accessibility

### Focus States

```css
/* Global Focus Styles */
*:focus-visible {
  @apply outline-none ring-2 ring-primary-500 ring-offset-2;
}

/* Skip Link */
.skip-link {
  @apply absolute top-0 left-0 p-4 bg-primary-500 text-white;
  @apply transform -translate-y-full focus:translate-y-0;
  @apply transition-transform z-50;
}
```

### ARIA Attributes

```tsx
// Example of accessible component
const AccessibleButton: React.FC<ButtonProps> = (props) => {
  return (
    <button
      {...props}
      aria-label={props['aria-label'] || props.children}
      aria-disabled={props.disabled}
      aria-busy={props.loading}
      role="button"
    />
  );
};
```

## Animation System

### Transitions

```css
/* Base Transitions */
.transition-fast {
  @apply transition-all duration-150 ease-in-out;
}

.transition-base {
  @apply transition-all duration-200 ease-in-out;
}

.transition-slow {
  @apply transition-all duration-300 ease-in-out;
}

/* Hover Effects */
.hover-lift {
  @apply transition-transform duration-200 hover:-translate-y-0.5;
}

.hover-scale {
  @apply transition-transform duration-200 hover:scale-105;
}

.hover-glow {
  @apply transition-shadow duration-200 hover:shadow-lg;
}
```

### Keyframe Animations

```css
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.animate-fadeIn {
  animation: fadeIn 0.2s ease-in-out;
}

.animate-slideUp {
  animation: slideUp 0.3s ease-out;
}

.animate-pulse {
  animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}
```

## Icon System

### Icon Guidelines

- Use consistent stroke width (1.5px)
- Maintain consistent sizing (20px for inline, 24px for standalone)
- Use semantic naming conventions
- Provide accessible labels

### Icon Implementation

```tsx
interface IconProps {
  size?: number;
  color?: string;
  className?: string;
  'aria-label'?: string;
}

const Icon: React.FC<IconProps> = ({
  size = 20,
  color = 'currentColor',
  className,
  'aria-label': ariaLabel
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      role="img"
      aria-label={ariaLabel}
    >
      {/* Icon path */}
    </svg>
  );
};
```

## Conclusion

The design system provides a comprehensive foundation for building consistent, accessible, and visually appealing user interfaces. By following these guidelines and using the component library, developers can create intuitive experiences that meet the needs of compliance officers and end-users alike.

---

**Document Version**: 1.0  
**Last Updated**: 2026-01-04  
**Next Review**: 2026-04-04