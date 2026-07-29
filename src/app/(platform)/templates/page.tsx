'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText, Plus, Search, Star, Trash2, Edit3, Copy, Filter,
  Sparkles, Check, X, Tag, Globe, ArrowRight, CornerDownRight, Paperclip, FileCheck
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { cn } from '@/lib/utils';
import type { MessageTemplate } from '@/types';

export default function TemplatesPage() {
  const router = useRouter();
  const { addToast, setComposerTemplate } = useAppStore();

  const [templates, setTemplates] = useState<MessageTemplate[]>([
    {
      id: 'tpl_001',
      name: 'Daily Morning Attendance Nudge',
      category: 'Attendance',
      language: 'English',
      description: 'Morning automated check-in reminder for staff',
      content: 'Good morning {{name}}! Please remember to mark your daily attendance on the portal before 10:00 AM. Thank you!',
      variables: ['name'],
      attachments: [],
      isFavorite: true,
      usageCount: 42,
      lastUsedAt: '2026-07-28T09:00:00Z',
      createdAt: '2026-07-01T10:00:00Z',
    },
    {
      id: 'tpl_002',
      name: 'Monthly Sales Target Reminder',
      category: 'Reminder',
      language: 'English',
      description: 'Monthly target cutoff reminder for sales department',
      content: 'Hi {{name}}, friendly reminder to submit your monthly sales target numbers for {{department}} by 5:00 PM today.',
      variables: ['name', 'department'],
      attachments: [
        { id: 'att_01', name: 'Q3_Sales_Target_Grid.pdf', type: 'document', url: '#', size: '1.2 MB' }
      ],
      isFavorite: true,
      usageCount: 28,
      lastUsedAt: '2026-07-25T14:30:00Z',
      createdAt: '2026-07-05T11:20:00Z',
    },
    {
      id: 'tpl_003',
      name: 'Independence Day Holiday Notice (Hindi)',
      category: 'Holiday',
      language: 'Hindi',
      description: 'Holiday notice broadcast template in Hindi',
      content: 'नमस्ते {{name}}, स्वतंत्रता दिवस के अवसर पर 15 अगस्त को कार्यालय बंद रहेगा। आप सभी को स्वतंत्रता दिवस की शुभकामनाएं!',
      variables: ['name'],
      attachments: [
        { id: 'att_02', name: 'Independence_Day_Banner.png', type: 'image', url: '#', size: '850 KB' }
      ],
      isFavorite: false,
      usageCount: 15,
      lastUsedAt: '2026-07-15T16:00:00Z',
      createdAt: '2026-07-10T12:00:00Z',
    },
    {
      id: 'tpl_004',
      name: 'Q3 Product Strategy Review Meeting',
      category: 'Meeting',
      language: 'English',
      description: 'Invitation for Q3 strategy review session',
      content: 'Dear {{name}}, you are invited to attend the Q3 Product Strategy Review meeting tomorrow at 3:00 PM.',
      variables: ['name'],
      attachments: [],
      isFavorite: false,
      usageCount: 9,
      lastUsedAt: '2026-07-20T11:00:00Z',
      createdAt: '2026-07-12T15:40:00Z',
    },
  ]);

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedTemplate, setSelectedTemplate] = useState<MessageTemplate | null>(templates[0]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<MessageTemplate | null>(null);

  // Form State
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState<MessageTemplate['category']>('General');
  const [formLang, setFormLang] = useState<MessageTemplate['language']>('English');
  const [formDesc, setFormDesc] = useState('');
  const [formContent, setFormContent] = useState('');

  const categories = ['All', 'Favorites', 'Attendance', 'Reminder', 'Meeting', 'Holiday', 'General', 'HR'];

  const toggleFavorite = (id: string) => {
    setTemplates((prev) =>
      prev.map((t) => (t.id === id ? { ...t, isFavorite: !t.isFavorite } : t))
    );
    if (selectedTemplate?.id === id) {
      setSelectedTemplate((prev) => (prev ? { ...prev, isFavorite: !prev.isFavorite } : null));
    }
  };

  const handleCopyContent = (content: string) => {
    navigator.clipboard.writeText(content);
    addToast({ title: 'Template Copied', description: 'Copied message template content', type: 'success' });
  };

  const openCreateModal = () => {
    setEditingTemplate(null);
    setFormName('');
    setFormCategory('General');
    setFormLang('English');
    setFormDesc('');
    setFormContent('');
    setIsModalOpen(true);
  };

  const openEditModal = (t: MessageTemplate) => {
    setEditingTemplate(t);
    setFormName(t.name);
    setFormCategory(t.category);
    setFormLang(t.language);
    setFormDesc(t.description);
    setFormContent(t.content);
    setIsModalOpen(true);
  };

  const handleSaveTemplate = () => {
    if (!formName.trim() || !formContent.trim()) return;

    const extractedVars = Array.from(new Set(formContent.match(/\{\{([^}]+)\}\}/g)?.map((v) => v.replace(/[\{\}]/g, '')) || []));

    if (editingTemplate) {
      const updated: MessageTemplate = {
        ...editingTemplate,
        name: formName,
        category: formCategory,
        language: formLang,
        description: formDesc,
        content: formContent,
        variables: extractedVars,
      };
      setTemplates((prev) => prev.map((t) => (t.id === editingTemplate.id ? updated : t)));
      if (selectedTemplate?.id === editingTemplate.id) setSelectedTemplate(updated);
      addToast({ title: 'Template Updated', type: 'success' });
    } else {
      const newTpl: MessageTemplate = {
        id: `tpl_${Date.now()}`,
        name: formName,
        category: formCategory,
        language: formLang,
        description: formDesc,
        content: formContent,
        variables: extractedVars,
        isFavorite: false,
        lastUsedAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
      };
      setTemplates((prev) => [newTpl, ...prev]);
      setSelectedTemplate(newTpl);
      addToast({ title: 'Template Created', type: 'success' });
    }

    setIsModalOpen(false);
  };

  const handleDeleteTemplate = (id: string) => {
    const remaining = templates.filter((t) => t.id !== id);
    setTemplates(remaining);
    if (selectedTemplate?.id === id) setSelectedTemplate(remaining[0] || null);
    addToast({ title: 'Template Deleted', type: 'info' });
  };

  const filteredTemplates = templates.filter((t) => {
    const matchesSearch = !search || t.name.toLowerCase().includes(search.toLowerCase()) || t.content.toLowerCase().includes(search.toLowerCase());
    if (selectedCategory === 'All') return matchesSearch;
    if (selectedCategory === 'Favorites') return matchesSearch && t.isFavorite;
    return matchesSearch && t.category === selectedCategory;
  });

  return (
    <div className="p-4 sm:p-6 max-w-[1400px] mx-auto space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Message Templates Library</h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Save and manage reusable WhatsApp announcements, nudges, and notifications
          </p>
        </div>
        <button
          onClick={openCreateModal}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#1db854] text-white text-xs sm:text-sm font-bold transition-all shadow-2xs"
        >
          <Plus size={16} /> Create Template
        </button>
      </div>

      {/* Categories Filter Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar border-b border-slate-200">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={cn(
              'px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 capitalize',
              selectedCategory === cat
                ? 'bg-[#25D366] text-white shadow-2xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            )}
          >
            {cat === 'Favorites' ? '⭐ Favorites' : cat}
          </button>
        ))}
      </div>

      {/* Main Grid: Templates List & Details Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left Column: Template Cards List */}
        <div className="space-y-3">
          <div className="relative">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search templates by name or content..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3.5 py-2.5 text-xs bg-white rounded-xl border border-slate-200 outline-none focus:ring-1 focus:ring-[#25D366]/30 font-medium"
            />
          </div>

          <div className="space-y-2.5 max-h-[580px] overflow-y-auto pr-0.5">
            {filteredTemplates.map((tpl) => {
              const isSelected = selectedTemplate?.id === tpl.id;
              return (
                <div
                  key={tpl.id}
                  onClick={() => setSelectedTemplate(tpl)}
                  className={cn(
                    'card p-4 cursor-pointer transition-all border group relative space-y-2',
                    isSelected
                      ? 'bg-white border-[#25D366] ring-1 ring-[#25D366]/30 shadow-2xs'
                      : 'border-slate-200/80 bg-white hover:border-slate-300'
                  )}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <FileText size={15} className="text-[#25D366]" />
                      <h3 className="text-xs font-bold text-slate-900 truncate group-hover:text-[#25D366] transition-colors">
                        {tpl.name}
                      </h3>
                    </div>
                    <button
                      onClick={(e) => { e.stopPropagation(); toggleFavorite(tpl.id); }}
                      className="text-slate-300 hover:text-amber-400 transition-colors"
                    >
                      <Star size={14} className={cn(tpl.isFavorite && 'fill-amber-400 text-amber-400')} />
                    </button>
                  </div>

                  <p className="text-[11.5px] text-slate-600 line-clamp-2 leading-relaxed">
                    {tpl.content}
                  </p>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[10px]">
                    <span className="font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                      {tpl.category}
                    </span>
                    <span className="text-slate-400 font-semibold">{tpl.language}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Selected Template Detail & Whatsapp Preview */}
        {selectedTemplate ? (
          <div className="card p-5 sm:p-6 lg:col-span-2 space-y-5 flex flex-col justify-between border-slate-200/80 bg-white">
            <div className="space-y-4">
              <div className="flex items-start justify-between border-b border-slate-100 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-slate-900">{selectedTemplate.name}</h3>
                    <span className="text-[10px] font-extrabold text-[#15803D] bg-[#DCFCE7] px-2.5 py-0.5 rounded-full">
                      {selectedTemplate.category}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">{selectedTemplate.description || 'No description'}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => openEditModal(selectedTemplate)}
                    className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold transition-all shadow-2xs flex items-center gap-1.5"
                  >
                    <Edit3 size={13} /> Edit
                  </button>
                  <button
                    onClick={() => handleCopyContent(selectedTemplate.content)}
                    className="px-3 py-2 rounded-xl bg-[#25D366] hover:bg-[#1db854] text-white text-xs font-bold transition-all shadow-2xs flex items-center gap-1"
                  >
                    <Copy size={13} /> Copy
                  </button>
                </div>
              </div>

              {/* Variables List */}
              <div className="space-y-1.5">
                <span className="text-[10.5px] font-bold text-slate-500 uppercase tracking-wider">Template Variables</span>
                <div className="flex flex-wrap gap-1.5">
                  {selectedTemplate.variables.length > 0 ? (
                    selectedTemplate.variables.map((v) => (
                      <span key={v} className="text-xs font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 px-2.5 py-1 rounded-lg">
                        + &#123;&#123;{v}&#125;&#125;
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-slate-400 italic">No variables used</span>
                  )}
                </div>
              </div>

              {/* WhatsApp Bubble Live Preview */}
              <div className="space-y-1.5 pt-2">
                <span className="text-[10.5px] font-bold text-slate-500 uppercase tracking-wider">Live WhatsApp Phone Preview</span>
                <div
                  className="bg-[#E5DDD5] rounded-2xl p-4 min-h-[140px] flex items-start"
                  style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23000000' fill-opacity='0.04'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
                  }}
                >
                  <div className="inline-block bubble-in px-4 py-3 max-w-[320px] shadow-xs">
                    <p className="text-xs text-slate-900 whitespace-pre-wrap leading-relaxed">
                      {selectedTemplate.content}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Use Template Action */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs text-slate-400 font-medium">Ready to use in Broadcast & Automations</span>
              <button
                onClick={() => {
                  setComposerTemplate(selectedTemplate, 'template');
                  addToast({
                    title: 'Template Handoff Ready',
                    description: `Loaded "${selectedTemplate.name}" into Broadcast composer`,
                    type: 'success',
                  });
                  router.push('/broadcast');
                }}
                className="px-4 py-2.5 bg-[#25D366] hover:bg-[#1db854] text-white font-bold rounded-xl text-xs shadow-2xs transition-all flex items-center gap-1.5 active:scale-98 cursor-pointer"
              >
                <span>Use Template in Broadcast</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        ) : (
          <div className="card p-8 lg:col-span-2 text-center text-slate-400 flex flex-col items-center justify-center min-h-[300px]">
            <FileText size={36} className="mb-2 text-slate-300" />
            <p className="text-sm font-semibold text-slate-600">Select a template to view details and preview</p>
          </div>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl p-6 space-y-4 border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900">{editingTemplate ? 'Edit Template' : 'Create New Template'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600"><X size={16} /></button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-[10.5px] font-bold text-slate-500 uppercase block mb-1">Template Name</label>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g. Daily Attendance Nudge"
                  className="w-full px-3.5 py-2 text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10.5px] font-bold text-slate-500 uppercase block mb-1">Category</label>
                  <select
                    value={formCategory}
                    onChange={(e: any) => setFormCategory(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl outline-none"
                  >
                    {['General', 'Attendance', 'Leave', 'Meeting', 'HR', 'Holiday', 'Salary', 'Announcement', 'Reminder'].map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10.5px] font-bold text-slate-500 uppercase block mb-1">Language</label>
                  <select
                    value={formLang}
                    onChange={(e: any) => setFormLang(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl outline-none"
                  >
                    <option value="English">English</option>
                    <option value="Hinglish">Hinglish</option>
                    <option value="Hindi">Hindi</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[10.5px] font-bold text-slate-500 uppercase block mb-1">Message Content</label>
                <textarea
                  value={formContent}
                  onChange={(e) => setFormContent(e.target.value)}
                  placeholder="Write message template content with {{name}}, {{department}}..."
                  rows={4}
                  className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-none resize-none font-normal"
                />
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2">
              <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-xs font-bold text-slate-500 hover:bg-slate-100 rounded-xl">Cancel</button>
              <button onClick={handleSaveTemplate} className="px-4 py-2 text-xs font-bold text-white bg-[#25D366] hover:bg-[#1db854] rounded-xl shadow-2xs">Save Template</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
