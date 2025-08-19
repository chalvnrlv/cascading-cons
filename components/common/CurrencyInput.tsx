import React, { useState, useEffect } from 'react';

// Formats a number to a string like 'Rp 1.000.000'
const formatCurrency = (num: number): string => {
    if (isNaN(num)) return '';
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(num);
};

// Parses a string like 'Rp 1.000.000' back to a number 1000000
const parseCurrency = (str: string): number => {
    if (!str) return 0;
    const num = parseInt(str.replace(/\D/g, ''), 10);
    return isNaN(num) ? 0 : num;
};

interface CurrencyInputProps {
    value: number;
    onChange: (value: number) => void;
    placeholder?: string;
    className?: string;
    name?: string;
    required?: boolean;
}

const CurrencyInput: React.FC<CurrencyInputProps> = ({ value, onChange, ...props }) => {
    // The displayed value is a formatted string, while the parent's value is a number
    const [displayValue, setDisplayValue] = useState(value > 0 ? formatCurrency(value) : '');

    // Effect to sync the displayed value when the parent's value prop changes
    useEffect(() => {
        // Only update if the underlying numeric value is different to prevent cursor jumps
        if (value !== parseCurrency(displayValue)) {
            setDisplayValue(value > 0 ? formatCurrency(value) : '');
        }
    }, [value, displayValue]);
    
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const rawValue = e.target.value;
        const numericValue = parseCurrency(rawValue);
        
        // Update the parent component with the new numeric value
        onChange(numericValue);
        
        // Update the local display state with the formatted value for instant feedback
        setDisplayValue(numericValue > 0 ? formatCurrency(numericValue) : '');
    };

    return (
        <input
            type="text"
            inputMode="numeric" // Helps bring up numeric keyboard on mobile
            value={displayValue}
            onChange={handleChange}
            placeholder={props.placeholder || 'Rp 0'}
            {...props}
        />
    );
};

export default CurrencyInput;