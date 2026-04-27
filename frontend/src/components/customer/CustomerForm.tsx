import { useState, useEffect, useCallback } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { Plus, Trash2, X, User, MapPin, Users as UsersIcon, Search, Loader2 } from 'lucide-react';
import TagInput from '../common/TagInput';
import { useMasterData } from '../../hooks/useMasterData';
import { customerApi } from '../../services/api';
import type { Customer, Address } from '../../types/customer';

const emptyAddress: Address = { addressLine1: '', addressLine2: '', cityId: '', countryId: '' };

interface CustomerFormProps {
  initial?: Customer | null;
  onSave: (customer: Customer) => void;
  onCancel?: () => void;
}

export default function CustomerForm({ initial = null, onSave, onCancel }: CustomerFormProps) {
  const { countries, getCitiesForCountry } = useMasterData();

  const [form, setForm] = useState<Customer>({
    name: '',
    dateOfBirth: null,
    nicNumber: '',
    mobileNumbers: [],
    addresses: [{ ...emptyAddress }],
    familyMemberIds: [],
  });

  const [errors, setErrors] = useState<Record<string, string | null>>({});
  const [saving, setSaving] = useState(false);

  // Search state for family selection
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState<Customer[]>([]);
  const [searching, setSearching] = useState(false);
  const [selectedFamily, setSelectedFamily] = useState<Customer[]>([]);

  useEffect(() => {
    if (initial) {
      setForm({
        name: initial.name || '',
        dateOfBirth: initial.dateOfBirth ? new Date(initial.dateOfBirth) : null,
        nicNumber: initial.nicNumber || '',
        mobileNumbers: initial.mobileNumbers || [],
        addresses: (initial.addresses || []).length > 0
          ? (initial.addresses || []).map((a) => ({
            addressLine1: a.addressLine1 || '',
            addressLine2: a.addressLine2 || '',
            cityId: a.cityId || '',
            countryId: a.countryId || '',
          }))
          : [{ ...emptyAddress }],
        familyMemberIds: (initial.familyMembers || []).map((f) => f.id).filter((id): id is number => id !== undefined),
      });
      setSelectedFamily(initial.familyMembers || []);
    } else {
      setForm({
        name: '',
        dateOfBirth: null,
        nicNumber: '',
        mobileNumbers: [],
        addresses: [{ ...emptyAddress }],
        familyMemberIds: [],
      });
      setSelectedFamily([]);
    }
  }, [initial]);

  // Debounced Search logic for family members
  useEffect(() => {
    if (searchTerm.trim().length < 2) {
      setSearchResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await customerApi.getAll(0, 5, searchTerm);
        // Exclude the current customer being edited and already selected ones
        setSearchResults(res.data.content.filter(c =>
          c.id !== initial?.id &&
          !form.familyMemberIds?.includes(c.id as number)
        ));
      } catch (_) {
      } finally {
        setSearching(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [searchTerm, form.familyMemberIds, initial?.id]);

  const setField = (field: keyof Customer, value: any) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: null }));
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.dateOfBirth) e.dateOfBirth = 'Date of birth is required';

    const nic = form.nicNumber.trim();
    if (!nic) {
      e.nicNumber = 'NIC is required';
    } else {
      const isSriLanka = form.addresses[0]?.countryId === 1;
      if (isSriLanka) {
        if (nic.length !== 10 && nic.length !== 12) e.nicNumber = 'Sri Lankan NIC must be 10 or 12 characters';
      } else {
        if (nic.length < 5 || nic.length > 20) e.nicNumber = 'NIC must be 5-20 characters';
      }
    }

    if (form.mobileNumbers.length === 0) e.mobileNumbers = 'At least one mobile number is required';

    const addrErrors: string[] = [];
    const activeAddresses = form.addresses.filter(a => a.addressLine1.trim() || a.addressLine2.trim() || String(a.cityId) || String(a.countryId));

    activeAddresses.forEach((addr, i) => {
      if (!addr.addressLine1.trim()) addrErrors.push(`Address ${i + 1}: Line 1 missing`);
      if (!addr.cityId) addrErrors.push(`Address ${i + 1}: City missing`);
    });
    if (addrErrors.length > 0) e.addresses = addrErrors.join(', ');

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      const activeAddresses = form.addresses.filter(a => a.addressLine1.trim() || a.addressLine2.trim() || String(a.cityId) || String(a.countryId));
      const payload: Customer = {
        ...form,
        dateOfBirth: form.dateOfBirth instanceof Date ? form.dateOfBirth.toISOString().split('T')[0] : form.dateOfBirth,
        addresses: activeAddresses.map(a => ({ ...a, cityId: Number(a.cityId), countryId: Number(a.countryId) }))
      };
      const result = initial?.id ? await customerApi.update(initial.id, payload) : await customerApi.create(payload);
      onSave(result.data);
    } finally {
      setSaving(false);
    }
  };

  const addAddress = () => setField('addresses', [...form.addresses, { ...emptyAddress }]);
  const removeAddress = (i: number) => {
    const next = form.addresses.filter((_, idx) => idx !== i);
    setField('addresses', next.length > 0 ? next : [{ ...emptyAddress }]);
  };

  const updateAddress = (i: number, field: keyof Address, value: any) => {
    const updated = form.addresses.map((a, idx) => {
      if (idx !== i) return a;
      const next = { ...a, [field]: value };
      if (field === 'countryId') next.cityId = '';
      return next;
    });
    setField('addresses', updated);
  };

  const addFamily = (c: Customer) => {
    if (!c.id) return;
    setForm(prev => ({ ...prev, familyMemberIds: [...(prev.familyMemberIds || []), c.id as number] }));
    setSelectedFamily(prev => [...prev, c]);
    setSearchTerm('');
    setSearchResults([]);
  };

  const removeFamily = (id: number) => {
    setForm(prev => ({ ...prev, familyMemberIds: prev.familyMemberIds?.filter(x => x !== id) }));
    setSelectedFamily(prev => prev.filter(c => c.id !== id));
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col h-full max-h-[90vh]">
      <div className="modal-header">
        <div className="flex items-center gap-12">
          <div className="w-10 h-10 rounded-xl bg-orange-600 text-white flex items-center justify-center">
            <User size={20} />
          </div>
          <div>
            <h2 className="text-xl font-bold">{initial?.id ? 'Edit Customer' : 'New Customer'}</h2>
            <p className="text-xs text-muted font-semibold uppercase tracking-wider">{initial?.id ? `Modifying Profile #${initial.id}` : 'Fill in the details to register'}</p>
          </div>
        </div>
        <button type="button" className="btn btn-sm btn-secondary btn-square" onClick={onCancel}><X size={18} /></button>
      </div>

      <div className="modal-body space-y-10 custom-scrollbar">
        {/* Essential Information */}
        <div className="space-y-6">
          <div className="section-title">Essential Information</div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
            <div className="form-group">
              <label className="form-label">Full Name <span className="text-orange-600">*</span></label>
              <input className={`form-input ${errors.name ? 'error' : ''}`} value={form.name} onChange={(e) => setField('name', e.target.value)} placeholder="e.g. John Doe" />
              {errors.name && <p className="form-error">{errors.name}</p>}
            </div>
            <div className="form-group">
              <label className="form-label">NIC Number <span className="text-orange-600">*</span></label>
              <input className={`form-input text-mono ${errors.nicNumber ? 'error' : ''}`} value={form.nicNumber} onChange={(e) => setField('nicNumber', e.target.value.toUpperCase())} placeholder="Identity card" />
              {errors.nicNumber && <p className="form-error">{errors.nicNumber}</p>}
            </div>
            <div className="form-group">
              <label className="form-label">Date of Birth <span className="text-orange-600">*</span></label>
              <DatePicker selected={form.dateOfBirth instanceof Date ? form.dateOfBirth : null} onChange={(d) => setField('dateOfBirth', d)} dateFormat="yyyy-MM-dd" showYearDropdown scrollableYearDropdown className={`form-input w-full ${errors.dateOfBirth ? 'error' : ''}`} />
              {errors.dateOfBirth && <p className="form-error">{errors.dateOfBirth}</p>}
            </div>
            <div className="form-group">
              <label className="form-label">Mobile Numbers <span className="text-orange-600">*</span></label>
              <TagInput value={form.mobileNumbers} onChange={(v) => setField('mobileNumbers', v)} isPhoneNumber={true} />
              {errors.mobileNumbers && <p className="form-error">{errors.mobileNumbers}</p>}
            </div>
          </div>
        </div>

        {/* Addresses */}
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <div className="section-title">Office & Home Addresses</div>
            <button type="button" className="btn btn-sm btn-secondary" onClick={addAddress}><Plus size={14} /> Add New</button>
          </div>
          {errors.addresses && <p className="form-error mb-4">{errors.addresses}</p>}
          <div className="space-y-4">
            {form.addresses.map((addr, i) => (
              <div key={i} className="relative p-6 border border-gray-100 rounded-2xl bg-gray-50/30 hover:bg-white hover:border-orange-200 transition-all shadow-sm">
                <button type="button" className="absolute top-4 right-4 p-2 text-gray-400 hover:text-red-500 rounded-lg" onClick={() => removeAddress(i)}><Trash2 size={16} /></button>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4">
                  <div className="form-group">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Street Address</label>
                    <input className="form-input bg-white" value={addr.addressLine1} onChange={(e) => updateAddress(i, 'addressLine1', e.target.value)} placeholder="Line 1" />
                  </div>
                  <div className="form-group">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Address Line 2 (Optional)</label>
                    <input className="form-input bg-white" value={addr.addressLine2} onChange={(e) => updateAddress(i, 'addressLine2', e.target.value)} placeholder="Line 2" />
                  </div>
                  <div className="form-group">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Country</label>
                    <select className="form-select bg-white" value={addr.countryId} onChange={(e) => updateAddress(i, 'countryId', Number(e.target.value))}>
                      <option value="">Select country</option>
                      {countries.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400">City</label>
                    <select className="form-select bg-white" value={addr.cityId} onChange={(e) => updateAddress(i, 'cityId', Number(e.target.value))} disabled={!addr.countryId}>
                      <option value="">Select city</option>
                      {getCitiesForCountry(Number(addr.countryId)).map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Family Selection */}
        <div className="space-y-6 pb-10">
          <div className="section-title">Family Member Links</div>
          <div className="relative">
            <div className="search-bar w-full border-gray-200 focus-within:border-orange-500 shadow-sm transition-all">
              {searching ? <Loader2 size={15} className="spin text-orange-600" /> : <Search size={15} className="text-gray-400" />}
              <input value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Start typing name or NIC to link relatives..." className="flex-1" />
            </div>

            {searchResults.length > 0 && (
              <div className="absolute z-10 left-0 right-0 mt-2 bg-white border border-gray-100 rounded-2xl shadow-xl overflow-hidden max-h-60 overflow-y-auto animate-in fade-in zoom-in-95 duration-200">
                {searchResults.map(c => (
                  <button key={c.id} type="button" onClick={() => addFamily(c)} className="w-full flex items-center justify-between px-6 py-4 hover:bg-orange-50 border-b border-gray-50 text-left transition-all">
                    <div>
                      <div className="font-bold text-gray-900">{c.name}</div>
                      <div className="text-[11px] text-gray-400 font-mono tracking-tight italic">{c.nicNumber}</div>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Plus size={14} />
                    </div>
                    <Plus size={14} className="text-orange-600 lg:hidden" />
                  </button>
                ))}
              </div>
            )}
            {searchTerm.length >= 2 && !searching && searchResults.length === 0 && (
              <p className="text-[11px] text-orange-500 mt-2 ml-4 font-medium italic">No results found for your search.</p>
            )}
          </div>

          <div className="flex flex-wrap gap-2 mt-4 min-h-[40px]">
            {selectedFamily.length === 0 ? (
              <p className="text-xs text-gray-300 italic py-2">Select family members to create relations...</p>
            ) : (
              selectedFamily.map(c => (
                <div key={c.id} className="flex items-center gap-2 bg-gray-900 text-white px-3 py-1.5 rounded-full text-[11px] font-bold shadow-lg shadow-gray-200 group animate-in fade-in scale-95 duration-200">
                  <UsersIcon size={12} className="text-orange-400" />
                  <span>{c.name}</span>
                  <button type="button" onClick={() => c.id && removeFamily(c.id)} className="p-1 hover:bg-white/20 rounded-full transition-colors"><X size={12} /></button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="modal-footer">
        <button type="button" className="btn btn-secondary px-8 h-12" onClick={onCancel}>Discard</button>
        <button type="submit" className="btn btn-primary px-10 h-12" disabled={saving}>{saving ? 'Processing...' : initial?.id ? 'Save Changes' : 'Complete Registration'}</button>
      </div>
    </form>
  );
}
