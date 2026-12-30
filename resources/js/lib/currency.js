export function formatMoney(amount, currency = 'INR') {
    const val = Number(amount || 0);
    const code = String(currency || 'INR').toUpperCase();
    const locale = code === 'INR' ? 'en-IN' : 'en-US';
    try {
        return new Intl.NumberFormat(locale, {
            style: 'currency',
            currency: code,
            maximumFractionDigits: val % 1 === 0 ? 0 : 2,
        }).format(val);
    } catch {
        return `${code} ${val.toFixed(2)}`;
    }
}
