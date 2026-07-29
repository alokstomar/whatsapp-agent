'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Image as ImageIcon, FileText, Film, Music, Upload, Search, Trash2, Star, Download, Plus, Check, X, Eye } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { cn } from '@/lib/utils';

interface MediaItem {
  id: string;
  name: string;
  type: 'image' | 'pdf' | 'document' | 'video' | 'audio';
  size: string;
  uploadedAt: string;
  isFavorite: boolean;
  url: string;
}

export default function MediaPage() {
  const { addToast } = useAppStore();

  const [files, setFiles] = useState<MediaItem[]>([
    { id: 'm_01', name: 'Q3_Product_Catalog_2026.pdf', type: 'pdf', size: '3.4 MB', uploadedAt: '2026-07-28T08:00:00Z', isFavorite: true, url: '#' },
    { id: 'm_02', name: 'Independence_Day_Banner.png', type: 'image', size: '1.2 MB', uploadedAt: '2026-07-25T14:30:00Z', isFavorite: true, url: '#' },
    { id: 'm_03', name: 'Sales_Strategy_Guidelines.docx', type: 'document', size: '850 KB', uploadedAt: '2026-07-20T10:15:00Z', isFavorite: false, url: '#' },
    { id: 'm_04', name: 'Executive_Briefing_Audio.mp3', type: 'audio', size: '4.8 MB', uploadedAt: '2026-07-18T16:00:00Z', isFavorite: false, url: '#' },
  ]);

  const [search, setSearch] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [newFileName, setNewFileName] = useState('');

  const toggleFavorite = (id: string) => {
    setFiles((prev) =>
      prev.map((f) => (f.id === id ? { ...f, isFavorite: !f.isFavorite } : f))
    );
    addToast({ title: 'Favorites Updated', type: 'success' });
  };

  const handleDelete = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
    addToast({ title: 'File Removed', type: 'info' });
  };

  const handleUpload = () => {
    if (!newFileName.trim()) return;
    const newFile: MediaItem = {
      id: `m_${Date.now()}`,
      name: newFileName,
      type: newFileName.endsWith('.pdf') ? 'pdf' : newFileName.endsWith('.png') ? 'image' : 'document',
      size: '1.5 MB',
      uploadedAt: new Date().toISOString(),
      isFavorite: false,
      url: '#',
    };
    setFiles((prev) => [newFile, ...prev]);
    setIsUploadOpen(false);
    setNewFileName('');
    addToast({ title: 'File Uploaded', description: `${newFileName} saved to Media Library`, type: 'success' });
  };

  const filteredFiles = files.filter((f) => {
    const matchesSearch = !search || f.name.toLowerCase().includes(search.toLowerCase());
    if (selectedType === 'all') return matchesSearch;
    if (selectedType === 'favorites') return matchesSearch && f.isFavorite;
    return matchesSearch && f.type === selectedType;
  });

  return (
    <div className="p-4 sm:p-6 max-w-[1400px] mx-auto space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Centralized Media Library</h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Store documents, images, and audio assets to reuse in WhatsApp broadcasts
          </p>
        </div>
        <button
          onClick={() => setIsUploadOpen(true)}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#1db854] text-white text-xs sm:text-sm font-bold transition-all shadow-2xs"
        >
          <Upload size={16} /> Upload New File
        </button>
      </div>

      {/* Type Filter Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar border-b border-slate-200">
        {[
          { id: 'all', label: 'All Assets' },
          { id: 'favorites', label: '⭐ Favorites' },
          { id: 'image', label: 'Images' },
          { id: 'pdf', label: 'PDF Documents' },
          { id: 'document', label: 'Files' },
          { id: 'audio', label: 'Audio' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setSelectedType(t.id)}
            className={cn(
              'px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 capitalize',
              selectedType === t.id
                ? 'bg-[#25D366] text-white shadow-2xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          placeholder="Search media files by name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-3.5 py-2.5 text-xs bg-white rounded-xl border border-slate-200 outline-none focus:ring-1 focus:ring-[#25D366]/30 font-medium"
        />
      </div>

      {/* Media Items Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {filteredFiles.map((file) => (
          <div key={file.id} className="card p-4 hover:border-[#25D366]/40 transition-all group space-y-3 relative">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-[#15803D] flex items-center justify-center font-bold">
                {file.type === 'image' && <ImageIcon size={20} />}
                {file.type === 'pdf' && <FileText size={20} />}
                {file.type === 'document' && <FileText size={20} />}
                {file.type === 'audio' && <Music size={20} />}
              </div>
              <button onClick={() => toggleFavorite(file.id)} className="text-slate-300 hover:text-amber-400">
                <Star size={15} className={cn(file.isFavorite && 'fill-amber-400 text-amber-400')} />
              </button>
            </div>

            <div>
              <p className="text-xs font-bold text-slate-900 truncate" title={file.name}>{file.name}</p>
              <p className="text-[10.5px] text-slate-400 mt-0.5">{file.size} · {file.type.toUpperCase()}</p>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs font-bold">
              <a href="/broadcast" className="text-[#25D366] hover:underline flex items-center gap-1">
                Attach to Broadcast →
              </a>
              <button onClick={() => handleDelete(file.id)} className="text-slate-300 hover:text-rose-500">
                <Trash2 size={13} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Upload Modal */}
      {isUploadOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 space-y-4 border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900">Upload Asset to Media Library</h3>
              <button onClick={() => setIsUploadOpen(false)} className="text-slate-400 hover:text-slate-600"><X size={16} /></button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-[10.5px] font-bold text-slate-500 uppercase block mb-1">File Name</label>
                <input
                  type="text"
                  value={newFileName}
                  onChange={(e) => setNewFileName(e.target.value)}
                  placeholder="e.g. Q3_Sales_Report.pdf"
                  className="w-full px-3.5 py-2.5 text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl outline-none"
                />
              </div>

              <div className="border-2 border-dashed border-slate-200 p-6 rounded-2xl text-center text-slate-400 space-y-1">
                <Upload size={24} className="mx-auto text-slate-300" />
                <p className="text-xs font-semibold text-slate-600">Drag & drop files or click to browse</p>
                <p className="text-[10px]">Supports PNG, JPG, PDF, DOCX, MP3 (Max 25 MB)</p>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2">
              <button onClick={() => setIsUploadOpen(false)} className="px-4 py-2 text-xs font-bold text-slate-500 hover:bg-slate-100 rounded-xl">Cancel</button>
              <button onClick={handleUpload} className="px-4 py-2 text-xs font-bold text-white bg-[#25D366] hover:bg-[#1db854] rounded-xl shadow-2xs">Upload</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
