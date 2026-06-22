import { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  HiOfficeBuilding, HiPlus, HiPencil, HiTrash, HiX, HiCheck,
  HiUsers, HiSearch, HiEye, HiEyeOff,
} from 'react-icons/hi';

const adminApi = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });
adminApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('adminToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

const EMPTY_FORM = {
  name: '', emailKeyword: '', adminName: '', adminEmail: '', adminPassword: '', description: '',
};

const AdminColleges = () => {
  const [colleges, setColleges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCollege, setEditingCollege] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [impersonating, setImpersonating] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  const fetchColleges = async () => {
    try {
      setLoading(true);
      const { data } = await adminApi.get('/admin/colleges');
      setColleges(data.colleges || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load colleges');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchColleges(); }, []);

  const openAdd = () => {
    setEditingCollege(null);
    setForm(EMPTY_FORM);
    setShowPassword(false);
    setShowModal(true);
  };

  const openEdit = (college) => {
    setEditingCollege(college);
    setForm({
      name: college.name,
      emailKeyword: college.emailKeyword,
      adminName: college.adminName,
      adminEmail: college.adminEmail,
      adminPassword: '',
      description: college.description || '',
    });
    setShowPassword(false);
    setShowModal(true);
  };

  const closeModal = () => { setShowModal(false); setEditingCollege(null); };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingCollege) {
        const payload = { ...form };
        if (!payload.adminPassword) delete payload.adminPassword;
        await adminApi.put(`/admin/colleges/${editingCollege._id}`, payload);
        toast.success('College updated successfully');
      } else {
        await adminApi.post('/admin/colleges', form);
        toast.success('College added successfully');
      }
      closeModal();
      fetchColleges();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (college) => {
    if (!window.confirm(`Delete "${college.name}"? This cannot be undone.`)) return;
    setDeleting(college._id);
    try {
      await adminApi.delete(`/admin/colleges/${college._id}`);
      toast.success('College deleted');
      fetchColleges();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    } finally {
      setDeleting(null);
    }
  };

  const toggleActive = async (college) => {
    try {
      await adminApi.put(`/admin/colleges/${college._id}`, { isActive: !college.isActive });
      toast.success(`College ${college.isActive ? 'deactivated' : 'activated'}`);
      fetchColleges();
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const handleImpersonate = async (college) => {
    if (!college.isActive) {
      toast.error('Cannot impersonate an inactive college');
      return;
    }
    setImpersonating(college._id);
    try {
      const { data } = await adminApi.post(`/admin/colleges/${college._id}/impersonate`);
      localStorage.setItem('collegeAdminToken', data.accessToken);
      localStorage.setItem('collegeData', JSON.stringify(data.college));
      toast.success(`Impersonating ${college.name}`);
      navigate('/college-admin');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to impersonate');
      setImpersonating(null);
    }
  };

  const filtered = colleges.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.emailKeyword.toLowerCase().includes(search.toLowerCase()) ||
    c.adminEmail.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <HiOfficeBuilding className="w-7 h-7 text-primary-500" />
            Manage Colleges
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            Add colleges and configure their email keywords for student signup validation
          </p>
        </div>
        <button
          onClick={openAdd}
          id="add-college-btn"
          className="flex items-center gap-2 px-4 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-medium transition-all shadow-lg shadow-primary-500/20 hover:scale-105"
        >
          <HiPlus className="w-5 h-5" /> Add College
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <HiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
        <input
          type="text"
          placeholder="Search colleges..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9 pr-4 py-2 w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-dark-card text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
      </div>

      {/* College Cards */}
      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-48 bg-gray-100 dark:bg-gray-800 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <HiOfficeBuilding className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-500">
            {search ? 'No colleges match your search' : 'No colleges added yet'}
          </h3>
          {!search && (
            <p className="text-gray-400 text-sm mt-1">
              Click "Add College" to register your first institution
            </p>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map((college) => (
            <div
              key={college._id}
              onClick={() => handleImpersonate(college)}
              className={`bg-white dark:bg-dark-card rounded-2xl p-6 border-2 transition-all cursor-pointer hover:shadow-lg hover:scale-[1.02] ${
                college.isActive
                  ? 'border-gray-100 dark:border-gray-700 hover:border-primary-300 dark:hover:border-primary-700'
                  : 'border-orange-200 dark:border-orange-800/40 opacity-70 cursor-not-allowed'
              } ${impersonating === college._id ? 'opacity-50 animate-pulse' : ''}`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg shadow-lg">
                    {college.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 dark:text-white leading-tight">
                      {college.name}
                    </h3>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      college.isActive
                        ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                        : 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400'
                    }`}>
                      {college.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={(e) => { e.stopPropagation(); openEdit(college); }}
                    className="p-2 text-gray-400 hover:text-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-colors"
                    title="Edit"
                  >
                    <HiPencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); toggleActive(college); }}
                    className="p-2 text-gray-400 hover:text-orange-500 hover:bg-orange-50 dark:hover:bg-orange-900/20 rounded-lg transition-colors"
                    title={college.isActive ? 'Deactivate' : 'Activate'}
                  >
                    {college.isActive ? <HiEyeOff className="w-4 h-4" /> : <HiEye className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDelete(college); }}
                    disabled={deleting === college._id}
                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                    title="Delete"
                  >
                    <HiTrash className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <span className="text-gray-500 w-24 shrink-0">Email Keyword</span>
                  <code className="px-2 py-0.5 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 rounded-md font-mono font-semibold">
                    {college.emailKeyword}
                  </code>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-gray-500 w-24 shrink-0">College Admin</span>
                  <span className="text-gray-700 dark:text-gray-300">{college.adminName}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-gray-500 w-24 shrink-0">Admin Email</span>
                  <span className="text-gray-700 dark:text-gray-300 truncate">{college.adminEmail}</span>
                </div>
              </div>

              {college.stats && (
                <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700 grid grid-cols-3 gap-3">
                  {[
                    { label: 'Students', value: college.stats.studentCount, color: 'text-blue-600' },
                    { label: 'Lost Items', value: college.stats.lostCount, color: 'text-red-500' },
                    { label: 'Found Items', value: college.stats.foundCount, color: 'text-green-500' },
                  ].map((s) => (
                    <div key={s.label} className="text-center">
                      <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
                      <p className="text-xs text-gray-500">{s.label}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-100 dark:border-gray-800">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                {editingCollege ? 'Edit College' : 'Add New College'}
              </h2>
              <button
                onClick={closeModal}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
              >
                <HiX className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  College / University Name *
                </label>
                <input
                  id="college-name-input"
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Mysore University School of Engineering"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Email Keyword *
                  <span className="ml-1 text-gray-400 font-normal">(keyword found in student email)</span>
                </label>
                <input
                  id="email-keyword-input"
                  type="text"
                  required
                  value={form.emailKeyword}
                  onChange={(e) => setForm({ ...form, emailKeyword: e.target.value.toLowerCase() })}
                  placeholder="e.g. muse"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
                {form.emailKeyword && (
                  <p className="text-xs text-gray-500 mt-1.5">
                    ✓ Emails containing <code className="text-primary-500">{form.emailKeyword}</code> will be allowed
                    (e.g. <em>john@{form.emailKeyword}.edu</em> or <em>student{form.emailKeyword}@uni.ac.in</em>)
                  </p>
                )}
              </div>

              <div className="h-px bg-gray-100 dark:bg-gray-800" />
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                College Admin Credentials
              </p>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Admin Name *</label>
                  <input
                    id="admin-name-input"
                    type="text"
                    required={!editingCollege}
                    value={form.adminName}
                    onChange={(e) => setForm({ ...form, adminName: e.target.value })}
                    placeholder="Admin full name"
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Admin Email *</label>
                  <input
                    id="admin-email-input"
                    type="email"
                    required={!editingCollege}
                    value={form.adminEmail}
                    onChange={(e) => setForm({ ...form, adminEmail: e.target.value })}
                    placeholder="directormusem@uni.ac.in"
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Admin Password {editingCollege && <span className="text-gray-400 font-normal">(leave blank to keep current)</span>}
                  {!editingCollege && ' *'}
                </label>
                <div className="relative">
                  <input
                    id="admin-password-input"
                    type={showPassword ? 'text' : 'password'}
                    required={!editingCollege}
                    value={form.adminPassword}
                    onChange={(e) => setForm({ ...form, adminPassword: e.target.value })}
                    placeholder={editingCollege ? 'Leave blank to keep current' : 'Set admin password'}
                    className="w-full px-4 py-2.5 pr-10 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <HiEyeOff className="w-4 h-4" /> : <HiEye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Optional description..."
                  rows={2}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-sm"
                >
                  Cancel
                </button>
                <button
                  id="save-college-btn"
                  type="submit"
                  disabled={saving}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-medium transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-60"
                >
                  {saving ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <HiCheck className="w-4 h-4" />
                  )}
                  {saving ? 'Saving...' : editingCollege ? 'Update College' : 'Add College'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminColleges;
