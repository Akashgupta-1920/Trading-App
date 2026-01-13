/**
 * Formatting utilities for Finlox trading app
 */

import numeral from 'numeral';

// Currency formatting (Indian Rupees)
export const formatCurrency = (amount, decimals = 2) => {
  if (amount === null || amount === undefined) return '₹0.00';
  
  const numAmount = parseFloat(amount);
  if (isNaN(numAmount)) return '₹0.00';
  
  if (Math.abs(numAmount) >= 10000000) { // 1 crore
    return `₹${(numAmount / 10000000).toFixed(decimals)} Cr`;
  } else if (Math.abs(numAmount) >= 100000) { // 1 lakh
    return `₹${(numAmount / 100000).toFixed(decimals)} L`;
  } else if (Math.abs(numAmount) >= 1000) { // 1 thousand
    return `₹${(numAmount / 1000).toFixed(decimals)} K`;
  }
  
  return `₹${numAmount.toFixed(decimals)}`;
};

// Compact number formatting
export const formatCompactNumber = (num) => {
  if (num === null || num === undefined) return '0';
  
  const number = parseFloat(num);
  if (isNaN(number)) return '0';
  
  return numeral(number).format('0.0a').toUpperCase();
};

// Percentage formatting
export const formatPercentage = (value, decimals = 2) => {
  if (value === null || value === undefined) return '0.00%';
  
  const numValue = parseFloat(value);
  if (isNaN(numValue)) return '0.00%';
  
  const formatted = Math.abs(numValue).toFixed(decimals);
  const sign = numValue >= 0 ? '+' : '-';
  return `${sign}${formatted}%`;
};

// Quantity formatting
export const formatQuantity = (quantity) => {
  if (quantity === null || quantity === undefined) return '0';
  
  const qty = parseInt(quantity, 10);
  if (isNaN(qty)) return '0';
  
  return qty.toLocaleString('en-IN');
};

// Date formatting
export const formatDate = (date, format = 'DD/MM/YYYY') => {
  if (!date) return '';
  
  const dateObj = new Date(date);
  if (isNaN(dateObj.getTime())) return '';
  
  const day = dateObj.getDate().toString().padStart(2, '0');
  const month = (dateObj.getMonth() + 1).toString().padStart(2, '0');
  const year = dateObj.getFullYear();
  const hours = dateObj.getHours().toString().padStart(2, '0');
  const minutes = dateObj.getMinutes().toString().padStart(2, '0');
  const seconds = dateObj.getSeconds().toString().padStart(2, '0');
  
  const formats = {
    'DD/MM/YYYY': `${day}/${month}/${year}`,
    'DD MMM YYYY': `${day} ${getMonthName(dateObj.getMonth())} ${year}`,
    'DD MMM YYYY HH:mm': `${day} ${getMonthName(dateObj.getMonth())} ${year}, ${hours}:${minutes}`,
    'HH:mm:ss': `${hours}:${minutes}:${seconds}`,
    'hh:mm A': format12HourTime(hours, minutes),
    'relative': formatRelativeTime(dateObj),
  };
  
  return formats[format] || formats['DD/MM/YYYY'];
};

const getMonthName = (monthIndex) => {
  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ];
  return months[monthIndex];
};

const format12HourTime = (hours, minutes) => {
  const hour12 = hours % 12 || 12;
  const ampm = hours >= 12 ? 'PM' : 'AM';
  return `${hour12}:${minutes} ${ampm}`;
};

const formatRelativeTime = (date) => {
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)}mo ago`;
  return `${Math.floor(diffDays / 365)}y ago`;
};

// Order status formatting
export const formatOrderStatus = (status) => {
  const statusMap = {
    'open': 'Open',
    'pending': 'Pending',
    'completed': 'Completed',
    'cancelled': 'Cancelled',
    'rejected': 'Rejected',
    'partially_filled': 'Partially Filled',
    'fully_filled': 'Fully Filled',
  };
  
  return statusMap[status.toLowerCase()] || status;
};

// Truncate text with ellipsis
export const truncateText = (text, maxLength = 50) => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

// Format phone number
export const formatPhoneNumber = (phone) => {
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length === 10) {
    return cleaned.replace(/(\d{3})(\d{3})(\d{4})/, '$1-$2-$3');
  }
  return phone;
};

// Mask sensitive information
export const maskString = (str, visibleChars = 4) => {
  if (!str || str.length <= visibleChars * 2) return '*'.repeat(str?.length || 0);
  
  const firstPart = str.substring(0, visibleChars);
  const lastPart = str.substring(str.length - visibleChars);
  const maskedPart = '*'.repeat(str.length - (visibleChars * 2));
  
  return firstPart + maskedPart + lastPart;
};

// Format market capitalization
export const formatMarketCap = (marketCap) => {
  if (!marketCap) return '₹0';
  
  const num = parseFloat(marketCap);
  if (isNaN(num)) return '₹0';
  
  if (num >= 100000000000) { // 1000 crore
    return `₹${(num / 100000000000).toFixed(2)} T`;
  } else if (num >= 10000000) { // 1 crore
    return `₹${(num / 10000000).toFixed(2)} Cr`;
  } else if (num >= 100000) { // 1 lakh
    return `₹${(num / 100000).toFixed(2)} L`;
  }
  
  return formatCurrency(num, 0);
};