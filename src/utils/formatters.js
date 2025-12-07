import { format, parseISO, isValid, differenceInYears, differenceInMonths } from 'date-fns'

// Format date with different presets
export const formatDate = (date, preset = 'default') => {
  if (!date) return 'N/A'
  
  const dateObj = typeof date === 'string' ? parseISO(date) : date
  
  if (!isValid(dateObj)) return 'Invalid Date'
  
  const presets = {
    default: 'MMM dd, yyyy',
    short: 'MM/dd/yyyy',
    long: 'MMMM dd, yyyy',
    full: 'EEEE, MMMM dd, yyyy',
    time: 'MMM dd, yyyy hh:mm a',
    iso: 'yyyy-MM-dd',
  }
  
  return format(dateObj, presets[preset] || preset)
}

// Format currency with options
export const formatCurrency = (amount, options = {}) => {
  if (amount === null || amount === undefined || isNaN(amount)) {
    return options.showNA ? 'N/A' : '$0'
  }
  
  const {
    currency = 'USD',
    notation = 'standard',
    minimumFractionDigits = 0,
    maximumFractionDigits = 0,
    locale = 'en-US',
  } = options
  
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    notation,
    minimumFractionDigits,
    maximumFractionDigits,
  }).format(amount)
}

// Format phone number
export const formatPhoneNumber = (phone) => {
  if (!phone) return 'N/A'
  
  // Remove all non-digits
  const cleaned = phone.replace(/\D/g, '')
  
  // Format based on length
  if (cleaned.length === 10) {
    return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`
  } else if (cleaned.length === 11 && cleaned.startsWith('1')) {
    return `+1 (${cleaned.slice(1, 4)}) ${cleaned.slice(4, 7)}-${cleaned.slice(7)}`
  } else if (cleaned.length > 11) {
    return `+${cleaned.slice(0, cleaned.length - 10)} (${cleaned.slice(-10, -7)}) ${cleaned.slice(-7, -4)}-${cleaned.slice(-4)}`
  }
  
  return phone
}

// Format file size
export const formatFileSize = (bytes, decimals = 2) => {
  if (bytes === 0) return '0 Bytes'
  
  const k = 1024
  const dm = decimals < 0 ? 0 : decimals
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB']
  
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`
}

// Format duration (years/months)
export const formatDuration = (startDate, endDate = new Date()) => {
  if (!startDate) return 'N/A'
  
  const start = typeof startDate === 'string' ? parseISO(startDate) : startDate
  const end = typeof endDate === 'string' ? parseISO(endDate) : endDate
  
  if (!isValid(start) || !isValid(end)) return 'Invalid Date'
  
  const years = differenceInYears(end, start)
  const months = differenceInMonths(end, start) % 12
  
  const parts = []
  if (years > 0) parts.push(`${years} year${years !== 1 ? 's' : ''}`)
  if (months > 0) parts.push(`${months} month${months !== 1 ? 's' : ''}`)
  
  return parts.length > 0 ? parts.join(', ') : 'Less than a month'
}

// Format percentage
export const formatPercentage = (value, decimals = 1) => {
  if (value === null || value === undefined || isNaN(value)) {
    return '0%'
  }
  
  return `${value.toFixed(decimals)}%`
}

// Truncate text with ellipsis
export const truncateText = (text, maxLength = 50, ellipsis = '...') => {
  if (!text || text.length <= maxLength) return text
  
  return text.substring(0, maxLength - ellipsis.length) + ellipsis
}

// Generate initials from name
export const getInitials = (name, maxInitials = 2) => {
  if (!name) return ''
  
  return name
    .split(' ')
    .map(word => word.charAt(0))
    .join('')
    .toUpperCase()
    .substring(0, maxInitials)
}

// Create slug from text
export const createSlug = (text) => {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

// Mask sensitive data
export const maskData = (data, type = 'email') => {
  if (!data) return ''
  
  switch (type) {
    case 'email':
      const [local, domain] = data.split('@')
      if (local.length <= 2) return data
      return `${local.charAt(0)}***${local.charAt(local.length - 1)}@${domain}`
    
    case 'phone':
      return data.replace(/\d(?=\d{4})/g, '*')
    
    case 'creditCard':
      return `**** **** **** ${data.slice(-4)}`
    
    default:
      return data
  }
}