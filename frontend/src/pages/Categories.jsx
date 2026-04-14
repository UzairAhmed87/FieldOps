import React, { useState, useEffect } from 'react';
import { getCategories, createCategory, updateCategory as updateCatApi, deleteCategory } from '../api/categoryService';
import { 
  Plus, Layers, Edit2, Trash2, Loader2, X
} from 'lucide-react';

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    fetchData();
  }, [page]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await getCategories({ limit: 12, page });
      setCategories(res.data || []);
      setTotalPages(res.totalPages || 1);
    } catch (err) {
      console.error('Fetch error', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setActionError('');
    try {
      await createCategory({ 
        name: e.target.name.value, 
        description: e.target.description.value 
      });
      setShowModal(false);
      fetchData();
    } catch (err) {
      setActionError('Failed to create category.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateCategory = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setActionError('');
    try {
      await updateCatApi(editingItem.data._id, { 
        name: e.target.name.value, 
        description: e.target.description.value 
      });
      setEditingItem(null);
      fetchData();
    } catch (err) {
      setActionError('Failed to update category.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteCategory = async (catId) => {
    if (confirm('Delete category?')) {
      await deleteCategory(catId);
      fetchData();
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {[1,2,3].map(i => <div key={i} className="h-32 bg-white border border-slate-100 rounded-xl animate-pulse shadow-sm"></div>)}
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight text-primary">Specialties</h1>
          <p className="text-sm font-medium text-slate-500">Manage service categories and operational scopes</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary">
          <Plus size={16} strokeWidth={1.5} className="mr-2" /> New Category
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map(cat => (
          <div key={cat._id} className="card p-5 group hover:border-primary/20 transition-all hover:bg-slate-50/30">
            <div className="flex items-start justify-between mb-4">
              <div className="w-10 h-10 bg-slate-100 text-slate-600 rounded-xl flex items-center justify-center border border-slate-200">
                <Layers size={20} strokeWidth={1.5} />
              </div>
              <div className="flex gap-2">
                 <button onClick={() => setEditingItem({ type: 'category', data: cat })} className="p-1.5 text-slate-300 hover:text-primary transition-colors hover:bg-white rounded-lg">
                  <Edit2 size={16}/>
                </button>
                <button 
                  onClick={() => handleDeleteCategory(cat._id)}
                  className="p-1.5 text-slate-300 hover:text-red-600 transition-colors hover:bg-white rounded-lg"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
            <h3 className="font-bold text-slate-900 tracking-tight">{cat.name}</h3>
            <p className="text-xs text-slate-500 font-medium mt-1 leading-relaxed">{cat.description}</p>
          </div>
        ))}
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-4 pt-4">
          <button disabled={page === 1} onClick={() => setPage(page-1)} className="btn-secondary px-4 py-2 text-sm rounded-lg hover:bg-slate-100 disabled:opacity-50">Previous</button>
          <span className="text-sm font-bold text-slate-500">Page {page} of {totalPages}</span>
          <button disabled={page >= totalPages} onClick={() => setPage(page+1)} className="btn-secondary px-4 py-2 text-sm rounded-lg hover:bg-slate-100 disabled:opacity-50">Next</button>
        </div>
      )}

      {/* Category Modal (Create/Edit) */}
      {(showModal || editingItem) && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
               <span className="font-bold text-slate-900">{editingItem ? 'Edit Category' : 'New Service Category'}</span>
              <button onClick={() => { setShowModal(false); setEditingItem(null); setActionError(''); }} className="p-1 hover:bg-slate-100 rounded-lg"><X size={18} className="text-slate-400"/></button>
            </div>
            <form onSubmit={editingItem ? handleUpdateCategory : handleCreateCategory} className="p-6 space-y-5">
              <div>
                <label className="label-text">Category Name</label>
                <input name="name" required defaultValue={editingItem?.data.name} className="input-field" placeholder="e.g. Electrical Services" />
              </div>
              <div>
                <label className="label-text">Description</label>
                <textarea name="description" required defaultValue={editingItem?.data.description} className="input-field min-h-[100px]" placeholder="Requirements and scope for this category..." rows="3"></textarea>
              </div>
              {actionError && <p className="text-xs font-bold text-red-600 px-1">!<span className="ml-2">{actionError}</span></p>}
              <button disabled={submitting} className="w-full btn-primary py-3 mt-2">
                {submitting ? <Loader2 className="animate-spin" size={20}/> : (editingItem ? 'Save Changes' : 'Create Category')}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Categories;
