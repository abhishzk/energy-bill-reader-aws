"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sanitizeFileName = exports.isValidAccountNumber = exports.isValidEmail = exports.generateBillId = exports.calculateDaysBetween = exports.formatUsage = exports.formatDate = exports.formatCurrency = void 0;
// Export all types
__exportStar(require("./types/energy-bill"), exports);
__exportStar(require("./types/api"), exports);
// Utility functions
const formatCurrency = (amount, currency = 'GBP') => {
    return new Intl.NumberFormat('en-GB', {
        style: 'currency',
        currency,
    }).format(amount);
};
exports.formatCurrency = formatCurrency;
const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-GB', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });
};
exports.formatDate = formatDate;
const formatUsage = (usage, unit) => {
    return `${usage.toLocaleString()} ${unit}`;
};
exports.formatUsage = formatUsage;
const calculateDaysBetween = (startDate, endDate) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};
exports.calculateDaysBetween = calculateDaysBetween;
const generateBillId = () => {
    return `bill_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};
exports.generateBillId = generateBillId;
const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};
exports.isValidEmail = isValidEmail;
const isValidAccountNumber = (accountNumber) => {
    // Basic validation - adjust based on supplier requirements
    return /^[A-Z0-9]{8,20}$/.test(accountNumber);
};
exports.isValidAccountNumber = isValidAccountNumber;
const sanitizeFileName = (fileName) => {
    return fileName.replace(/[^a-zA-Z0-9.-]/g, '_').toLowerCase();
};
exports.sanitizeFileName = sanitizeFileName;
//# sourceMappingURL=index.js.map