'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users, Plus, Search, Trash2, Edit3, Shield, Check, X,
  Radio, Zap, Calendar, ArrowRight, UserPlus, UserMinus, CheckCheck,
  Copy, Layers, UserCheck
} from 'lucide-react';
import { getEmployeesApi } from '@/lib/api';
import { getInitials, getAvatarColor, cn } from '@/lib/utils';
import { useAppStore } from '@/store/useAppStore';

interface Team {
  id: string;
  name: string;
  description: string;
  color: string;
  memberIds: string[];
  createdAt: string;
}

export default function TeamsPage() {
  const { addToast } = useAppStore();
  const [employees, setEmployees] = useState<any[]>([]);

  const [teams, setTeams] = useState<Team[]>([]);

  const [search, setSearch] = useState('');
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTeam, setEditingTeam] = useState<Team | null>(null);

  // Form State
  const [formName, setFormName] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formColor, setFormColor] = useState('#25D366');
  const [formMemberIds, setFormMemberIds] = useState<string[]>([]);
  const [memberSearch, setMemberSearch] = useState('');

  useEffect(() => {
    getEmployeesApi({ limit: 200 })
      .then((data) => setEmployees(data || []))
      .catch(() => {});
  }, []);

  const openCreateModal = () => {
    setEditingTeam(null);
    setFormName('');
    setFormDesc('');
    setFormColor('#25D366');
    setFormMemberIds([]);
    setMemberSearch('');
    setIsModalOpen(true);
  };

  const openEditModal = (t: Team) => {
    setEditingTeam(t);
    setFormName(t.name);
    setFormDesc(t.description);
    setFormColor(t.color);
    setFormMemberIds(t.memberIds);
    setMemberSearch('');
    setIsModalOpen(true);
  };

  const handleDuplicateTeam = (t: Team) => {
    const dup: Team = {
      ...t,
      id: `team_${Date.now()}`,
      name: `${t.name} (Copy)`,
      createdAt: new Date().toISOString(),
    };
    setTeams((prev) => [dup, ...prev]);
    setSelectedTeam(dup);
    addToast({ title: 'Team Duplicated', description: `Created copy of ${t.name}`, type: 'success' });
  };

  const handleSaveTeam = () => {
    if (!formName.trim()) return;

    if (editingTeam) {
      const updated = { ...editingTeam, name: formName, description: formDesc, color: formColor, memberIds: formMemberIds };
      setTeams((prev) => prev.map((t) => (t.id === editingTeam.id ? updated : t)));
      if (selectedTeam?.id === editingTeam.id) setSelectedTeam(updated);
      addToast({ title: 'Team Updated', description: `${formName} updated successfully`, type: 'success' });
    } else {
      const newTeam: Team = {
        id: `team_${Date.now()}`,
        name: formName,
        description: formDesc,
        color: formColor,
        memberIds: formMemberIds,
        createdAt: new Date().toISOString(),
      };
      setTeams((prev) => [newTeam, ...prev]);
      setSelectedTeam(newTeam);
      addToast({ title: 'Team Created', description: `${formName} created with ${formMemberIds.length} members`, type: 'success' });
    }

    setIsModalOpen(false);
  };

  const handleDeleteTeam = (id: string) => {
    const remaining = teams.filter((t) => t.id !== id);
    setTeams(remaining);
    if (selectedTeam?.id === id) setSelectedTeam(remaining[0] || null);
    addToast({ title: 'Team Deleted', type: 'info' });
  };

  const toggleFormMember = (empId: string) => {
    setFormMemberIds((prev) =>
      prev.includes(empId) ? prev.filter((id) => id !== empId) : [...prev, empId]
    );
  };

  const totalMembersCount = Array.from(new Set(teams.flatMap((t) => t.memberIds))).length;
  const filteredTeams = teams.filter((t) => !search || t.name.toLowerCase().includes(search.toLowerCase()) || t.description.toLowerCase().includes(search.toLowerCase()));

  const modalFilteredEmployees = employees.filter(
    (e) => !memberSearch || e.name.toLowerCase().includes(memberSearch.toLowerCase()) || e.department.toLowerCase().includes(memberSearch.toLowerCase())
  );

  return (
    <div className="p-4 sm:p-6 max-w-[1400px] mx-auto space-y-5">
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Custom Employee Teams</h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Organize staff into targeted groups for one-click broadcasts and automations
          </p>
        </div>
        <button
          onClick={openCreateModal}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#1db854] text-white text-xs sm:text-sm font-bold transition-all shadow-2xs hover:shadow-md"
        >
          <Plus size={16} /> Create Custom Team
        </button>
      </div>

      {/* 2. Summary KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[
          { label: 'Total Teams', value: teams.length, icon: Users, color: '#25D366', bg: '#DCFCE7' },
          { label: 'Total Team Members', value: totalMembersCount, icon: UserCheck, color: '#6366F1', bg: '#EEF2FF' },
          { label: 'Largest Team', value: teams.reduce((max, t) => t.memberIds.length > max ? t.memberIds.length : max, 0) + ' Staff', icon: Shield, color: '#F59E0B', bg: '#FEF3C7' },
          { label: 'Broadcasting Targetable', value: '100% Ready', icon: Radio, color: '#3B82F6', bg: '#DBEAFE' },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="card p-4 sm:p-5 flex items-center gap-3.5 hover:border-slate-300 transition-all">
            <div className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-2xs" style={{ background: bg }}>
              <Icon size={18} style={{ color }} />
            </div>
            <div>
              <p className="text-lg sm:text-xl font-black text-slate-900">{value}</p>
              <p className="text-[11px] text-slate-400 font-semibold mt-0.5">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* 3. Main Grid: Teams List & Selected Team Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left Column: Teams List Cards */}
        <div className="space-y-3">
          <div className="relative">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search custom teams..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3.5 py-2.5 text-xs bg-white rounded-xl border border-slate-200 outline-none focus:ring-1 focus:ring-[#25D366]/30 font-medium"
            />
          </div>

          <div className="space-y-2.5 max-h-[600px] overflow-y-auto pr-0.5">
            {filteredTeams.length === 0 ? (
            <div className="py-12 flex flex-col items-center gap-3 text-slate-400">
              <Users size={32} className="text-slate-300" />
              <p className="text-sm font-semibold text-slate-500">No teams yet</p>
              <p className="text-xs text-center text-slate-400">Create your first custom team to organise employees into broadcast groups.</p>
              <button onClick={openCreateModal} className="mt-2 flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#25D366] text-white text-xs font-semibold hover:bg-[#1db854] transition-all">
                <Plus size={14} /> Create Team
              </button>
            </div>
          ) : filteredTeams.map((team) => {
              const isSelected = selectedTeam?.id === team.id;
              const teamMembers = employees.filter((e) => team.memberIds.includes(e.id));

              return (
                <div
                  key={team.id}
                  onClick={() => setSelectedTeam(team)}
                  className={cn(
                    'card p-4 cursor-pointer transition-all border group relative',
                    isSelected
                      ? 'bg-white border-[#25D366] ring-1 ring-[#25D366]/30 shadow-2xs'
                      : 'border-slate-200/80 bg-white hover:border-slate-300'
                  )}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold text-xs shrink-0 shadow-2xs"
                      style={{ background: team.color }}
                    >
                      <Users size={16} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold text-slate-900 group-hover:text-[#25D366] transition-colors truncate">
                          {team.name}
                        </h3>
                        <span
                          className={cn(
                            'text-[10px] font-extrabold px-2.5 py-0.5 rounded-full shrink-0 ml-2',
                            isSelected ? 'bg-[#DCFCE7] text-[#15803D]' : 'bg-slate-100 text-slate-500'
                          )}
                        >
                          {team.memberIds.length} Members
                        </span>
                      </div>

                      <p className="text-xs text-slate-500 line-clamp-1 mt-1 leading-relaxed">
                        {team.description || 'No description provided'}
                      </p>

                      {/* Avatar Stack Preview */}
                      <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-slate-100">
                        <div className="flex -space-x-1.5 overflow-hidden">
                          {teamMembers.slice(0, 4).map((m) => (
                            <div
                              key={m.id}
                              className="inline-block h-6 w-6 rounded-full ring-2 ring-white flex items-center justify-center text-white text-[9px] font-bold shrink-0 shadow-2xs"
                              style={{ background: getAvatarColor(m.name) }}
                              title={m.name}
                            >
                              {getInitials(m.name)}
                            </div>
                          ))}
                          {teamMembers.length > 4 && (
                            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-200 text-[9px] font-bold text-slate-600 ring-2 ring-white">
                              +{teamMembers.length - 4}
                            </div>
                          )}
                        </div>

                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={(e) => { e.stopPropagation(); openEditModal(team); }}
                            className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                            title="Edit Team"
                          >
                            <Edit3 size={13} />
                          </button>
                          <button
                            onClick={(e) => { e.stopPropagation(); handleDuplicateTeam(team); }}
                            className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                            title="Duplicate Team"
                          >
                            <Copy size={13} />
                          </button>
                          <button
                            onClick={(e) => { e.stopPropagation(); handleDeleteTeam(team.id); }}
                            className="p-1 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                            title="Delete Team"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Selected Team Detail Workspace */}
        {selectedTeam ? (
          <div className="card p-5 sm:p-6 lg:col-span-2 space-y-5 flex flex-col justify-between border-slate-200/80 bg-white">
            <div className="space-y-5">
              {/* Header Card Banner */}
              <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-emerald-50/70 via-white to-slate-50 border border-emerald-200/60 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start sm:items-center gap-3.5">
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center text-white font-bold text-base shrink-0 shadow-md"
                    style={{ background: selectedTeam.color }}
                  >
                    <Users size={22} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base sm:text-lg font-bold text-slate-900">{selectedTeam.name}</h3>
                      <span className="text-[10px] font-extrabold text-[#15803D] bg-[#DCFCE7] px-2.5 py-0.5 rounded-full">
                        Active Group
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1 font-normal leading-relaxed">{selectedTeam.description}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => openEditModal(selectedTeam)}
                    className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold transition-all shadow-2xs flex items-center gap-1.5"
                  >
                    <Edit3 size={13} /> Edit Team
                  </button>
                  <button
                    onClick={() => handleDuplicateTeam(selectedTeam)}
                    className="px-3 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold transition-all shadow-2xs"
                    title="Duplicate"
                  >
                    <Copy size={13} />
                  </button>
                </div>
              </div>

              {/* Members List Section */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                    <span>Team Members</span>
                    <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/60 px-2.5 py-0.5 rounded-full">
                      {selectedTeam.memberIds.length} Staff
                    </span>
                  </h4>
                  <button
                    onClick={() => openEditModal(selectedTeam)}
                    className="text-[11px] font-bold text-[#25D366] hover:underline flex items-center gap-1"
                  >
                    <UserPlus size={12} /> Add / Remove Members
                  </button>
                </div>

                {/* Member Cards List */}
                <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                  {employees
                    .filter((e) => selectedTeam.memberIds.includes(e.id))
                    .map((emp) => (
                      <div
                        key={emp.id}
                        className="flex items-center justify-between p-3 bg-slate-50/80 hover:bg-slate-100/90 rounded-2xl transition-all border border-slate-200/70 shadow-2xs group"
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 shadow-2xs"
                            style={{ background: getAvatarColor(emp.name) }}
                          >
                            {getInitials(emp.name)}
                          </div>
                          <div>
                            <p className="text-xs font-bold text-slate-900">{emp.name}</p>
                            <p className="text-[10.5px] text-slate-400 font-medium">{emp.department} · {emp.phone}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="text-[10.5px] font-extrabold text-emerald-800 bg-emerald-100/80 px-2.5 py-1 rounded-lg">
                            {emp.designation}
                          </span>
                          <button
                            onClick={() => {
                              const updatedIds = selectedTeam.memberIds.filter((id) => id !== emp.id);
                              const updatedTeam = { ...selectedTeam, memberIds: updatedIds };
                              setTeams((prev) => prev.map((t) => (t.id === selectedTeam.id ? updatedTeam : t)));
                              setSelectedTeam(updatedTeam);
                              addToast({ title: 'Member Removed', description: `${emp.name} removed from ${selectedTeam.name}`, type: 'info' });
                            }}
                            className="text-slate-300 group-hover:text-rose-500 transition-colors p-1"
                            title="Remove Member"
                          >
                            <UserMinus size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>

            {/* Bottom Callout Banner */}
            <div className="p-4 bg-gradient-to-r from-[#F0FDF4] via-emerald-50/50 to-[#DCFCE7]/40 border border-[#25D366]/30 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3 text-xs shadow-2xs mt-4">
              <div>
                <p className="font-bold text-[#15803D] text-sm">Target Broadcast to {selectedTeam.name}</p>
                <p className="text-[11.5px] text-slate-600 mt-0.5">
                  Dispatches targeted announcement to all {selectedTeam.memberIds.length} members with zero duplicate sends.
                </p>
              </div>
              <a
                href="/broadcast"
                className="px-4 py-2.5 bg-[#25D366] hover:bg-[#1db854] text-white font-bold rounded-xl shadow-2xs hover:shadow-md transition-all text-center shrink-0 flex items-center gap-1.5"
              >
                <span>Broadcast Now</span>
                <ArrowRight size={14} />
              </a>
            </div>
          </div>
        ) : (
          <div className="card p-8 lg:col-span-2 text-center text-slate-400 flex flex-col items-center justify-center min-h-[300px]">
            <Users size={36} className="mb-2 text-slate-300" />
            <p className="text-sm font-semibold text-slate-600">Select a team from the left to view members and workspace</p>
          </div>
        )}
      </div>

      {/* 4. Create / Edit Team Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg bg-white rounded-3xl shadow-2xl p-6 space-y-4 border border-slate-200"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-[#DCFCE7] flex items-center justify-center">
                    <Users size={15} className="text-[#25D366]" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900">
                    {editingTeam ? 'Edit Custom Team' : 'Create Custom Team'}
                  </h3>
                </div>
                <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
                  <X size={16} />
                </button>
              </div>

              <div className="space-y-3.5">
                <div>
                  <label className="text-[10.5px] font-bold text-slate-500 uppercase block mb-1">Team Name</label>
                  <input
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g. Sales Alpha Team"
                    className="w-full px-3.5 py-2.5 text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-1 focus:ring-[#25D366]/30 transition-all"
                  />
                </div>

                <div>
                  <label className="text-[10.5px] font-bold text-slate-500 uppercase block mb-1">Description</label>
                  <input
                    type="text"
                    value={formDesc}
                    onChange={(e) => setFormDesc(e.target.value)}
                    placeholder="Short description of team purpose..."
                    className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-1 focus:ring-[#25D366]/30 transition-all"
                  />
                </div>

                <div>
                  <label className="text-[10.5px] font-bold text-slate-500 uppercase block mb-1.5">Team Color Theme</label>
                  <div className="flex items-center gap-2">
                    {['#25D366', '#6366F1', '#F59E0B', '#3B82F6', '#EF4444', '#8B5CF6'].map((c) => (
                      <button
                        key={c}
                        onClick={() => setFormColor(c)}
                        className={cn(
                          'w-7 h-7 rounded-full border-2 transition-all shrink-0',
                          formColor === c ? 'border-slate-900 scale-110 shadow-2xs' : 'border-transparent opacity-80 hover:opacity-100'
                        )}
                        style={{ background: c }}
                      />
                    ))}
                  </div>
                </div>

                {/* Member Selection Picker */}
                <div className="space-y-2 pt-1 border-t border-slate-100">
                  <div className="flex items-center justify-between">
                    <label className="text-[10.5px] font-bold text-slate-500 uppercase">
                      Select Members ({formMemberIds.length} Selected)
                    </label>
                    <button
                      onClick={() => setFormMemberIds(employees.map((e) => e.id))}
                      className="text-[10.5px] font-bold text-[#25D366] hover:underline"
                    >
                      Select All Staff
                    </button>
                  </div>

                  <div className="relative">
                    <Search size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={memberSearch}
                      onChange={(e) => setMemberSearch(e.target.value)}
                      placeholder="Search employees by name or department..."
                      className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-none"
                    />
                  </div>

                  <div className="space-y-1.5 max-h-[190px] overflow-y-auto pr-1">
                    {modalFilteredEmployees.map((emp) => {
                      const isSelected = formMemberIds.includes(emp.id);
                      return (
                        <div
                          key={emp.id}
                          onClick={() => toggleFormMember(emp.id)}
                          className={cn(
                            'flex items-center justify-between p-2.5 rounded-xl cursor-pointer text-xs transition-all border',
                            isSelected ? 'bg-[#F0FDF4] border-[#25D366]/40 shadow-2xs' : 'border-slate-100 bg-slate-50/50 hover:bg-slate-100'
                          )}
                        >
                          <div className="flex items-center gap-2">
                            <div
                              className="w-6 h-6 rounded-full flex items-center justify-center text-white text-[9px] font-bold shrink-0"
                              style={{ background: getAvatarColor(emp.name) }}
                            >
                              {getInitials(emp.name)}
                            </div>
                            <span className="font-bold text-slate-900">{emp.name}</span>
                            <span className="text-[10px] text-slate-400">· {emp.department}</span>
                          </div>
                          {isSelected && <CheckCheck size={14} className="text-[#25D366]" />}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveTeam}
                  className="px-4 py-2 text-xs font-bold text-white bg-[#25D366] hover:bg-[#1db854] rounded-xl shadow-2xs transition-all"
                >
                  {editingTeam ? 'Save Changes' : 'Create Team'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
