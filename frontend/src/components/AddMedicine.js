import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { addMedicine } from '../services/apiService';
import { validateBatchForm } from '../utils/validation';
import './AddMedicine.css';

const AddMedicine = ({ onMedicineAdded, onSuccessNavigate }) => {
    const [formData, setFormData] = useState({
        batchId: '',
        name: '',
        manufacturer: '',
        composition: '',
        mfgDate: '',
        expDate: '',
        owner: '',
        totalStock: '',
        remainingStock: ''
    });

    const [fieldErrors, setFieldErrors] = useState({});
    const [loading, setLoading] = useState(false);

    const handleInputChange = (field, value) => {
        setFieldErrors((prev) => ({ ...prev, [field]: null }));

        setFormData((prev) => ({
            ...prev,
            [field]: value
        }));
    };

    const resetForm = () => {
        setFormData({
            batchId: '',
            name: '',
            manufacturer: '',
            composition: '',
            mfgDate: '',
            expDate: '',
            owner: '',
            totalStock: '',
            remainingStock: ''
        });
        setFieldErrors({});
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const validation = validateBatchForm(formData);
        if (!validation.isValid) {
            setFieldErrors(validation.errors);
            return;
        }

        setLoading(true);
        try {
            const payload = {
                batchId: formData.batchId.trim(),
                name: formData.name.trim(),
                manufacturer: formData.manufacturer.trim(),
                mfgDate: formData.mfgDate.trim(),
                expDate: formData.expDate.trim(),
                owner: formData.owner.trim(),
                composition: (formData.composition || '').trim(),
                totalStock: formData.totalStock.trim(),
                remainingStock: formData.remainingStock.trim()
            };

            const result = await addMedicine(payload);
            const msg =
                result?.data?.message || result?.message || 'Medicine batch created on the ledger.';
            toast.success(msg);
            resetForm();
            onMedicineAdded?.();
            onSuccessNavigate?.();
        } catch (err) {
            toast.error(err.message || 'Failed to create medicine batch');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="add-medicine-container enterprise-card">
            <h2>Register new batch</h2>
            <p className="add-medicine-lead">
                Writes a committed transaction to Hyperledger Fabric (<code>CreateBatch</code>) with inventory intake
                fields bound to immutable provenance metadata.
            </p>

            <form onSubmit={handleSubmit} className="medicine-form">
                <div className="form-group">
                    <label htmlFor="batchId">Batch ID *</label>
                    <input
                        type="text"
                        id="batchId"
                        value={formData.batchId}
                        onChange={(e) => handleInputChange('batchId', e.target.value)}
                        className={fieldErrors.batchId ? 'error' : ''}
                        placeholder="e.g., PH-BATCH-202B, BATCH001"
                    />
                    {fieldErrors.batchId && <span className="field-error">{fieldErrors.batchId}</span>}
                </div>

                <div className="form-group">
                    <label htmlFor="name">Medicine Name *</label>
                    <input
                        type="text"
                        id="name"
                        value={formData.name}
                        onChange={(e) => handleInputChange('name', e.target.value)}
                        className={fieldErrors.name ? 'error' : ''}
                        placeholder="e.g., Aspirin 500mg"
                    />
                    {fieldErrors.name && <span className="field-error">{fieldErrors.name}</span>}
                </div>

                <div className="form-group">
                    <label htmlFor="manufacturer">Manufacturer *</label>
                    <input
                        type="text"
                        id="manufacturer"
                        value={formData.manufacturer}
                        onChange={(e) => handleInputChange('manufacturer', e.target.value)}
                        className={fieldErrors.manufacturer ? 'error' : ''}
                        placeholder="e.g., PharmaCorp"
                    />
                    {fieldErrors.manufacturer && <span className="field-error">{fieldErrors.manufacturer}</span>}
                </div>

                <div className="form-group">
                    <label htmlFor="composition">Composition / active ingredients</label>
                    <textarea
                        id="composition"
                        value={formData.composition}
                        onChange={(e) => handleInputChange('composition', e.target.value)}
                        rows={3}
                        placeholder="e.g., Acetylsalicylic acid 500 mg per tablet"
                        className="composition-textarea"
                    />
                </div>

                <div className="form-row">
                    <div className="form-group">
                        <label htmlFor="totalStock">Total stock (units) *</label>
                        <input
                            type="number"
                            id="totalStock"
                            min={1}
                            step={1}
                            value={formData.totalStock}
                            onChange={(e) => handleInputChange('totalStock', e.target.value)}
                            className={fieldErrors.totalStock ? 'error' : ''}
                            placeholder="e.g., 10000"
                        />
                        {fieldErrors.totalStock && (
                            <span className="field-error">{fieldErrors.totalStock}</span>
                        )}
                    </div>

                    <div className="form-group">
                        <label htmlFor="remainingStock">Remaining stock (units) *</label>
                        <input
                            type="number"
                            id="remainingStock"
                            min={0}
                            step={1}
                            value={formData.remainingStock}
                            onChange={(e) => handleInputChange('remainingStock', e.target.value)}
                            className={fieldErrors.remainingStock ? 'error' : ''}
                            placeholder="e.g., 8500"
                        />
                        {fieldErrors.remainingStock && (
                            <span className="field-error">{fieldErrors.remainingStock}</span>
                        )}
                    </div>
                </div>

                <div className="form-row">
                    <div className="form-group">
                        <label htmlFor="mfgDate">Manufacturing Date *</label>
                        <input
                            type="date"
                            id="mfgDate"
                            value={formData.mfgDate}
                            onChange={(e) => handleInputChange('mfgDate', e.target.value)}
                            className={fieldErrors.mfgDate ? 'error' : ''}
                        />
                        {fieldErrors.mfgDate && <span className="field-error">{fieldErrors.mfgDate}</span>}
                    </div>

                    <div className="form-group">
                        <label htmlFor="expDate">Expiry Date *</label>
                        <input
                            type="date"
                            id="expDate"
                            value={formData.expDate}
                            onChange={(e) => handleInputChange('expDate', e.target.value)}
                            className={fieldErrors.expDate ? 'error' : ''}
                        />
                        {fieldErrors.expDate && <span className="field-error">{fieldErrors.expDate}</span>}
                    </div>
                </div>

                <div className="form-group">
                    <label htmlFor="owner">Current Owner *</label>
                    <input
                        type="text"
                        id="owner"
                        value={formData.owner}
                        onChange={(e) => handleInputChange('owner', e.target.value)}
                        className={fieldErrors.owner ? 'error' : ''}
                        placeholder="e.g., Manufacturer_PharmaCorp"
                    />
                    {fieldErrors.owner && <span className="field-error">{fieldErrors.owner}</span>}
                </div>

                <button type="submit" className="submit-button" disabled={loading}>
                    {loading ? (
                        <>
                            <span className="btn-spinner" aria-hidden />
                            Submitting transaction…
                        </>
                    ) : (
                        'Create batch'
                    )}
                </button>
            </form>
        </div>
    );
};

export default AddMedicine;
