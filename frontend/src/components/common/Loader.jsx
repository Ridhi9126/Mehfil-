import React from 'react';
import { Loader as LoaderIcon } from 'lucide-react';
import '../../styles/components/common.css';

const Loader = ({
    size = 'medium',
    variant = 'spinner',
    text,
    className = '',
    overlay = false
}) => {
    const sizeClasses = {
        small: 'loader-sm',
        medium: 'loader-md',
        large: 'loader-lg'
    };

    const variantClasses = {
        spinner: 'loader-spinner',
        dots: 'loader-dots',
        pulse: 'loader-pulse'
    };

    const loaderContent = (
        <div className={`loader ${sizeClasses[size]} ${variantClasses[variant]} ${className}`}>
            {variant === 'spinner' && (
                <LoaderIcon className="loader-icon" />
            )}
            {variant === 'dots' && (
                <div className="loader-dots-container">
                    <div className="loader-dot"></div>
                    <div className="loader-dot"></div>
                    <div className="loader-dot"></div>
                </div>
            )}
            {variant === 'pulse' && (
                <div className="loader-pulse-container">
                    <div className="loader-pulse"></div>
                </div>
            )}
            {text && <span className="loader-text">{text}</span>}
        </div>
    );

    if (overlay) {
        return (
            <div className="loader-overlay">
                {loaderContent}
            </div>
        );
    }

    return loaderContent;
};

// Page Loader Component
export const PageLoader = ({ text = 'Loading...' }) => (
    <div className="page-loader">
        <Loader size="large" variant="spinner" text={text} />
    </div>
);

// Inline Loader Component
export const InlineLoader = ({ size = 'small' }) => (
    <Loader size={size} variant="dots" />
);

export default Loader;