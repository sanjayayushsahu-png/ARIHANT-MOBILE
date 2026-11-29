// ============================================================================
// SHOP CONFIGURATION — Yahan apni shop ki details aasani se badal sakte hain!
// (You can also edit these directly from Admin Panel -> Shop Settings)
// ============================================================================

export const DEFAULT_SHOP_CONFIG = {
  shopName: 'ARIHANT MOBILE CENTRE',
  tagline: 'Mobiles • Used Phones • Accessories • Home Electronics',
  currencySymbol: '₹',
  currencyCode: 'INR',
  whatsappNumber: '[APNA WHATSAPP NUMBER]', // Example: '919876543210' (country code + 10-digit number)
  displayPhone: '[APNA WHATSAPP NUMBER]',
  address: 'Nadipaar, Devkar',
  upiId: 'arihantmobile@upi',
  storeHours: '10:00 AM – 9:30 PM (Open All Days)',
};

// Demo Admin Credentials (Change before deploying to production)
export const ADMIN_CREDENTIALS = {
  username: 'admin',
  password: 'admin123',
};

export const CATEGORIES = [
  { id: 'all', label: 'All Products', shortLabel: 'All' },
  { id: 'New Mobiles', label: 'New Mobiles', shortLabel: 'New Mobiles' },
  { id: 'Old / Used Mobiles', label: 'Old / Used Mobiles', shortLabel: 'Used Mobiles' },
  { id: 'Mobile Accessories', label: 'Mobile Accessories', shortLabel: 'Accessories' },
  { id: 'Electronics & Appliances', label: 'Electronics & Appliances', shortLabel: 'Electronics' },
];

/**
 * Format number into Indian Rupee format (e.g. 1,24,999)
 */
export function formatINR(amount) {
  const num = Number(amount) || 0;
  return `₹${num.toLocaleString('en-IN')}`;
}

/**
 * Calculate discount percentage cleanly
 */
export function calculateDiscountPercent(mrp, offerPrice) {
  const m = Number(mrp) || 0;
  const o = Number(offerPrice) || 0;
  if (m <= 0 || o >= m) return 0;
  return Math.round(((m - o) / m) * 100);
}

/**
 * Build a WhatsApp click-to-chat URL safely
 */
export function buildWhatsAppUrl(phoneNumber, message) {
  const digits = String(phoneNumber || '').replace(/\D/g, '');
  const cleanNumber = digits.length === 10 ? `91${digits}` : digits;
  const encoded = encodeURIComponent(message);
  if (cleanNumber.length >= 10) {
    return `https://wa.me/${cleanNumber}?text=${encoded}`;
  }
  // Fallback when placeholder '[APNA WHATSAPP NUMBER]' is still unchanged
  return `https://wa.me/?text=${encoded}`;
}

/**
 * Generate a formatted WhatsApp inquiry/order message for a single product
 */
export function buildSingleProductWhatsAppMessage(product, shopConfig) {
  const savings = Math.max(0, product.mrp - product.offerPrice);
  const lines = [
    `Hello *${shopConfig.shopName}*! 👋`,
    `I want to order this product:`,
    ``,
    `📱 *Product:* ${product.title}`,
    `🏷️ *Category:* ${product.category} (${product.condition})`,
    `💰 *Offer Price:* ${formatINR(product.offerPrice)} (MRP: ${formatINR(product.mrp)} — Save ${formatINR(savings)})`,
  ];

  if (product.condition === 'Used' && product.usedDetails) {
    lines.push(
      `✅ *Condition:* ${product.usedDetails.conditionGrade} | Battery/Age: ${product.usedDetails.batteryHealth}`,
      `📦 *Box & Bill:* ${product.usedDetails.boxAvailable ? 'Box Yes' : 'No Box'}, ${product.usedDetails.billAvailable ? 'Bill Yes' : 'No Bill'}`,
      `🛡️ *Shop Warranty:* ${product.usedDetails.shopWarranty}`
    );
  }

  lines.push(``, `Please confirm availability and delivery details.`);
  return lines.join('\n');
}

/**
 * Generate a formatted WhatsApp order summary message after Checkout
 */
export function buildOrderWhatsAppMessage(order, shopConfig) {
  const itemLines = order.items.map(
    (item, idx) =>
      `${idx + 1}. ${item.title} (${item.condition}) x${item.quantity} = ${formatINR(item.offerPrice * item.quantity)}`
  );

  return [
    `🛒 *NEW ONLINE ORDER — ${shopConfig.shopName}*`,
    `🆔 *Order ID:* ${order.id}`,
    `📅 *Date:* ${new Date(order.createdAt).toLocaleString('en-IN')}`,
    ``,
    `*Ordered Items:*`,
    ...itemLines,
    ``,
    `💵 *Total Payable:* ${formatINR(order.totalAmount)}`,
    `🎉 *Total Savings:* ${formatINR(order.totalSavings)}`,
    `🚚 *Delivery Mode:* ${order.deliveryOption}`,
    `💳 *Payment Mode:* ${order.paymentMethod}`,
    ``,
    `*Customer Details:*`,
    `👤 Name: ${order.customerName}`,
    `📞 Mobile: ${order.customerPhone}`,
    `📍 Address: ${order.customerAddress}`,
  ].join('\n');
}
