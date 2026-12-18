const COMMON_BANNED_PASSWORDS = new Set([
    'password',
    'password123',
    'admin123',
    'qwerty123',
    'welcome123',
    '12345678',
    '123456789',
    'letmein123',
    'changeme123',
    'pass@1234',
]);

/**
 * Evaluates password complexity matching backend App\Rules\StrongPasswordNotEmail.
 */
export function evaluatePasswordStrength(password = '', email = '') {
    const val = typeof password === 'string' ? password : '';
    const lowerVal = val.trim().toLowerCase();
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const localPart = normalizedEmail.includes('@') ? normalizedEmail.split('@')[0] : '';

    const checks = {
        minLength: val.length >= 8,
        hasUpper: /[A-Z]/.test(val),
        hasLower: /[a-z]/.test(val),
        hasNumber: /\d/.test(val),
        hasSpecial: /[^A-Za-z0-9\s]/.test(val),
        notCommon: val.length > 0 && !COMMON_BANNED_PASSWORDS.has(lowerVal),
        notEmail: (() => {
            if (!val) return true;
            if (normalizedEmail !== '' && (lowerVal === normalizedEmail || lowerVal.includes(normalizedEmail))) {
                return false;
            }
            if (localPart.length >= 4 && (lowerVal === localPart || lowerVal.includes(localPart))) {
                return false;
            }
            return true;
        })(),
    };

    const requirementList = [
        { key: 'minLength', label: 'At least 8 characters', met: checks.minLength },
        { key: 'hasUpper', label: 'One uppercase letter (A-Z)', met: checks.hasUpper },
        { key: 'hasLower', label: 'One lowercase letter (a-z)', met: checks.hasLower },
        { key: 'hasNumber', label: 'One number (0-9)', met: checks.hasNumber },
        { key: 'hasSpecial', label: 'One special character (e.g. !@#$%)', met: checks.hasSpecial },
    ];

    const structuralScore = requirementList.filter((item) => item.met).length;

    let level = {
        key: 'empty',
        label: '',
        color: '#94a3b8',
        segments: 0,
    };

    if (val.length > 0) {
        if (!checks.notCommon || !checks.notEmail || structuralScore <= 2) {
            level = { key: 'weak', label: 'Weak', color: '#ef4444', segments: 1 };
        } else if (structuralScore === 3) {
            level = { key: 'fair', label: 'Fair', color: '#f97316', segments: 2 };
        } else if (structuralScore === 4) {
            level = { key: 'good', label: 'Good', color: '#3b82f6', segments: 3 };
        } else {
            level = { key: 'strong', label: 'Strong', color: '#10b981', segments: 4 };
        }
    }

    const warning = !checks.notEmail
        ? 'Password cannot match or contain your email address or username.'
        : (val.length > 0 && !checks.notCommon)
            ? 'Please choose a stronger password that is not commonly guessed.'
            : null;

    const isValid = structuralScore === 5 && checks.notCommon && checks.notEmail;

    return {
        checks,
        requirementList,
        structuralScore,
        level,
        warning,
        isValid,
    };
}
