import React from 'react';
import { Loader } from 'lucide-react';
import '../../styles/components/common.css';

const Button = React.forwardRef(({
    children,
    variant = 'primary',
    size = 'medium',
    loading = false,
    disabled = false,
    fullWidth = false,
    startIcon,
    endIcon,
    className = '',
    ...props
}, ref) => {
    const baseClasses = 'btn';
    const variantClasses = {
        primary: 'btn-primary',
        secondary: 'btn-secondary',
        outline: 'btn-outline',
        ghost: 'btn-ghost',
        danger: 'btn-danger'
    };
    const sizeClasses = {
        small: 'btn-sm',
        medium: 'btn-md',
        large: 'btn-lg'
    };

    const classes = [
        baseClasses,
        variantClasses[variant],
        sizeClasses[size],
        fullWidth && 'btn-full-width',
        loading && 'btn-loading',
        disabled && 'btn-disabled',
        className
    ].filter(Boolean).join(' ');

    return (
        <button
            ref={ref}
            className={classes}
            disabled={disabled || loading}
            {...props}
        >
            {loading && (
                <Loader className="btn-loader" size={16} />
            )}
            {startIcon && !loading && (
                <span className="btn-icon start">{startIcon}</span>
            )}
            <span className="btn-content">{children}</span>
            {endIcon && !loading && (
                <span className="btn-icon end">{endIcon}</span>
            )}
        </button>
    );
});

Button.displayName = 'Button';

export default Button;