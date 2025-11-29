import React from 'react';
import '../../styles/components/common.css';

const Card = ({
    children,
    className = '',
    padding = 'medium',
    variant = 'default',
    hoverable = false,
    ...props
}) => {
    const baseClasses = 'card';
    const paddingClasses = {
        none: 'card-padding-none',
        small: 'card-padding-small',
        medium: 'card-padding-medium',
        large: 'card-padding-large'
    };
    const variantClasses = {
        default: 'card-default',
        bordered: 'card-bordered',
        elevated: 'card-elevated'
    };

    const classes = [
        baseClasses,
        paddingClasses[padding],
        variantClasses[variant],
        hoverable && 'card-hoverable',
        className
    ].filter(Boolean).join(' ');

    return (
        <div className={classes} {...props}>
            {children}
        </div>
    );
};

const CardHeader = ({ children, className = '', ...props }) => (
    <div className={`card-header ${className}`} {...props}>
        {children}
    </div>
);

const CardContent = ({ children, className = '', ...props }) => (
    <div className={`card-content ${className}`} {...props}>
        {children}
    </div>
);

const CardFooter = ({ children, className = '', ...props }) => (
    <div className={`card-footer ${className}`} {...props}>
        {children}
    </div>
);

const CardTitle = ({ children, className = '', ...props }) => (
    <h3 className={`card-title ${className}`} {...props}>
        {children}
    </h3>
);

const CardDescription = ({ children, className = '', ...props }) => (
    <p className={`card-description ${className}`} {...props}>
        {children}
    </p>
);

Card.Header = CardHeader;
Card.Content = CardContent;
Card.Footer = CardFooter;
Card.Title = CardTitle;
Card.Description = CardDescription;

export default Card;