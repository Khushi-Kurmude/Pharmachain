/**
 * Validate medicine batch form data
 * @param {Object} formData - Form data to validate
 * @returns {Object} Validation result with errors object
 */
export const validateBatchForm = (formData) => {
    const errors = {};

    if (!formData.batchId || formData.batchId.trim() === '') {
        errors.batchId = 'Batch ID is required';
    }

    if (!formData.name || formData.name.trim() === '') {
        errors.name = 'Medicine name is required';
    }

    if (!formData.manufacturer || formData.manufacturer.trim() === '') {
        errors.manufacturer = 'Manufacturer is required';
    }

    if (!formData.mfgDate || formData.mfgDate.trim() === '') {
        errors.mfgDate = 'Manufacturing date is required';
    }

    if (!formData.expDate || formData.expDate.trim() === '') {
        errors.expDate = 'Expiry date is required';
    }

    if (!formData.owner || formData.owner.trim() === '') {
        errors.owner = 'Owner is required';
    }

    if (formData.batchId && formData.batchId.trim() && !errors.batchId) {
        const id = formData.batchId.trim();
        if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/.test(id)) {
            errors.batchId =
                'Batch ID must be alphanumeric with optional hyphen, underscore, or dot separators (e.g. PH-BATCH-202B).';
        }
    }

    const totalStr =
        formData.totalStock !== undefined && formData.totalStock !== null ? String(formData.totalStock).trim() : '';
    const remStr =
        formData.remainingStock !== undefined && formData.remainingStock !== null
            ? String(formData.remainingStock).trim()
            : '';

    if (!totalStr) {
        errors.totalStock = 'Total stock is required';
    } else {
        const total = Number(totalStr);
        if (!Number.isInteger(total) || total <= 0) {
            errors.totalStock = 'Enter a positive whole number';
        }
    }

    if (!remStr) {
        errors.remainingStock = 'Remaining stock is required';
    } else {
        const remaining = Number(remStr);
        if (!Number.isInteger(remaining) || remaining < 0) {
            errors.remainingStock = 'Enter zero or a positive whole number';
        }
    }

    if (!errors.totalStock && !errors.remainingStock && totalStr && remStr) {
        const total = Number(totalStr);
        const remaining = Number(remStr);
        if (remaining > total) {
            errors.remainingStock = 'Remaining stock cannot exceed total stock';
        }
    }

    if (formData.mfgDate && formData.expDate) {
        const mfgDate = new Date(formData.mfgDate);
        const expDate = new Date(formData.expDate);

        if (isNaN(mfgDate.getTime())) {
            errors.mfgDate = 'Invalid manufacturing date format';
        }

        if (isNaN(expDate.getTime())) {
            errors.expDate = 'Invalid expiry date format';
        }

        if (!isNaN(mfgDate.getTime()) && !isNaN(expDate.getTime()) && expDate <= mfgDate) {
            errors.expDate = 'Expiry date must be after manufacturing date';
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (!isNaN(expDate.getTime()) && expDate < today) {
            errors.expDate = 'Expiry date should be in the future for new stock';
        }
    }

    return {
        isValid: Object.keys(errors).length === 0,
        errors
    };
};

const validationDefault = {
    validateBatchForm
};
export default validationDefault;
