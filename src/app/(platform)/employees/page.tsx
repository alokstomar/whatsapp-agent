'use client';
import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Plus, Edit2, Edit3, Trash2, Eye,
  Phone, Building2, ChevronLeft, ChevronRight,
  X, RefreshCw, Users, AlertCircle, Loader2
} from 'lucide-react';
import { getInitials, getAvatarColor, formatTime, cn } from '@/lib/utils';
import type { Employee, EmployeeStatus } from '@/types';
import { useAppStore } from '@/store/useAppStore';
import {
  getEmployeesApi,
  createEmployeeApi,
  updateEmployeeApi,
  deleteSingleEmployeeApi,
} from '@/lib/api';
import Link from 'next/link';

const DEPARTMENTS = ['All', 'Sales', 'HR', 'Operations', 'Finance', 'Marketing'];
const PAGE_SIZE = 10;

const STATUS_COLORS: Record<EmployeeStatus, string> = {
  online: 'bg-emerald-100 text-emerald-700',
  away: 'bg-amber-100 text-amber-700',
  busy: 'bg-red-100 text-red-700',
  offline: 'bg-slate-100 text-slate-500',
};

type SortField = 'name' | 'department' | 'status' | 'lastSeen';

export default function EmployeesPage() {
  const {
    selectedEmployeeIds,
    toggleEmployeeSelection,
    selectAllEmployees,
    clearEmployeeSelection,
    addToast,
  } = useAppStore();

  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [dept, setDept] = useState('All');
  const [status, setStatus] = useState<'all' | EmployeeStatus>('all');
  const [page, setPage] = useState(1);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortAsc, setSortAsc] = useState(true);

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getEmployeesApi({
        search,
        department: dept,
        status,
        limit: 100,
      });
      setEmployees(data || []);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch employees from database');
      addToast({
        title: 'Fetch Error',
        description: err.message || 'Could not load employees',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [search, dept, status, addToast]);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  const filtered = employees
    .filter((e) => {
      const matchSearch =
        !search ||
        e.name.toLowerCase().includes(search.toLowerCase()) ||
        e.phone.includes(search) ||
        e.department.toLowerCase().includes(search.toLowerCase());
      const matchDept = dept === 'All' || e.department === dept;
      const matchStatus = status === 'all' || e.status === status;
      return matchSearch && matchDept && matchStatus;
    })
    .sort((a, b) => {
      let valA = a[sortField] || '';
      let valB = b[sortField] || '';
      if (valA < valB) return sortAsc ? -1 : 1;
      if (valA > valB) return sortAsc ? 1 : -1;
      return 0;
    });

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE) || 1;
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const onlineCount = employees.filter((e) => e.status === 'online').length;

  const isAllPaginatedSelected =
    paginated.length > 0 && paginated.every((e) => selectedEmployeeIds.includes(e.id));

  const handleSelectAll = () => {
    if (isAllPaginatedSelected) {
      clearEmployeeSelection();
    } else {
      selectAllEmployees(paginated.map((e) => e.id));
    }
  };

  const handleEmployeeCreated = (newEmp: Employee) => {
    setEmployees((prev) => [newEmp, ...prev]);
  };

  const handleEmployeeUpdated = (updatedEmp: Employee) => {
    setEmployees((prev) => prev.map((e) => (e.id === updatedEmp.id ? updatedEmp : e)));
  };

  const handleDeleteSingle = async (emp: Employee) => {
    if (!confirm(`Are you sure you want to delete ${emp.name}?`)) return;
    try {
      await deleteSingleEmployeeApi(emp.id);
      setEmployees((prev) => prev.filter((e) => e.id !== emp.id));
      addToast({
        title: 'Employee Deleted',
        description: `${emp.name} has been deleted from database.`,
        type: 'success',
      });
    } catch (err: any) {
      addToast({
        title: 'Delete Failed',
        description: err.message || 'Could not delete employee',
        type: 'error',
      });
    }
  };

  return (
    <div className="p-4 sm:p-6 max-w-[1400px] mx-auto space-y-5 relative pb-24 md:pb-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Employees Directory</h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            {employees.length} total staff · {onlineCount} active online
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#25D366] text-white text-xs sm:text-sm font-semibold hover:bg-[#1db854] transition-all shadow-2xs cursor-pointer"
        >
          <Plus size={16} /> Add Employee
        </button>
      </div>

      {/* Filters Bar */}
      <div className="card p-3 sm:p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by name, phone or department..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full pl-9 pr-4 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:ring-1 focus:ring-[#25D366]/30 transition-all"
          />
        </div>

        <div className="flex items-center gap-2.5 overflow-x-auto pb-1 md:pb-0">
          <div className="flex items-center gap-1 bg-slate-50 p-1 rounded-xl border border-slate-200">
            {DEPARTMENTS.map((d) => (
              <button
                key={d}
                onClick={() => {
                  setDept(d);
                  setPage(1);
                }}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap',
                  dept === d ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
                )}
              >
                {d}
              </button>
            ))}
          </div>

          <button
            onClick={fetchEmployees}
            title="Refresh database records"
            className="p-2.5 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 transition-colors"
          >
            <RefreshCw size={15} className={cn(loading && 'animate-spin')} />
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      {loading && employees.length === 0 ? (
        <div className="card p-12 flex flex-col items-center justify-center text-center space-y-3">
          <Loader2 size={32} className="text-[#25D366] animate-spin" />
          <p className="text-sm font-semibold text-slate-600">Loading database records...</p>
        </div>
      ) : error ? (
        <div className="card p-8 border-red-200 bg-red-50/50 flex flex-col items-center justify-center text-center space-y-3">
          <AlertCircle size={32} className="text-red-500" />
          <p className="text-sm font-semibold text-slate-800">{error}</p>
          <button
            onClick={fetchEmployees}
            className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-semibold hover:bg-red-700"
          >
            Retry Fetching
          </button>
        </div>
      ) : employees.length === 0 ? (
        /* Empty State */
        <div className="card p-12 sm:p-16 flex flex-col items-center justify-center text-center space-y-4 border-dashed border-2 border-slate-200">
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-[#25D366] flex items-center justify-center">
            <Users size={32} />
          </div>
          <div className="max-w-md space-y-1">
            <h3 className="text-base font-bold text-slate-900">No Employees Found</h3>
            <p className="text-xs sm:text-sm text-slate-500">
              The PostgreSQL database is currently empty. Click the button below to register your first staff member.
            </p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#25D366] text-white text-xs sm:text-sm font-semibold hover:bg-[#1db854] transition-all shadow-md cursor-pointer"
          >
            <Plus size={16} /> Add First Employee
          </button>
        </div>
      ) : (
        /* Desktop Table View */
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="p-3.5 pl-4 w-10">
                    <input
                      type="checkbox"
                      checked={isAllPaginatedSelected}
                      onChange={handleSelectAll}
                      className="rounded border-slate-300 text-[#25D366] focus:ring-[#25D366]"
                    />
                  </th>
                  <th className="p-3.5 cursor-pointer" onClick={() => handleSort('name')}>
                    Employee
                  </th>
                  <th className="p-3.5 cursor-pointer" onClick={() => handleSort('department')}>
                    Department & Role
                  </th>
                  <th className="p-3.5">WhatsApp Phone</th>
                  <th className="p-3.5 cursor-pointer" onClick={() => handleSort('status')}>
                    Status
                  </th>
                  <th className="p-3.5 cursor-pointer" onClick={() => handleSort('lastSeen')}>
                    Last Activity
                  </th>
                  <th className="p-3.5 pr-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                {paginated.map((emp) => {
                  const isSelected = selectedEmployeeIds.includes(emp.id);
                  return (
                    <tr
                      key={emp.id}
                      className={cn(
                        'hover:bg-slate-50/80 transition-colors',
                        isSelected && 'bg-emerald-50/40'
                      )}
                    >
                      <td className="p-3.5 pl-4">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleEmployeeSelection(emp.id)}
                          className="rounded border-slate-300 text-[#25D366] focus:ring-[#25D366]"
                        />
                      </td>
                      <td className="p-3.5 font-medium text-slate-900">
                        <div className="flex items-center gap-3">
                          <div className="relative">
                            <div
                              className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold"
                              style={{ background: getAvatarColor(emp.name) }}
                            >
                              {getInitials(emp.name)}
                            </div>
                            <span className={`status-dot absolute -bottom-0.5 -right-0.5 ${emp.status}`} />
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900">{emp.name}</p>
                            <p className="text-[11px] text-slate-400 font-mono">{emp.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-3.5">
                        <p className="font-medium text-slate-800">{emp.department}</p>
                        <p className="text-[11px] text-slate-400">{emp.designation}</p>
                      </td>
                      <td className="p-3.5 font-mono text-slate-600">{emp.phone}</td>
                      <td className="p-3.5">
                        <span className={cn('text-[11px] font-semibold px-2.5 py-0.5 rounded-full capitalize', STATUS_COLORS[emp.status])}>
                          {emp.status}
                        </span>
                      </td>
                      <td className="p-3.5 text-slate-500 text-xs">
                        {formatTime(emp.lastSeen)}
                      </td>
                      <td className="p-3.5 pr-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link href={`/employees/${emp.id}`}>
                            <button title="View Profile" className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-[#25D366] hover:border-[#25D366] transition-all cursor-pointer">
                              <Eye size={14} />
                            </button>
                          </Link>
                          <button
                            title="Edit Details"
                            onClick={() => setEditingEmployee(emp)}
                            className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-indigo-600 hover:border-indigo-500 transition-all cursor-pointer"
                          >
                            <Edit3 size={14} />
                          </button>
                          <button
                            title="Delete Employee"
                            onClick={() => handleDeleteSingle(emp)}
                            className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-red-600 hover:border-red-500 transition-all cursor-pointer"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          {totalPages > 1 && (
            <div className="p-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>
                Showing {(page - 1) * PAGE_SIZE + 1} to {Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length} employees
              </span>
              <div className="flex items-center gap-1">
                <button
                  disabled={page === 1}
                  onClick={() => setPage(page - 1)}
                  className="p-1.5 rounded-lg border border-slate-200 disabled:opacity-40 hover:bg-slate-50"
                >
                  <ChevronLeft size={14} />
                </button>
                <span className="px-3 py-1 font-semibold text-slate-700">
                  Page {page} of {totalPages}
                </span>
                <button
                  disabled={page === totalPages}
                  onClick={() => setPage(page + 1)}
                  className="p-1.5 rounded-lg border border-slate-200 disabled:opacity-40 hover:bg-slate-50"
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Add Employee Modal */}
      {showAddModal && (
        <AddEmployeeModal
          onClose={() => setShowAddModal(false)}
          onSuccess={handleEmployeeCreated}
        />
      )}

      {/* Edit Employee Modal */}
      {editingEmployee && (
        <EditEmployeeModal
          employee={editingEmployee}
          onClose={() => setEditingEmployee(null)}
          onSuccess={handleEmployeeUpdated}
        />
      )}
    </div>
  );
}

function AddEmployeeModal({
  onClose,
  onSuccess,
}: {
  onClose: () => void;
  onSuccess: (emp: Employee) => void;
}) {
  const { addToast } = useAppStore();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [department, setDepartment] = useState('Sales');
  const [designation, setDesignation] = useState('Account Executive');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    // Form Validation
    if (!name.trim()) {
      setFormError('Please enter full name');
      return;
    }
    if (!phone.trim()) {
      setFormError('Please enter WhatsApp phone number');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setFormError('Please enter a valid email address');
      return;
    }

    setSubmitting(true);
    try {
      const created = await createEmployeeApi({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        department,
        designation: designation.trim() || 'Staff Member',
      });

      addToast({
        title: 'Employee Added',
        description: `${created.name} added to PostgreSQL database successfully!`,
        type: 'success',
      });

      onSuccess(created);
      onClose();
    } catch (err: any) {
      setFormError(err.message || 'Failed to save employee to database');
      addToast({
        title: 'Creation Failed',
        description: err.message || 'Error saving employee to backend',
        type: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
      >
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900">Add New Employee</h3>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-6 space-y-4">
          {formError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs font-semibold text-red-600 flex items-center gap-2">
              <AlertCircle size={14} className="shrink-0" />
              {formError}
            </div>
          )}

          <div>
            <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide mb-1 block">
              Full Name *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Aarav Sharma"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:ring-1 focus:ring-[#25D366]/30 transition-all"
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide mb-1 block">
              WhatsApp Phone Number *
            </label>
            <input
              type="tel"
              required
              placeholder="e.g. +919876543210"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:ring-1 focus:ring-[#25D366]/30 transition-all"
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide mb-1 block">
              Email Address *
            </label>
            <input
              type="email"
              required
              placeholder="e.g. aarav.sharma@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:ring-1 focus:ring-[#25D366]/30 transition-all"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide mb-1 block">
                Department
              </label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-1 focus:ring-[#25D366]/30 text-slate-700"
              >
                {DEPARTMENTS.filter((d) => d !== 'All').map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide mb-1 block">
                Designation
              </label>
              <input
                type="text"
                placeholder="e.g. Senior Specialist"
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:ring-1 focus:ring-[#25D366]/30 transition-all"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 py-2.5 rounded-xl bg-[#25D366] text-white text-sm font-semibold hover:bg-[#1db854] transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 size={16} className="animate-spin" /> Saving...
                </>
              ) : (
                'Add Employee'
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

function EditEmployeeModal({
  employee,
  onClose,
  onSuccess,
}: {
  employee: Employee;
  onClose: () => void;
  onSuccess: (emp: Employee) => void;
}) {
  const { addToast } = useAppStore();
  const [name, setName] = useState(employee.name);
  const [phone, setPhone] = useState(employee.phone);
  const [email, setEmail] = useState(employee.email);
  const [department, setDepartment] = useState(employee.department);
  const [designation, setDesignation] = useState(employee.designation || 'Staff Member');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!name.trim()) {
      setFormError('Please enter full name');
      return;
    }
    if (!phone.trim()) {
      setFormError('Please enter WhatsApp phone number');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setFormError('Please enter a valid email address');
      return;
    }

    setSubmitting(true);
    try {
      const updated = await updateEmployeeApi(employee.id, {
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        department,
        designation: designation.trim() || 'Staff Member',
      });

      addToast({
        title: 'Employee Details Updated',
        description: `${updated.name}'s details updated in PostgreSQL successfully!`,
        type: 'success',
      });

      onSuccess(updated);
      onClose();
    } catch (err: any) {
      setFormError(err.message || 'Failed to update employee details');
      addToast({
        title: 'Update Failed',
        description: err.message || 'Error updating employee in database',
        type: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
      >
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900">Edit Employee Details</h3>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-6 space-y-4">
          {formError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs font-semibold text-red-600 flex items-center gap-2">
              <AlertCircle size={14} className="shrink-0" />
              {formError}
            </div>
          )}

          <div>
            <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide mb-1 block">
              Full Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:ring-1 focus:ring-[#25D366]/30 transition-all"
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide mb-1 block">
              WhatsApp Phone Number *
            </label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:ring-1 focus:ring-[#25D366]/30 transition-all"
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide mb-1 block">
              Email Address *
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:ring-1 focus:ring-[#25D366]/30 transition-all"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide mb-1 block">
                Department
              </label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-1 focus:ring-[#25D366]/30 text-slate-700"
              >
                {DEPARTMENTS.filter((d) => d !== 'All').map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide mb-1 block">
                Designation
              </label>
              <input
                type="text"
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:ring-1 focus:ring-[#25D366]/30 transition-all"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 size={16} className="animate-spin" /> Saving...
                </>
              ) : (
                'Save Changes'
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
