import { useState, useEffect, useCallback } from 'react';
import { Search, Plus, Eye, Pencil, Trash2, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import { customerApi } from '../services/api';
import CustomerDetail from '../components/customer/CustomerDetail';
import CustomerForm from '../components/customer/CustomerForm';
import ConfirmModal from '../components/common/ConfirmModal';
import type { Customer } from '../types/customer';

export default function CustomerList() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(0);
  const [pageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [selected, setSelected] = useState<Customer | null>(null);
  const [editing, setEditing] = useState<Partial<Customer> | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Customer | null>(null);

  // Debounce search input
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(0); // Reset to page 0 on new search
    }, 500);
    return () => clearTimeout(t);
  }, [search]);

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await customerApi.getAll(page, pageSize, debouncedSearch || undefined);
      setCustomers(res.data.content);
      setTotalPages(res.data.totalPages);
      setTotalElements(res.data.totalElements);
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, debouncedSearch]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const openDetail = async (id: number | string) => {
    try {
      const res = await customerApi.getById(id);
      setSelected(res.data);
    } catch (_) { }
  };

  const openEdit = async (id: number | string) => {
    try {
      const res = await customerApi.getById(id);
      setEditing(res.data);
      setSelected(null);
    } catch (_) { }
  };

  const handleSave = () => {
    toast.success(editing?.id ? 'Customer updated!' : 'Customer created!');
    setEditing(null);
    fetchCustomers();
  };

  const handleDelete = async () => {
    if (!deleteTarget?.id) return;
    try {
      await customerApi.delete(deleteTarget.id);
      toast.success('Customer deleted');
      setDeleteTarget(null);
      fetchCustomers();
    } catch (_) { }
  };

  return (
    <div>
      <div className="page-header flex-col sm:flex-row items-start sm:items-center gap-6">
        <div className="flex-1">
          <div className="flex items-center gap-4">
            <h1>Customers</h1>
            {totalElements > 0 && (
              <span className="badge badge-orange py-1 px-3 rounded-full text-[11px] font-bold">
                {totalElements.toLocaleString()} TOTAL
              </span>
            )}
          </div>
          <p>Manage all customer records</p>
        </div>
        <div className="flex items-center gap-8 w-full sm:w-auto">
          <button className="btn btn-secondary btn-sm" onClick={fetchCustomers}>
            <RefreshCw size={14} className={loading ? 'spin' : ''} />
          </button>
          <button className="btn btn-primary flex-1 sm:flex-none justify-center" onClick={() => setEditing({})}>
            <Plus size={16} /> New Customer
          </button>
        </div>
      </div>

      <div className="page-body">
        {/* Search */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 mb-16">
          <div className="search-bar w-full sm:max-w-md">
            <Search size={15} className="search-icon" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or NIC..."
            />
          </div>
        </div>

        {/* Table */}
        {loading && customers.length === 0 ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}>
            <div className="spinner" style={{ width: 32, height: 32 }} />
          </div>
        ) : customers.length === 0 ? (
          <div className="empty-state">
            <svg width="48" height="48" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <h3>No customers found</h3>
            <p>{search ? 'Try a different search term' : 'Create your first customer to get started'}</p>
          </div>
        ) : (
          <>
            <div className={`responsive-table ${loading ? 'opacity-50' : ''}`}>
              <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Name</th>
                    <th>NIC Number</th>
                    <th>Date of Birth</th>
                    <th>Mobile Numbers</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map((c, idx) => (
                    <tr key={c.id}>
                      <td className="text-muted text-sm">{page * pageSize + idx + 1}</td>
                      <td style={{ fontWeight: 600 }}>{c.name}</td>
                      <td className="text-mono" style={{ fontSize: 13 }}>{c.nicNumber}</td>
                      <td>{c.dateOfBirth ? String(c.dateOfBirth) : '—'}</td>
                      <td>
                        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                          {c.mobileNumbers && c.mobileNumbers.length > 0
                            ? c.mobileNumbers.slice(0, 2).map((num, i) => (
                              <span key={i} className="badge badge-gray text-mono">{num}</span>
                            ))
                            : <span className="text-muted text-sm">—</span>}
                          {c.mobileNumbers && c.mobileNumbers.length > 2 && (
                            <span className="badge badge-gray">+{c.mobileNumbers.length - 2}</span>
                          )}
                        </div>
                      </td>
                      <td>
                        <div className="flex items-center gap-8">
                          <button className="btn btn-sm btn-secondary" title="View" onClick={() => c.id && openDetail(c.id)}>
                            <Eye size={13} />
                          </button>
                          <button className="btn btn-sm btn-secondary" title="Edit" onClick={() => c.id && openEdit(c.id)}>
                            <Pencil size={13} />
                          </button>
                          <button className="btn btn-sm btn-danger" title="Delete" onClick={() => setDeleteTarget(c)}>
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

            {/* Pagination Controls */}
            <div className="pagination-container">
              <div className="text-sm text-muted">
                Showing {page * pageSize + 1} to {Math.min((page + 1) * pageSize, totalElements)} of {totalElements}
              </div>
              <div className="flex items-center gap-8">
                <button 
                  className="btn btn-link btn-sm" 
                  disabled={page === 0 || loading}
                  onClick={() => setPage(p => p - 1)}
                >
                  Previous
                </button>
                <div className="flex items-center gap-4">
                  {[...Array(totalPages)].map((_, i) => (
                    <button
                      key={i}
                      className={`btn btn-sm btn-square ${page === i ? 'btn-primary' : 'btn-secondary'}`}
                      disabled={loading}
                      onClick={() => setPage(i)}
                      style={{ minWidth: 32 }}
                    >
                      {i + 1}
                    </button>
                  )).slice(Math.max(0, page - 2), Math.min(totalPages, page + 3))}
                </div>
                <button 
                  className="btn btn-link btn-sm" 
                  disabled={page >= totalPages - 1 || loading}
                  onClick={() => setPage(p => p + 1)}
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Detail Modal */}
      {selected && (
        <CustomerDetail
          customer={selected}
          onClose={() => setSelected(null)}
          onEdit={(c) => c.id && openEdit(c.id)}
        />
      )}

      {/* Create/Edit Modal */}
      {editing !== null && (
        <div className="modal-overlay" onClick={() => setEditing(null)}>
          <div className="modal" style={{ maxWidth: 800 }} onClick={(e) => e.stopPropagation()}>
            <CustomerForm
              initial={editing?.id ? (editing as Customer) : null}
              onSave={handleSave}
              onCancel={() => setEditing(null)}
            />
          </div>
        </div>
      )}

      {/* Confirm Delete */}
      <ConfirmModal
        isOpen={!!deleteTarget}
        title="Delete Customer"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
