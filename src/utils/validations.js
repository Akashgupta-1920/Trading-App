/**
 * Validation utilities for Finlox trading app
 */

// Email validation
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Phone number validation (Indian format)
export const isValidPhone = (phone) => {
  const phoneRegex = /^[6-9]\d{9}$/;
  return phoneRegex.test(phone.replace(/\D/g, ''));
};

// PAN card validation
export const isValidPAN = (pan) => {
  const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
  return panRegex.test(pan);
};

// Aadhaar validation (12 digits)
export const isValidAadhaar = (aadhaar) => {
  const aadhaarRegex = /^\d{12}$/;
  return aadhaarRegex.test(aadhaar.replace(/\s/g, ''));
};

// Password validation
export const isValidPassword = (password) => {
  // At least 8 characters, 1 uppercase, 1 lowercase, 1 number, 1 special character
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
  return passwordRegex.test(password);
};

// Trading PIN validation (6 digits)
export const isValidTradingPIN = (pin) => {
  const pinRegex = /^\d{6}$/;
  return pinRegex.test(pin);
};

// Amount validation
export const isValidAmount = (amount, min = 0, max = 100000000) => {
  const numAmount = parseFloat(amount);
  return !isNaN(numAmount) && numAmount >= min && numAmount <= max;
};

// Quantity validation
export const isValidQuantity = (quantity, min = 1, max = 1000000) => {
  const numQty = parseInt(quantity, 10);
  return !isNaN(numQty) && numQty >= min && numQty <= max && Number.isInteger(numQty);
};

// Order type validation
export const isValidOrderType = (type) => {
  const validTypes = ['MARKET', 'LIMIT', 'SL', 'SL-M'];
  return validTypes.includes(type.toUpperCase());
};

// Symbol validation (NSE format)
export const isValidSymbol = (symbol) => {
  const symbolRegex = /^[A-Z0-9]{2,20}$/;
  return symbolRegex.test(symbol);
};

// Bank account validation
export const isValidBankAccount = (account) => {
  const accountRegex = /^\d{9,18}$/;
  return accountRegex.test(account.replace(/\s/g, ''));
};

// IFSC code validation
export const isValidIFSC = (ifsc) => {
  const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/;
  return ifscRegex.test(ifsc);
};

// Validate object against schema
export const validateSchema = (data, schema) => {
  const errors = {};
  
  Object.keys(schema).forEach(key => {
    const validator = schema[key];
    const value = data[key];
    
    if (validator.required && (value === undefined || value === null || value === '')) {
      errors[key] = `${key} is required`;
    } else if (value !== undefined && value !== null && validator.validate) {
      if (!validator.validate(value)) {
        errors[key] = validator.message || `Invalid ${key}`;
      }
    }
  });
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

// Trading form schemas
export const tradingSchemas = {
  placeOrder: {
    symbol: {
      required: true,
      validate: isValidSymbol,
      message: 'Invalid stock symbol',
    },
    quantity: {
      required: true,
      validate: (qty) => isValidQuantity(qty, 1),
      message: 'Quantity must be at least 1',
    },
    price: {
      required: false,
      validate: (price) => price ? isValidAmount(price, 0) : true,
      message: 'Invalid price',
    },
    orderType: {
      required: true,
      validate: isValidOrderType,
      message: 'Invalid order type',
    },
    product: {
      required: true,
      validate: (product) => ['CNC', 'MIS', 'NRML'].includes(product),
      message: 'Invalid product type',
    },
  },
};