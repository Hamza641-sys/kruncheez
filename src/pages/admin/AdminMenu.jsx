import { useState, useEffect } from 'react';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Edit2, Trash2, Search, X, Check, ToggleLeft, ToggleRight, Tag } from 'lucide-react';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../firebase/config';
import { menuCategories as defaultCategories } from '../../data/menuData';
import toast from 'react-hot-toast';

const toastStyle = { style: { background: '#1A1A1A', color: '#fff', border: '1px solid #E31E24' } };

const emptyItem = { name: '', price: '', category: 'burgers', description: '', img: '', badge: '', available: true };
const emptyCategory = { name: '', icon: '🍴', description: '' };

const AdminMenu = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState(emptyItem);
  const [saving, setSaving] = useState(false);

  // Category management
  const [categories, setCategories] = useState(defaultCategories);
  const [showCatForm, setShowCatForm] = useState(false);
  const [catForm, setCatForm] = useState(emptyCategory);
  const [catSaving, setCatSaving] = useState(false);

  const fetchItems = async () => {
    const snap = await getDocs(collection(db, 'menu'));
    setItems(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    setLoading(false);
  };

  // Load categories from Firestore (custom ones) + merge with defaults
  const fetchCategories = async () => {
    try {
      const snap = await getDocs(collection(db, 'menuCategories'));
      if (!snap.empty) {
        const firestoreCats = snap.docs.map(d => ({ firestoreId: d.id, ...d.data() }));
        // Merge: defaults first, then add any custom ones not in defaults
        const defaultIds = defaultCategories.map(c => c.id);
        const customOnly = firestoreCats.filter(c => !defaultIds.includes(c.id));
        setCategories([...defaultCategories, ...customOnly]);
      }
    } catch { /* use defaults */ }
  };

  useEffect(() => { fetchItems(); fetchCategories(); }, []);

  const filtered = items.filter(i => {
    const matchCat = catFilter === 'all' || i.category === catFilter;
    const matchSearch = !search || i.name.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const openAdd  = () => { setForm(emptyItem); setEditItem(null); setShowForm(true); };
  const openEdit = (item) => { setForm({ ...emptyItem, ...item }); setEditItem(item); setShowForm(true); };

  const handleSave = async () => {
    if (!form.name || !form.price) { toast.error('Name and price required', toastStyle); return; }
    setSaving(true);
    try {
      const data = { ...form, price: Number(form.price), updatedAt: serverTimestamp() };
      if (editItem) {
        await updateDoc(doc(db, 'menu', editItem.id), data);
        toast.success('Item updated!', toastStyle);
      } else {
        await addDoc(collection(db, 'menu'), { ...data, createdAt: serverTimestamp() });
        toast.success('Item added!', toastStyle);
      }
      await fetchItems();
      setShowForm(false);
    } catch { toast.error('Failed to save', toastStyle); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this item?')) return;
    await deleteDoc(doc(db, 'menu', id));
    await fetchItems();
    toast.success('Item deleted', toastStyle);
  };

  const toggleAvailable = async (item) => {
    await updateDoc(doc(db, 'menu', item.id), { available: !item.available });
    await fetchItems();
  };

  const toggleCustomDeal = async (item) => {
    await updateDoc(doc(db, 'menu', item.id), { customDeal: !item.customDeal });
    await fetchItems();
    toast.success(`${item.name} ${!item.customDeal ? 'added to' : 'removed from'} Customize Deal`, toastStyle);
  };

  // ── Add new category ──
  const handleAddCategory = async () => {
    if (!catForm.name.trim()) { toast.error('Category name required', toastStyle); return; }
    const id = catForm.name.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');
    if (categories.find(c => c.id === id)) { toast.error('Category already exists', toastStyle); return; }
    setCatSaving(true);
    try {
      await addDoc(collection(db, 'menuCategories'), {
        id, name: catForm.name.trim(), icon: catForm.icon || '🍴',
        description: catForm.description || '', createdAt: serverTimestamp(),
      });
      toast.success(`Category "${catForm.name}" added!`, toastStyle);
      setShowCatForm(false);
      setCatForm(emptyCategory);
      await fetchCategories();
    } catch(e) { toast.error('Failed: ' + e.message, toastStyle); }
    finally { setCatSaving(false); }
  };

  // ── Delete category (only custom ones) ──
  const handleDeleteCategory = async (cat) => {
    const isDefault = defaultCategories.find(c => c.id === cat.id);
    if (isDefault) { toast.error('Cannot delete default categories', toastStyle); return; }
    const hasItems = items.filter(i => i.category === cat.id).length;
    if (hasItems > 0) { toast.error(`Cannot delete — ${hasItems} items use this category`, toastStyle); return; }
    if (!confirm(`Delete category "${cat.name}"?`)) return;
    try {
      const snap = await getDocs(collection(db, 'menuCategories'));
      const catDoc = snap.docs.find(d => d.data().id === cat.id);
      if (catDoc) await deleteDoc(doc(db, 'menuCategories', catDoc.id));
      toast.success('Category deleted', toastStyle);
      await fetchCategories();
    } catch(e) { toast.error('Failed', toastStyle); }
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="font-heading font-black text-2xl text-white uppercase">Menu Management</h2>
          <p className="text-krunch-gray font-body text-sm mt-1">{items.length} items in database</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowCatForm(true)}
            className="flex items-center gap-2 border border-krunch-border hover:border-krunch-red text-krunch-gray hover:text-white font-body font-semibold text-sm px-4 py-2.5 rounded-xl transition-all">
            <Tag size={15} /> Manage Categories
          </button>
          <button onClick={openAdd} className="flex items-center gap-2 btn-primary text-sm">
            <Plus size={16} /> Add Item
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-4">

        {/* ── Category Tabs — Mobile horizontal scroll ── */}
        <div className="flex gap-2 overflow-x-auto pb-2 lg:hidden" style={{ scrollbarWidth: 'none' }}>
          <button
            onClick={() => setCatFilter('all')}
            className={`flex-shrink-0 flex items-center gap-2 px-3 py-2 rounded-xl font-body font-semibold text-sm transition-all ${
              catFilter === 'all'
                ? 'bg-krunch-red text-white shadow-red-glow'
                : 'bg-krunch-card border border-krunch-border text-krunch-gray hover:border-krunch-red hover:text-white'
            }`}>
            <span className="text-lg">🍴</span>
            <span className="whitespace-nowrap">All Items</span>
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${catFilter === 'all' ? 'bg-white/20' : 'bg-krunch-black'}`}>
              {items.length}
            </span>
          </button>
          {categories.map((cat) => {
            const count = items.filter(i => i.category === cat.id).length;
            return (
              <button key={cat.id}
                onClick={() => setCatFilter(cat.id)}
                className={`flex-shrink-0 flex items-center gap-2 px-3 py-2 rounded-xl font-body font-semibold text-sm transition-all ${
                  catFilter === cat.id
                    ? 'bg-krunch-red text-white shadow-red-glow'
                    : 'bg-krunch-card border border-krunch-border text-krunch-gray hover:border-krunch-red hover:text-white'
                }`}>
                <span className="text-lg">{cat.icon}</span>
                <span className="whitespace-nowrap">{cat.name}</span>
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${catFilter === cat.id ? 'bg-white/20' : 'bg-krunch-black'}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col lg:flex-row gap-6">

        {/* ── LEFT: Category Sidebar — Desktop only ── */}
        <aside className="lg:w-52 flex-shrink-0 hidden lg:block">
          <div className="sticky top-4">
            <h3 className="font-heading font-bold text-white text-xs uppercase tracking-widest mb-3 px-1">Categories</h3>
            <div className="flex lg:flex-col gap-2 overflow-x-auto lg:overflow-x-visible pb-2 lg:pb-0" style={{ scrollbarWidth: 'none' }}>
              {/* All button */}
              <button
                onClick={() => setCatFilter('all')}
                className={`flex-shrink-0 flex items-center gap-2.5 px-3 py-2.5 rounded-xl font-body font-semibold text-sm transition-all text-left ${
                  catFilter === 'all'
                    ? 'bg-krunch-red text-white shadow-red-glow'
                    : 'bg-krunch-card border border-krunch-border text-krunch-gray hover:border-krunch-red hover:text-white'
                }`}>
                <span className="text-lg">🍴</span>
                <span className="whitespace-nowrap flex-1">All Items</span>
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${catFilter === 'all' ? 'bg-white/20' : 'bg-krunch-black'}`}>
                  {items.length}
                </span>
              </button>

              {categories.map((cat) => {
                const count = items.filter(i => i.category === cat.id).length;
                return (
                  <button key={cat.id}
                    onClick={() => setCatFilter(cat.id)}
                    className={`flex-shrink-0 flex items-center gap-2.5 px-3 py-2.5 rounded-xl font-body font-semibold text-sm transition-all text-left ${
                      catFilter === cat.id
                        ? 'bg-krunch-red text-white shadow-red-glow'
                        : 'bg-krunch-card border border-krunch-border text-krunch-gray hover:border-krunch-red hover:text-white'
                    }`}>
                    <span className="text-lg">{cat.icon}</span>
                    <span className="whitespace-nowrap flex-1">{cat.name}</span>
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${catFilter === cat.id ? 'bg-white/20' : 'bg-krunch-black'}`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* ── RIGHT: Items Area ── */}
        <div className="flex-1">
          {/* Search bar */}
          <div className="relative mb-4">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-krunch-gray" />
            <input type="text" placeholder="Search menu items..." value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full bg-krunch-card border border-krunch-border rounded-xl pl-10 pr-4 py-2.5 text-white font-body text-sm placeholder-krunch-gray/40 focus:outline-none focus:border-krunch-red transition-colors" />
          </div>

          {/* Category title */}
          {catFilter !== 'all' && !search && (
            <div className="flex items-center gap-3 mb-4">
              <span className="text-2xl">{categories.find(c => c.id === catFilter)?.icon}</span>
              <div>
                <h3 className="font-heading font-bold text-xl text-white uppercase">
                  {categories.find(c => c.id === catFilter)?.name}
                </h3>
                <p className="text-krunch-gray font-body text-xs">
                  {filtered.length} items
                </p>
              </div>
            </div>
          )}

          {/* Items Grid */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
              {[...Array(8)].map((_, i) => <div key={i} className="h-48 bg-krunch-card rounded-xl animate-pulse" />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16">
              <div className="text-5xl mb-3">🔍</div>
              <p className="font-heading font-bold text-xl text-white uppercase">No items found</p>
              <button onClick={openAdd} className="btn-primary mt-4 text-sm">+ Add Item</button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
              {filtered.map((item, i) => (
                <motion.div key={item.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className={`card-dark overflow-hidden group ${!item.available ? 'opacity-50' : ''}`}
                >
                  <div className="h-36 bg-krunch-black overflow-hidden relative">
                    {item.img ? (
                      <img src={item.img} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-4xl">
                        {categories.find(c => c.id === item.category)?.icon || '🍴'}
                      </div>
                    )}
                    <div className="absolute top-2 left-2 bg-black/60 text-white text-[9px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">
                      {item.category}
                    </div>
                  </div>
                  <div className="p-3">
                    <p className="font-body font-bold text-white text-sm truncate">{item.name}</p>
                    <p className="text-krunch-red font-heading font-black text-lg">Rs.{Number(item.price).toLocaleString()}</p>
                    <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                      <button onClick={() => toggleAvailable(item)}
                        className={`flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded-lg transition-all ${item.available ? 'bg-green-900/30 text-green-400' : 'bg-red-900/30 text-red-400'}`}>
                        {item.available ? <ToggleRight size={12} /> : <ToggleLeft size={12} />}
                        {item.available ? 'Live' : 'Off'}
                      </button>
                      <button onClick={() => openEdit(item)}
                        className="w-7 h-7 rounded-lg bg-krunch-black border border-krunch-border flex items-center justify-center text-krunch-gray hover:text-white hover:border-krunch-red/50 transition-all ml-auto">
                        <Edit2 size={12} />
                      </button>
                      <button onClick={() => handleDelete(item.id)}
                        className="w-7 h-7 rounded-lg bg-krunch-black border border-krunch-border flex items-center justify-center text-krunch-gray hover:text-red-400 hover:border-red-400/50 transition-all">
                        <Trash2 size={12} />
                      </button>
                    </div>
                    {/* Customize Deal Toggle */}
                    <button
                      onClick={() => toggleCustomDeal(item)}
                      className={`w-full mt-2 flex items-center justify-center gap-1 text-[10px] font-bold px-2 py-1.5 rounded-lg transition-all border ${
                        item.customDeal
                          ? 'bg-amber-500/20 border-amber-500/40 text-amber-400'
                          : 'bg-krunch-black border-krunch-border text-krunch-gray hover:border-amber-500/40 hover:text-amber-400'
                      }`}>
                      ✨ {item.customDeal ? 'In Customize Deal ✓' : 'Add to Customize Deal'}
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
      </div>

      {/* Add/Edit Form Modal */}
      <AnimatePresence>
        {showForm && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowForm(false)}
              className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4" >
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                transition={{ duration: 0.2 }}
                onClick={e => e.stopPropagation()}
                className="w-full max-w-lg bg-krunch-dark border border-krunch-border rounded-2xl z-50 flex flex-col max-h-[90vh] overflow-y-auto"
              >
              <div className="flex items-center justify-between px-6 py-4 border-b border-krunch-border sticky top-0 bg-krunch-dark">
                <h3 className="font-heading font-bold text-white uppercase">{editItem ? 'Edit Item' : 'Add New Item'}</h3>
                <button onClick={() => setShowForm(false)} className="text-krunch-gray hover:text-white"><X size={18} /></button>
              </div>
              <div className="p-6 flex flex-col gap-4">
                {[
                  { key: 'name',        label: 'Item Name *',   placeholder: 'e.g. Zinger Burger' },
                  { key: 'price',       label: 'Price (Rs.) *', placeholder: 'e.g. 390', type: 'number' },
                  { key: 'description', label: 'Description',   placeholder: 'Short description...' },
                  { key: 'img',         label: 'Image URL',     placeholder: 'https://i.ibb.co/... or any image URL' },
                ].map(f => (
                  <div key={f.key}>
                    <label className="text-krunch-gray font-body text-xs uppercase tracking-wider mb-1.5 block">{f.label}</label>
                    <input type={f.type || 'text'} value={form[f.key]} onChange={e => setForm({ ...form, [f.key]: e.target.value })}
                      placeholder={f.placeholder}
                      className="w-full bg-krunch-black border border-krunch-border rounded-xl px-4 py-3 text-white font-body text-sm placeholder-krunch-gray/40 focus:outline-none focus:border-krunch-red transition-colors" />
                  </div>
                ))}

                {/* Image Preview */}
                {form.img && (
                  <div className="rounded-xl overflow-hidden border border-krunch-border">
                    <img
                      src={form.img}
                      alt="preview"
                      className="w-full h-40 object-cover"
                      onError={e => { e.target.parentElement.style.display = 'none'; }}
                    />
                  </div>
                )}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-krunch-gray font-body text-xs uppercase tracking-wider mb-1.5 block">Category</label>
                    <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}
                      className="w-full bg-krunch-black border border-krunch-border rounded-xl px-4 py-3 text-white font-body text-sm focus:outline-none focus:border-krunch-red appearance-none">
                      {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-krunch-gray font-body text-xs uppercase tracking-wider mb-1.5 block">Badge</label>
                    <select value={form.badge} onChange={e => setForm({ ...form, badge: e.target.value })}
                      className="w-full bg-krunch-black border border-krunch-border rounded-xl px-4 py-3 text-white font-body text-sm focus:outline-none focus:border-krunch-red appearance-none">
                      {['', 'POPULAR', "CHEF'S PICK", 'NEW', 'SPICY', 'SPECIAL', 'SIGNATURE', 'TOP TRENDING'].map(b => (
                        <option key={b} value={b}>{b || 'None'}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <label className="text-krunch-gray font-body text-sm">Available for ordering</label>
                  <button type="button" onClick={() => setForm({ ...form, available: !form.available })}
                    className={`w-12 h-6 rounded-full transition-all ${form.available ? 'bg-green-500' : 'bg-krunch-border'} relative`}>
                    <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all ${form.available ? 'left-6' : 'left-0.5'}`} />
                  </button>
                </div>
                <button onClick={handleSave} disabled={saving}
                  className="w-full flex items-center justify-center gap-2 bg-krunch-red hover:bg-krunch-darkred text-white font-heading font-bold py-3.5 rounded-xl transition-all uppercase tracking-wider disabled:opacity-70">
                  {saving ? <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
                    : <><Check size={16} /> {editItem ? 'Update Item' : 'Add Item'}</>}
                </button>
              </div>
            </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
      {/* ── CATEGORY MANAGEMENT MODAL ── */}
      <AnimatePresence>
        {showCatForm && (
          <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
            onClick={() => setShowCatForm(false)}
            className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ scale:0.9, y:20 }} animate={{ scale:1, y:0 }} exit={{ scale:0.9 }}
              onClick={e => e.stopPropagation()}
              className="w-full max-w-md bg-krunch-dark border border-krunch-border rounded-2xl overflow-hidden max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between px-6 py-4 border-b border-krunch-border sticky top-0 bg-krunch-dark">
                <h3 className="font-heading font-bold text-white uppercase">Manage Categories</h3>
                <button onClick={() => setShowCatForm(false)} className="text-krunch-gray hover:text-white"><X size={18}/></button>
              </div>
              <div className="p-6 flex flex-col gap-5">

                {/* Add new category */}
                <div>
                  <h4 className="text-krunch-gray font-body text-xs uppercase tracking-wider mb-3">Add New Category</h4>
                  <div className="flex flex-col gap-3">
                    <div className="grid grid-cols-4 gap-3">
                      <div>
                        <label className="text-krunch-gray font-body text-xs mb-1 block">Icon</label>
                        <input type="text" value={catForm.icon} onChange={e => setCatForm({...catForm, icon: e.target.value})}
                          placeholder="🍴" maxLength={2}
                          className="w-full bg-krunch-black border border-krunch-border rounded-xl px-3 py-3 text-white font-body text-lg text-center focus:outline-none focus:border-krunch-red transition-colors"/>
                      </div>
                      <div className="col-span-3">
                        <label className="text-krunch-gray font-body text-xs mb-1 block">Category Name *</label>
                        <input type="text" value={catForm.name} onChange={e => setCatForm({...catForm, name: e.target.value})}
                          placeholder="e.g. Desserts"
                          className="w-full bg-krunch-black border border-krunch-border rounded-xl px-4 py-3 text-white font-body text-sm focus:outline-none focus:border-krunch-red transition-colors"/>
                      </div>
                    </div>
                    <div>
                      <label className="text-krunch-gray font-body text-xs mb-1 block">Description (optional)</label>
                      <input type="text" value={catForm.description} onChange={e => setCatForm({...catForm, description: e.target.value})}
                        placeholder="e.g. Sweet treats and desserts"
                        className="w-full bg-krunch-black border border-krunch-border rounded-xl px-4 py-3 text-white font-body text-sm focus:outline-none focus:border-krunch-red transition-colors"/>
                    </div>
                    <button onClick={handleAddCategory} disabled={catSaving}
                      className="w-full flex items-center justify-center gap-2 bg-krunch-red hover:bg-krunch-darkred text-white font-heading font-bold py-3 rounded-xl transition-all uppercase tracking-wider disabled:opacity-60">
                      {catSaving ? 'Adding...' : <><Plus size={15}/> Add Category</>}
                    </button>
                  </div>
                </div>

                {/* Existing categories list */}
                <div>
                  <h4 className="text-krunch-gray font-body text-xs uppercase tracking-wider mb-3">
                    All Categories ({categories.length})
                  </h4>
                  <div className="flex flex-col gap-2">
                    {categories.map(cat => {
                      const isDefault = defaultCategories.find(c => c.id === cat.id);
                      const count = items.filter(i => i.category === cat.id).length;
                      return (
                        <div key={cat.id} className="flex items-center gap-3 bg-krunch-black border border-krunch-border rounded-xl px-4 py-3">
                          <span className="text-2xl flex-shrink-0">{cat.icon}</span>
                          <div className="flex-1 min-w-0">
                            <p className="text-white font-body font-semibold text-sm">{cat.name}</p>
                            <p className="text-krunch-gray font-body text-xs">{count} items</p>
                          </div>
                          {isDefault ? (
                            <span className="text-[10px] text-krunch-gray font-body px-2 py-1 bg-krunch-card rounded-lg">Default</span>
                          ) : (
                            <button onClick={() => handleDeleteCategory(cat)}
                              className="w-7 h-7 rounded-lg bg-red-900/20 border border-red-700/30 flex items-center justify-center text-red-400 hover:bg-red-700/30 transition-all flex-shrink-0">
                              <Trash2 size={12}/>
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminMenu;


