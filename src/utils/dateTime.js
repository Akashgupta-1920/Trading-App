/**
 * Date and time utilities for Finlox trading app
 */

// Check if market is open (Indian Stock Market)
export const isMarketOpen = () => {
  const now = new Date();
  const day = now.getDay();
  const hours = now.getHours();
  const minutes = now.getMinutes();
  
  // Market timings: Monday to Friday, 9:15 AM to 3:30 PM
  if (day === 0 || day === 6) return false; // Sunday or Saturday
  
  const currentTime = hours * 100 + minutes;
  
  // Pre-market: 9:00 AM - 9:15 AM
  // Market hours: 9:15 AM - 3:30 PM
  // Post-market: 3:30 PM - 3:45 PM (for MIS orders)
  
  if (currentTime >= 900 && currentTime < 915) {
    return { open: false, status: 'pre_market' };
  } else if (currentTime >= 915 && currentTime <= 1530) {
    return { open: true, status: 'market_hours' };
  } else if (currentTime > 1530 && currentTime <= 1545) {
    return { open: false, status: 'post_market' };
  }
  
  return { open: false, status: 'closed' };
};

// Get next market open time
export const getNextMarketOpen = () => {
  const now = new Date();
  const day = now.getDay();
  const hours = now.getHours();
  const minutes = now.getMinutes();
  
  let nextOpen = new Date(now);
  
  // If it's Saturday
  if (day === 6) {
    nextOpen.setDate(now.getDate() + 2); // Monday
    nextOpen.setHours(9, 15, 0, 0);
  } 
  // If it's Sunday
  else if (day === 0) {
    nextOpen.setDate(now.getDate() + 1); // Monday
    nextOpen.setHours(9, 15, 0, 0);
  }
  // If it's weekday but after market hours
  else if (hours > 15 || (hours === 15 && minutes > 30)) {
    nextOpen.setDate(now.getDate() + 1);
    nextOpen.setHours(9, 15, 0, 0);
  }
  // If it's weekday before market hours
  else if (hours < 9 || (hours === 9 && minutes < 15)) {
    nextOpen.setHours(9, 15, 0, 0);
  }
  
  return nextOpen;
};

// Format time remaining until market open/close
export const getMarketTimeRemaining = () => {
  const now = new Date();
  const marketStatus = isMarketOpen();
  
  if (marketStatus.open) {
    // Time until market close
    const closeTime = new Date(now);
    closeTime.setHours(15, 30, 0, 0);
    
    if (now >= closeTime) {
      return 'Market Closed';
    }
    
    const diffMs = closeTime - now;
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    
    return `Closes in ${diffHours}h ${diffMinutes}m`;
  } else {
    // Time until market open
    const nextOpen = getNextMarketOpen();
    const diffMs = nextOpen - now;
    
    if (diffMs <= 0) {
      return 'Market Open';
    }
    
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const diffHours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    
    if (diffDays > 0) {
      return `Opens in ${diffDays}d ${diffHours}h`;
    }
    
    return `Opens in ${diffHours}h ${diffMinutes}m`;
  }
};

// Get financial year
export const getFinancialYear = (date = new Date()) => {
  const year = date.getFullYear();
  const month = date.getMonth() + 1; // January is 0
  
  // Indian financial year: April 1 to March 31
  if (month >= 4) {
    return `${year}-${(year + 1).toString().slice(2)}`;
  } else {
    return `${year - 1}-${year.toString().slice(2)}`;
  }
};

// Check if date is a trading holiday
export const isTradingHoliday = async (date = new Date()) => {
  try {
    // You can fetch this from an API or maintain a local list
    const holidays = await getTradingHolidays();
    
    const dateStr = date.toISOString().split('T')[0];
    return holidays.some(holiday => holiday.date === dateStr);
  } catch (error) {
    // Fallback: check for weekends
    const day = date.getDay();
    return day === 0 || day === 6; // Sunday or Saturday
  }
};

// Get trading holidays (sample data - should be fetched from API)
const getTradingHolidays = async () => {
  // This should be fetched from your backend
  return [
    { date: '2024-01-26', reason: 'Republic Day' },
    { date: '2024-03-08', reason: 'Maha Shivaratri' },
    { date: '2024-03-25', reason: 'Holi' },
    { date: '2024-04-11', reason: 'Id-Ul-Fitr' },
    { date: '2024-05-01', reason: 'Maharashtra Day' },
    { date: '2024-06-17', reason: 'Bakri Id' },
    { date: '2024-07-17', reason: 'Muharram' },
    { date: '2024-08-15', reason: 'Independence Day' },
    { date: '2024-10-02', reason: 'Mahatma Gandhi Jayanti' },
    { date: '2024-11-01', reason: 'Diwali' },
    { date: '2024-11-15', reason: 'Gurunanak Jayanti' },
    { date: '2024-12-25', reason: 'Christmas' },
  ];
};

// Calculate settlement date (T+1 for Indian market)
export const getSettlementDate = (tradeDate = new Date()) => {
  const settlement = new Date(tradeDate);
  
  // Skip weekends
  let daysAdded = 0;
  while (daysAdded < 1) {
    settlement.setDate(settlement.getDate() + 1);
    
    // Check if it's a weekend
    const day = settlement.getDay();
    if (day !== 0 && day !== 6) {
      daysAdded++;
    }
    
    // Additional check for trading holidays
    // Note: This would need actual holiday checking
  }
  
  return settlement;
};

// Format time in trading format (HH:mm:ss)
export const formatTradingTime = (date) => {
  if (!date) return '';
  
  const d = new Date(date);
  const hours = d.getHours().toString().padStart(2, '0');
  const minutes = d.getMinutes().toString().padStart(2, '0');
  const seconds = d.getSeconds().toString().padStart(2, '0');
  
  return `${hours}:${minutes}:${seconds}`;
};

// Get current trading session
export const getTradingSession = () => {
  const now = new Date();
  const hours = now.getHours();
  const minutes = now.getMinutes();
  const time = hours * 100 + minutes;
  
  if (time >= 915 && time <= 930) return 'Open';
  if (time > 930 && time <= 1530) return 'Continuous';
  if (time > 1530 && time <= 1545) return 'Close';
  return 'Closed';
};