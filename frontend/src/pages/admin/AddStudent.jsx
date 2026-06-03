import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Terminal, UserPlus, Fingerprint, ShieldAlert, Cpu, Hash, Save, X, ChevronRight } from 'lucide-react';

export default function AddStudent() {
  const [formData, setFormData] = useState({
    entityId: '',
    fullName: '',
    department: '',
    clearanceLevel: 'STUDENT',
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Enlisting entity:', formData);
    // In a real app, API call goes here
  };

  return (
    <div className="min-h-screen bg-gray-950 font-mono text-gray-400 p-6 flex flex-col items-center justify-center selection:bg-cyan-900 selection:text-cyan-100">
      
      {/* Top Navigation / Breadcrumbs */}
      <div className="w-full max-w-4xl mb-8 flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm">
          <Link to="/admin/dashboard" className="hover:text-cyan-400 transition-colors uppercase tracking-widest">Sys_Root</Link>
          <ChevronRight className="w-4 h-4 text-gray-600" />
          <Link to="/admin/manage-users" className="hover:text-cyan-400 transition-colors uppercase tracking-widest">Entity_DB</Link>
          <ChevronRight className="w-4 h-4 text-gray-600" />
          <span className="text-cyan-400 uppercase tracking-widest">Enlist_New</span>
        </div>
        <div className="text-xs uppercase tracking-widest text-emerald-400 flex items-center gap-2">
          <span className="w-2 h-2 bg-emerald-400 animate-pulse rounded-none"></span> Uplink Active
        </div>
      </div>

      {/* Main Form Container */}
      <div className="w-full max-w-4xl bg-gray-900 border border-gray-800 rounded-sm p-8 shadow-2xl relative overflow-hidden">
        
        {/* Decorative Grid Lines */}
        <div className="absolute top-0 right-0 w-32 h-32 border-r border-t border-gray-800 opacity-50 pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 border-l border-b border-gray-800 opacity-50 pointer-events-none"></div>

        {/* Header */}
        <div className="border-b border-gray-800 pb-6 mb-8 flex items-center gap-4">
          <div className="w-12 h-12 bg-cyan-950 border border-cyan-900 flex items-center justify-center text-cyan-400">
            <UserPlus className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-200 uppercase tracking-widest mb-1">Enlist Entity</h1>
            <p className="text-sm text-gray-500 uppercase tracking-wider flex items-center gap-2">
              <Terminal className="w-3 h-3" /> Insert new node into CampusSync Mainframe
            </p>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="space-y-8">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Entity ID / Roll Number */}
            <div className="space-y-2 group">
              <label className="flex items-center gap-2 text-xs uppercase tracking-widest text-gray-400 group-hover:text-cyan-400 transition-colors">
                <Hash className="w-4 h-4" /> Designation / Roll No.
              </label>
              <input 
                type="text" 
                name="entityId"
                value={formData.entityId}
                onChange={handleChange}
                placeholder="e.g. CS-2026-042"
                className="w-full bg-gray-950 border border-gray-800 text-gray-200 p-3 rounded-sm focus:outline-none focus:border-cyan-500 focus:bg-cyan-950/20 transition-all font-mono"
                required
              />
            </div>

            {/* Full Name */}
            <div className="space-y-2 group">
              <label className="flex items-center gap-2 text-xs uppercase tracking-widest text-gray-400 group-hover:text-cyan-400 transition-colors">
                <Fingerprint className="w-4 h-4" /> Legal Identifier (Full Name)
              </label>
              <input 
                type="text" 
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                placeholder="e.g. SYSTEM_USER_01"
                className="w-full bg-gray-950 border border-gray-800 text-gray-200 p-3 rounded-sm focus:outline-none focus:border-cyan-500 focus:bg-cyan-950/20 transition-all font-mono"
                required
              />
            </div>

            {/* Department */}
            <div className="space-y-2 group">
              <label className="flex items-center gap-2 text-xs uppercase tracking-widest text-gray-400 group-hover:text-fuchsia-400 transition-colors">
                <Cpu className="w-4 h-4" /> Sector / Department
              </label>
              <select 
                name="department"
                value={formData.department}
                onChange={handleChange}
                className="w-full bg-gray-950 border border-gray-800 text-gray-200 p-3 rounded-sm focus:outline-none focus:border-fuchsia-500 focus:bg-fuchsia-950/20 transition-all font-mono appearance-none"
                required
              >
                <option value="" disabled className="text-gray-600">Select Sector...</option>
                <option value="CS">Computer Science (Sector 1)</option>
                <option value="EC">Electronics (Sector 2)</option>
                <option value="ME">Mechanical (Sector 3)</option>
                <option value="BA">Business Admin (Sector 4)</option>
              </select>
            </div>

            {/* Role / Clearance Level */}
            <div className="space-y-2 group">
              <label className="flex items-center gap-2 text-xs uppercase tracking-widest text-gray-400 group-hover:text-emerald-400 transition-colors">
                <ShieldAlert className="w-4 h-4" /> Clearance Level
              </label>
              <select 
                name="clearanceLevel"
                value={formData.clearanceLevel}
                onChange={handleChange}
                className="w-full bg-gray-950 border border-gray-800 text-emerald-400 p-3 rounded-sm focus:outline-none focus:border-emerald-500 focus:bg-emerald-950/20 transition-all font-mono appearance-none"
                required
              >
                <option value="STUDENT">Level 1: Student (Base Node)</option>
                <option value="VOLUNTEER">Level 2: Volunteer (Operator)</option>
                <option value="LEAD">Level 3: Lead (Sub-Admin)</option>
                <option value="TEACHER">Level 4: Teacher (Overseer)</option>
              </select>
            </div>
          </div>

          {/* Action Module */}
          <div className="pt-6 mt-8 border-t border-gray-800 flex justify-end gap-4">
            <Link 
              to="/admin/manage-users" 
              className="flex items-center gap-2 px-6 py-3 border border-gray-800 text-gray-400 hover:border-gray-600 hover:text-gray-200 hover:bg-gray-800 transition-all rounded-sm uppercase tracking-widest text-sm font-bold"
            >
              <X className="w-4 h-4" />
              Abort
            </Link>
            <button 
              type="submit"
              className="flex items-center gap-2 px-6 py-3 border border-cyan-500 bg-cyan-950/30 text-cyan-400 hover:bg-cyan-500 hover:text-gray-950 transition-all rounded-sm uppercase tracking-widest text-sm font-bold group shadow-[0_0_15px_rgba(34,211,238,0.15)] hover:shadow-[0_0_20px_rgba(34,211,238,0.4)]"
            >
              <Save className="w-4 h-4" />
              [ EXECUTE_INSERT ]
            </button>
          </div>

        </form>
      </div>
      
      {/* Footer decorative text */}
      <div className="mt-8 text-center text-xs text-gray-700 uppercase tracking-[0.3em]">
        End of Input Stream // Sys.Version 2.4.1
      </div>

    </div>
  );
}
