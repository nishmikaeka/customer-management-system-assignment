import { X, User, Phone, MapPin, Calendar, CreditCard, Users as UsersIcon } from 'lucide-react';
import type { Customer } from '../../types/customer';

interface CustomerDetailProps {
  customer: Customer;
  onClose: () => void;
  onEdit: (customer: Customer) => void;
}

export default function CustomerDetail({ customer, onClose, onEdit }: CustomerDetailProps) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" style={{ maxWidth: 800 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header flex-col sm:flex-row items-start sm:items-center gap-6">
          <div className="flex items-center gap-4">
            <div className="avatar-placeholder">
              <User size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold">{customer.name}</h2>
              <div className="flex items-center gap-2">
                <span className="badge badge-gray">ID: #{customer.id}</span>
              </div>
            </div>
          </div>
          <button className="btn btn-sm btn-secondary btn-square ml-auto sm:ml-0" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-body custom-scrollbar">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Left Column: Personal Data */}
            <div className="space-y-6">
              <div className="section-title">Personal Details</div>
              <div className="card" style={{ padding: '20px', borderStyle: 'dashed' }}>
                <div className="space-y-4">
                  <div className="flex items-center gap-12">
                    <div className="w-8 h-8 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
                      <CreditCard size={16} />
                    </div>
                    <div>
                      <div className="text-xs text-muted uppercase font-bold tracking-wider">NIC Number</div>
                      <div className="font-semibold text-gray-900">{customer.nicNumber}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-12">
                    <div className="w-8 h-8 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
                      <Calendar size={16} />
                    </div>
                    <div>
                      <div className="text-xs text-muted uppercase font-bold tracking-wider">Date of Birth</div>
                      <div className="font-semibold text-gray-900">{customer.dateOfBirth ? String(customer.dateOfBirth) : '—'}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Contact Data */}
            <div className="space-y-6">
              <div className="section-title">Contact Information</div>
              <div className="card" style={{ padding: '20px', borderStyle: 'dashed' }}>
                <div className="space-y-4">
                  {customer.mobileNumbers && customer.mobileNumbers.length > 0 ? (
                    customer.mobileNumbers.map((num, i) => (
                      <div key={i} className="flex items-center gap-12">
                        <div className="w-8 h-8 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
                          <Phone size={16} />
                        </div>
                        <div>
                          <div className="text-xs text-muted uppercase font-bold tracking-wider">Mobile ({i + 1})</div>
                          <div className="font-semibold text-gray-900">{num}</div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-sm text-muted py-8 text-center italic">No mobile numbers registered</div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-10 space-y-6">
            <div className="section-title">Registered Addresses</div>
            {customer.addresses && customer.addresses.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {customer.addresses.map((addr, i) => (
                  <div key={i} className="address-badge" style={{ padding: '20px', alignItems: 'flex-start' }}>
                    <div className="w-10 h-10 rounded-xl bg-gray-100 text-gray-500 flex items-center justify-center shrink-0 mt-1">
                      <MapPin size={20} />
                    </div>
                    <div className="space-y-1">
                      <div className="text-xs text-muted uppercase font-bold tracking-wider">Address {i + 1}</div>
                      <div className="font-bold text-gray-900">{addr.addressLine1}</div>
                      {addr.addressLine2 && <div className="text-sm font-medium text-gray-600">{addr.addressLine2}</div>}
                      <div className="flex items-center gap-4 mt-2">
                         <span className="badge badge-gray">{addr.cityName || 'City '+addr.cityId}</span>
                         <span className="badge badge-gray">{addr.countryName || 'Country '+addr.countryId}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="card bg-gray-50/50 border-dashed py-12 text-center text-muted italic text-sm">
                No address information available
              </div>
            )}
          </div>

          {customer.familyMembers && customer.familyMembers.length > 0 && (
            <div className="mt-10 space-y-6">
              <div className="section-title">Family Relationships</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {customer.familyMembers.map((fm) => (
                  <div key={fm.id} className="flex items-center gap-4 bg-white border border-gray-100 p-4 rounded-2xl shadow-sm hover:border-orange-200 transition-all">
                    <div className="w-10 h-10 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
                      <UsersIcon size={18} />
                    </div>
                    <div className="overflow-hidden">
                      <div className="font-bold text-sm truncate">{fm.name}</div>
                      <div className="text-[10px] text-muted font-mono">{fm.nicNumber}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Close Detail</button>
          <button className="btn btn-primary" onClick={() => onEdit(customer)}>Edit Customer</button>
        </div>
      </div>
    </div>
  );
}
