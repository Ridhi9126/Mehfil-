import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { createPortal } from 'react-dom';
import '../../styles/components/common.css';

const Modal = ({
    children,
    isOpen = false,
    onClose,
    title,
    size = 'medium',
    closeOnOverlayClick = true,
    closeOnEscape = true,
    showCloseButton = true,
    className = '',
    ...props
}) => {
    const modalRef = useRef(null);
    const previousActiveElement = useRef(null);

    // Handle escape key
    useEffect(() => {
        const handleEscape = (event) => {
            if (closeOnEscape && event.key === 'Escape' && isOpen) {
                onClose?.();
            }
        };

        if (isOpen) {
            document.addEventListener('keydown', handleEscape);
            // Store the currently focused element
            previousActiveElement.current = document.activeElement;
            // Prevent body scroll
            document.body.style.overflow = 'hidden';
        }

        return () => {
            document.removeEventListener('keydown', handleEscape);
            // Restore body scroll
            document.body.style.overflow = '';
            // Restore focus
            previousActiveElement.current?.focus();
        };
    }, [isOpen, closeOnEscape, onClose]);

    // Focus management
    useEffect(() => {
        if (isOpen && modalRef.current) {
            modalRef.current.focus();
        }
    }, [isOpen]);

    const handleOverlayClick = (event) => {
        if (closeOnOverlayClick && event.target === event.currentTarget) {
            onClose?.();
        }
    };

    const sizeClasses = {
        small: 'modal-small',
        medium: 'modal-medium',
        large: 'modal-large',
        full: 'modal-full'
    };

    if (!isOpen) return null;

    const modalContent = (
        <div
            className="modal-overlay"
            onClick={handleOverlayClick}
            role="dialog"
            aria-modal="true"
            aria-labelledby={title ? 'modal-title' : undefined}
        >
            <div
                ref={modalRef}
                className={`modal ${sizeClasses[size]} ${className}`}
                tabIndex={-1}
                {...props}
            >
                {(title || showCloseButton) && (
                    <div className="modal-header">
                        {title && (
                            <h2 id="modal-title" className="modal-title">
                                {title}
                            </h2>
                        )}
                        {showCloseButton && (
                            <button
                                className="modal-close"
                                onClick={onClose}
                                aria-label="Close modal"
                            >
                                <X size={20} />
                            </button>
                        )}
                    </div>
                )}
                <div className="modal-content">
                    {children}
                </div>
            </div>
        </div>
    );

    return createPortal(modalContent, document.body);
};

// Modal Components for composition
const ModalHeader = ({ children, className = '', ...props }) => (
    <div className={`modal-header ${className}`} {...props}>
        {children}
    </div>
);

const ModalContent = ({ children, className = '', ...props }) => (
    <div className={`modal-content ${className}`} {...props}>
        {children}
    </div>
);

const ModalFooter = ({ children, className = '', ...props }) => (
    <div className={`modal-footer ${className}`} {...props}>
        {children}
    </div>
);

const ModalTitle = ({ children, className = '', ...props }) => (
    <h2 className={`modal-title ${className}`} {...props}>
        {children}
    </h2>
);

const ModalDescription = ({ children, className = '', ...props }) => (
    <p className={`modal-description ${className}`} {...props}>
        {children}
    </p>
);

Modal.Header = ModalHeader;
Modal.Content = ModalContent;
Modal.Footer = ModalFooter;
Modal.Title = ModalTitle;
Modal.Description = ModalDescription;

export default Modal;