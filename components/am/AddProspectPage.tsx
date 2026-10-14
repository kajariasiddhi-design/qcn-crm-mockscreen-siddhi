import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  ArrowLeft,
  Search,
  Loader2,
  Plus,
  Trash2,
  CheckCircle2,
  Building2,
  User,
  Check,
} from 'lucide-react';

interface ContactPerson {
  id: string;
  name: string;
  designation: string;
  mobile: string;
  email: string;
}

export interface ProspectFormData {
  gstNumber: string;
  billingName: string;
  registeredAddress: string;
  corporateAddress: string;
  companyName: string;
  brandNames: string[];
  category: string;
  brandType: string;
  clientType: string;
  businessType: string;
  region: string;
  contacts: ContactPerson[];
}

const CATEGORY_OPTIONS = [
  'Auto',
  'BFSI',
  'Consumer Durables',
  'E Commerce Portal',
  'Education',
  'Events & Exhibition',
  'Film Trailer',
  'FMCG',
  'Furniture & Furnishings',
  'Health Services',
  'Healthcare & Hospitals',
  'Hospitality',
  'Industrial Goods',
  'Lifestyle',
  'Organised Retail',
  'Pan Masala, Liquor, Tobacco',
  'Pharma',
  'Real Estate',
  'Shops',
  'Telecom & Handsets',
  'Travel/Tourism',
];
const BRAND_TYPE_OPTIONS = ['National', 'Regional', 'Local'];
const CLIENT_TYPE_OPTIONS = ['Direct', 'Agency'];
const BUSINESS_TYPE_OPTIONS = ['Private', 'Political', 'PSU', 'Government'];
const REGION_OPTIONS = [
  'Andhra Pradesh',
  'Delhi',
  'Gujarat',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'New Delhi',
  'Punjab',
  'Tamil Nadu',
  'Telangana',
  'West Bengal',
];
// The AM's own default region — swap for real territory data once available.
const AM_DEFAULT_REGION = 'Delhi';

const emptyContact = (): ContactPerson => ({
  id: Math.random().toString(36).slice(2, 9),
  name: '',
  designation: '',
  mobile: '',
  email: '',
});

const emptyForm = (): ProspectFormData => ({
  gstNumber: '',
  billingName: '',
  registeredAddress: '',
  corporateAddress: '',
  companyName: '',
  brandNames: [''],
  category: '',
  brandType: '',
  clientType: '',
  businessType: '',
  region: AM_DEFAULT_REGION,
  contacts: [emptyContact()],
});

const SectionCard: React.FC<{
  title: string;
  subtitle?: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}> = ({ title, subtitle, icon, children }) => (
  <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
    <div className="flex items-center gap-2 mb-1">
      <span className="text-blue-600">{icon}</span>
      <h2 className="text-sm font-black text-slate-900">{title}</h2>
    </div>
    {subtitle && <p className="text-[12px] text-slate-500 font-medium mb-4">{subtitle}</p>}
    <div className={subtitle ? 'space-y-4' : 'space-y-4 mt-4'}>{children}</div>
  </div>
);

const FieldLabel: React.FC<{ label: string; optional?: boolean }> = ({
  label,
  optional,
}) => (
  <div className="flex items-center gap-2 mb-1.5">
    <label className="text-[11px] font-bold text-slate-600">{label}</label>
    {optional && (
      <span className="px-1.5 py-0.5 bg-amber-100 text-amber-700 text-[10px] font-black rounded">
        Optional
      </span>
    )}
  </div>
);

const TextInput: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = (
  props,
) => (
  <input
    {...props}
    className={`w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-[13px] font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all ${props.className || ''}`}
  />
);

const Select: React.FC<
  React.SelectHTMLAttributes<HTMLSelectElement> & { children: React.ReactNode }
> = ({ children, className, ...props }) => (
  <select
    {...props}
    className={`w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-[13px] font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20 appearance-none cursor-pointer ${className || ''}`}
  >
    {children}
  </select>
);

// A single-select dropdown with a search box — for option lists too long to scroll comfortably.
const SearchableSelect: React.FC<{
  value: string;
  onChange: (v: string) => void;
  options: string[];
  placeholder: string;
}> = ({ value, onChange, options, placeholder }) => {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setQuery('');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filtered = useMemo(
    () => options.filter((o) => o.toLowerCase().includes(query.toLowerCase())),
    [options, query],
  );

  return (
    <div className="relative" ref={containerRef}>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
        <input
          type="text"
          value={open ? query : value}
          placeholder={placeholder}
          onFocus={() => setOpen(true)}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-[13px] font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        />
      </div>
      {open && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-xl z-[110] max-h-56 overflow-y-auto">
          {filtered.length === 0 && (
            <div className="px-3.5 py-2.5 text-[12px] text-slate-500 font-bold">No matches</div>
          )}
          {filtered.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => {
                onChange(opt);
                setOpen(false);
                setQuery('');
              }}
              className="w-full text-left px-3.5 py-2.5 text-[13px] font-bold text-slate-700 hover:bg-blue-50 flex items-center justify-between"
            >
              {opt} {opt === value && <Check size={13} className="text-blue-600 shrink-0" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

interface AddProspectPageProps {
  onBack: () => void;
  onSubmit: (data: ProspectFormData) => void;
}

const AddProspectPage: React.FC<AddProspectPageProps> = ({
  onBack,
  onSubmit,
}) => {
  const [form, setForm] = useState<ProspectFormData>(emptyForm());
  const [isFetchingGst, setIsFetchingGst] = useState(false);
  const [gstFetched, setGstFetched] = useState(false);

  const set = <K extends keyof ProspectFormData>(
    key: K,
    value: ProspectFormData[K],
  ) => setForm((prev) => ({ ...prev, [key]: value }));

  // Simulated GST lookup — demonstrates the intended UX; wire to the real GST API in production.
  const handleFetchGst = () => {
    if (!form.gstNumber.trim()) return;
    setIsFetchingGst(true);
    setGstFetched(false);
    setTimeout(() => {
      set('billingName', `${form.gstNumber.slice(2, 7).toUpperCase()} Enterprises Pvt. Ltd.`);
      set(
        'registeredAddress',
        '4th Floor, Corporate Towers, Nehru Place, New Delhi - 110019',
      );
      setIsFetchingGst(false);
      setGstFetched(true);
    }, 900);
  };

  const updateBrand = (index: number, value: string) => {
    set(
      'brandNames',
      form.brandNames.map((b, i) => (i === index ? value : b)),
    );
  };
  const addBrand = () => set('brandNames', [...form.brandNames, '']);
  const removeBrand = (index: number) =>
    set(
      'brandNames',
      form.brandNames.filter((_, i) => i !== index),
    );

  const updateContact = (
    id: string,
    field: keyof Omit<ContactPerson, 'id'>,
    value: string,
  ) =>
    set(
      'contacts',
      form.contacts.map((c) => (c.id === id ? { ...c, [field]: value } : c)),
    );
  const addContact = () =>
    set('contacts', [...form.contacts, emptyContact()]);
  const removeContact = (id: string) =>
    set(
      'contacts',
      form.contacts.filter((c) => c.id !== id),
    );

  const hasAtLeastOneBrand = form.brandNames.some((b) => b.trim());
  const hasAtLeastOneCompleteContact = form.contacts.some(
    (c) => c.name.trim() && c.designation.trim() && c.mobile.trim() && c.email.trim(),
  );

  const isValid =
    form.corporateAddress.trim() &&
    form.companyName.trim() &&
    hasAtLeastOneBrand &&
    form.category &&
    form.brandType &&
    form.clientType &&
    form.businessType &&
    form.region.trim() &&
    hasAtLeastOneCompleteContact;

  const handleSubmit = () => {
    if (!isValid) return;
    onSubmit({
      ...form,
      brandNames: form.brandNames.filter((b) => b.trim()),
      contacts: form.contacts.filter(
        (c) => c.name.trim() && c.designation.trim() && c.mobile.trim() && c.email.trim(),
      ),
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 p-8 max-w-[900px] mx-auto animate-in fade-in duration-500 pb-24">
      <button
        onClick={onBack}
        className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 mb-6"
      >
        <ArrowLeft size={14} /> Back to Accounts
      </button>

      <div className="mb-8">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
          Add Prospect
        </h1>
        <p className="text-sm text-slate-500 font-medium mt-1">
          Log a new lead from AdEx data or something you've spotted out of
          home. GST details are optional at this stage — vendor registration
          (GST, ERP client code) happens separately, closer to the first
          proposal.
        </p>
      </div>

      <div className="space-y-6">
        <SectionCard
          title="GST & Registration"
          subtitle="Optional at this stage. If you already have the GST number, fetching it will fill in the registered business details for you."
          icon={<Search size={16} />}
        >
          <div>
            <FieldLabel label="GST Number" optional />
            <div className="flex gap-2">
              <TextInput
                value={form.gstNumber}
                onChange={(e) => {
                  set('gstNumber', e.target.value.toUpperCase());
                  setGstFetched(false);
                }}
                placeholder="e.g. 07AABCU9603R1ZM"
                className="flex-1"
              />
              <button
                onClick={handleFetchGst}
                disabled={!form.gstNumber.trim() || isFetchingGst}
                className="flex items-center gap-1.5 px-4 py-2.5 bg-indigo-50 text-indigo-600 border border-indigo-100 rounded-xl text-[12px] font-black hover:bg-indigo-100 transition-all disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
              >
                {isFetchingGst ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Search size={14} />
                )}
                Fetch via GST
              </button>
            </div>
            {gstFetched && (
              <p className="text-[11px] font-bold text-emerald-600 flex items-center gap-1 mt-1.5">
                <CheckCircle2 size={12} /> Business details fetched below —
                review and edit if needed.
              </p>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <FieldLabel label="Billing Name (Registered Name)" optional />
              <TextInput
                value={form.billingName}
                onChange={(e) => set('billingName', e.target.value)}
                placeholder="Auto-fetched, or enter manually"
              />
            </div>
            <div>
              <FieldLabel label="Registered Address" optional />
              <TextInput
                value={form.registeredAddress}
                onChange={(e) => set('registeredAddress', e.target.value)}
                placeholder="Auto-fetched, or enter manually"
              />
            </div>
          </div>
        </SectionCard>

        <SectionCard title="Company Details" icon={<Building2 size={16} />}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <FieldLabel label="Company Name" />
              <TextInput
                value={form.companyName}
                onChange={(e) => set('companyName', e.target.value)}
                placeholder="e.g. Titan Company Ltd."
              />
            </div>
            <div>
              <FieldLabel label="Corporate Office Address" />
              <TextInput
                value={form.corporateAddress}
                onChange={(e) => set('corporateAddress', e.target.value)}
                placeholder="Where the sales relationship is managed from"
              />
            </div>
            <div>
              <FieldLabel label="Category" />
              <SearchableSelect
                value={form.category}
                onChange={(v) => set('category', v)}
                options={CATEGORY_OPTIONS}
                placeholder="Search categories..."
              />
            </div>
            <div>
              <FieldLabel label="Brand Type" />
              <Select
                value={form.brandType}
                onChange={(e) => set('brandType', e.target.value)}
              >
                <option value="">Select brand type</option>
                {BRAND_TYPE_OPTIONS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <FieldLabel label="Client Type" />
              <Select
                value={form.clientType}
                onChange={(e) => set('clientType', e.target.value)}
              >
                <option value="">Select client type</option>
                {CLIENT_TYPE_OPTIONS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <FieldLabel label="Business Type" />
              <Select
                value={form.businessType}
                onChange={(e) => set('businessType', e.target.value)}
              >
                <option value="">Select business type</option>
                {BUSINESS_TYPE_OPTIONS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <FieldLabel label="Region" />
              <SearchableSelect
                value={form.region}
                onChange={(v) => set('region', v)}
                options={REGION_OPTIONS}
                placeholder="Search regions..."
              />
              <p className="text-[11px] text-slate-500 font-medium mt-1">
                Set from your territory — change if this prospect belongs to
                another region.
              </p>
            </div>
          </div>
        </SectionCard>

        <SectionCard
          title="Brand Names"
          subtitle="At least one brand is required — add more if this company owns several."
          icon={<Building2 size={16} />}
        >
          <div className="space-y-2">
            {form.brandNames.map((brand, i) => (
              <div key={i} className="flex items-center gap-2">
                <TextInput
                  value={brand}
                  onChange={(e) => updateBrand(i, e.target.value)}
                  placeholder="e.g. Sonata"
                  className="flex-1"
                />
                {form.brandNames.length > 1 && (
                  <button
                    onClick={() => removeBrand(i)}
                    className="p-2.5 text-slate-400 hover:text-rose-500 shrink-0"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            ))}
          </div>
          <button
            onClick={addBrand}
            className="flex items-center gap-1.5 text-[12px] font-black text-blue-600 hover:underline"
          >
            <Plus size={13} /> Add Another Brand
          </button>
        </SectionCard>

        <SectionCard
          title="Contact Persons"
          subtitle="At least one full contact is required — add more if there are several POCs."
          icon={<User size={16} />}
        >
          <div className="space-y-4">
            {form.contacts.map((contact, i) => (
              <div
                key={contact.id}
                className="p-4 bg-slate-50 rounded-2xl border border-slate-100"
              >
                <div className="flex items-center justify-between mb-3">
                  <p className="text-[11px] font-black text-slate-500">
                    Contact {i + 1}
                  </p>
                  {form.contacts.length > 1 && (
                    <button
                      onClick={() => removeContact(contact.id)}
                      className="text-slate-400 hover:text-rose-500"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <FieldLabel label="Name" />
                    <TextInput
                      value={contact.name}
                      onChange={(e) =>
                        updateContact(contact.id, 'name', e.target.value)
                      }
                      placeholder="e.g. Anand Kumar"
                    />
                  </div>
                  <div>
                    <FieldLabel label="Designation" />
                    <TextInput
                      value={contact.designation}
                      onChange={(e) =>
                        updateContact(
                          contact.id,
                          'designation',
                          e.target.value,
                        )
                      }
                      placeholder="e.g. Brand Manager"
                    />
                  </div>
                  <div>
                    <FieldLabel label="Mobile Number" />
                    <TextInput
                      value={contact.mobile}
                      onChange={(e) =>
                        updateContact(contact.id, 'mobile', e.target.value)
                      }
                      placeholder="e.g. +91 98765 43210"
                    />
                  </div>
                  <div>
                    <FieldLabel label="Email ID" />
                    <TextInput
                      type="email"
                      value={contact.email}
                      onChange={(e) =>
                        updateContact(contact.id, 'email', e.target.value)
                      }
                      placeholder="e.g. anand.k@brand.com"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
          <button
            onClick={addContact}
            className="flex items-center gap-1.5 text-[12px] font-black text-blue-600 hover:underline"
          >
            <Plus size={13} /> Add Another Contact
          </button>
        </SectionCard>

        <button
          onClick={handleSubmit}
          disabled={!isValid}
          className="w-full py-4 bg-blue-600 text-white rounded-2xl text-sm font-black shadow-xl shadow-blue-200 hover:bg-blue-700 transition-all disabled:opacity-50 disabled:grayscale disabled:cursor-not-allowed"
        >
          Add Prospect
        </button>
      </div>
    </div>
  );
};

export default AddProspectPage;
