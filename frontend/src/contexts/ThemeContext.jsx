import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export function useTheme() {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
}

export function ThemeProvider({ children }) {
    const [theme, setTheme] = useState(() => {
        return localStorage.getItem('mehfil_theme') || 'light';
    });

    const [accentColor, setAccentColor] = useState(() => {
        return localStorage.getItem('mehfil_accent_color') || '#667eea';
    });

    useEffect(() => {
        localStorage.setItem('mehfil_theme', theme);
        localStorage.setItem('mehfil_accent_color', accentColor);
        
        // Apply theme to document
        document.documentElement.setAttribute('data-theme', theme);
        document.documentElement.style.setProperty('--accent-color', accentColor);
    }, [theme, accentColor]);

    const toggleTheme = () => {
        setTheme(prev => prev === 'light' ? 'dark' : 'light');
    };

    const setAccent = (color) => {
        setAccentColor(color);
    };

    const value = {
        theme,
        accentColor,
        toggleTheme,
        setTheme,
        setAccent
    };

    return (
        <ThemeContext.Provider value={value}>
            {children}
        </ThemeContext.Provider>
    );
}