import React, { useState, useMemo } from 'react';
import { Threat, Severity, MeastroCategory } from '../types';
import ThreatDetailModal from './ThreatDetailModal';
import { Search, Filter, Download, ChevronRight, AlertOctagon, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import { exportToCSV, exportToPDF } from '../services/exportService';

interface Props {
  threats: Threat[];
  analysis: any;
  onReset: () => void;
}

type SortKey = keyof Threat | 'impact'; // Include impact if needed, though it's on Threat interface
type SortDirection = 'asc' | 'desc';

interface SortConfig {
  key: SortKey;
  direction: SortDirection;
}

const Dashboard: React.FC<Props> = ({ threats, analysis, onReset }) => {
  const [selectedThreat, setSelectedThreat] = useState<Threat | null>(null);
  const [filterText, setFilterText] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [severityFilter, setSeverityFilter] = useState<string>('All');
  const [sortConfig, setSortConfig] = useState<SortConfig | null>(null);

  // Sorting Logic
  const handleSort = (key: SortKey) => {
    let direction: SortDirection = 'asc';
    
    // If clicking the same key, toggle direction
    if (sortConfig && sortConfig.key === key) {
      direction = sortConfig.direction === 'asc' ? 'desc' : 'asc';
    } 
    // Default to 'desc' (Critical first) for Severity when first clicked
    else if (key === 'severity') {
      direction = 'desc';
    }

    setSortConfig({ key, direction });
  };

  const filteredAndSortedThreats = useMemo(() => {
    // 1. Filter
    const filtered = threats.filter(t => {
      const matchesText = t.title.toLowerCase().includes(filterText.toLowerCase()) || 
                          t.description.toLowerCase().includes(filterText.toLowerCase()) ||
                          t.id.toLowerCase().includes(filterText.toLowerCase());
      const matchesCategory = categoryFilter === 'All' || t.category === categoryFilter;
      const matchesSeverity = severityFilter === 'All' || t.severity === severityFilter;
      return matchesText && matchesCategory && matchesSeverity;
    });

    // 2. Sort
    if (sortConfig) {
      filtered.sort((a, b) => {
        const { key, direction } = sortConfig;

        // Custom sort for Severity
        if (key === 'severity') {
          const severityWeight = {
            [Severity.CRITICAL]: 4,
            [Severity.HIGH]: 3,
            [Severity.MEDIUM]: 2,
            [Severity.LOW]: 1
          };
          const valA = severityWeight[a.severity];
          const valB = severityWeight[b.severity];
          return direction === 'asc' ? valA - valB : valB - valA;
        }

        // Generic string sort
        const valA = String(a[key]).toLowerCase();
        const valB = String(b[key]).toLowerCase();

        if (valA < valB) return direction === 'asc' ? -1 : 1;
        if (valA > valB) return direction === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return filtered;
  }, [threats, filterText, categoryFilter, severityFilter, sortConfig]);

  const severityBadge = (severity: Severity) => {
    const colors = {
      [Severity.LOW]: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
      [Severity.MEDIUM]: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300',
      [Severity.HIGH]: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300',
      [Severity.CRITICAL]: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300 font-bold',
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs uppercase tracking-wide border border-transparent dark:border-white/10 ${colors[severity]}`}>
        {severity}
      </span>
    );
  };

  const renderSortIcon = (key: SortKey) => {
    if (sortConfig?.key !== key) return <ArrowUpDown size={14} className="text-slate-300 dark:text-slate-600" />;
    return sortConfig.direction === 'asc' 
      ? <ArrowUp size={14} className="text-blue-500" />
      : <ArrowDown size={14} className="text-blue-500" />;
  };

  // Stats
  const criticalCount = threats.filter(t => t.severity === Severity.CRITICAL).length;
  const highCount = threats.filter(t => t.severity === Severity.HIGH).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700 transition-colors">
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Total Threats</p>
          <p className="text-3xl font-bold text-slate-900 dark:text-white mt-1">{threats.length}</p>
        </div>
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700 transition-colors">
          <p className="text-sm text-red-500 dark:text-red-400 font-medium">Critical Severity</p>
          <p className="text-3xl font-bold text-red-600 dark:text-red-400 mt-1">{criticalCount}</p>
        </div>
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700 transition-colors">
          <p className="text-sm text-orange-500 dark:text-orange-400 font-medium">High Severity</p>
          <p className="text-3xl font-bold text-orange-600 dark:text-orange-400 mt-1">{highCount}</p>
        </div>
         <div className="bg-gradient-to-br from-slate-900 to-slate-800 dark:from-blue-600 dark:to-blue-700 p-6 rounded-xl shadow-sm border border-slate-700 dark:border-blue-500 text-white flex flex-col justify-center items-center transition-colors">
            <button onClick={onReset} className="text-sm font-medium hover:text-slate-300 dark:hover:text-blue-100 underline">Start New Analysis</button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-4 mb-6 flex flex-col md:flex-row gap-4 justify-between items-center sticky top-4 z-10 transition-colors">
        <div className="flex flex-col md:flex-row gap-3 w-full md:w-auto">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Search threats..." 
              className="pl-10 pr-4 py-2 border border-slate-200 dark:border-slate-600 rounded-lg text-sm w-full md:w-64 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
            />
          </div>
          
          <div className="flex gap-2">
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <select 
                className="pl-9 pr-8 py-2 border border-slate-200 dark:border-slate-600 rounded-lg text-sm bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none transition-colors"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="All">All Categories</option>
                {Object.values(MeastroCategory).map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            
             <select 
                className="px-4 py-2 border border-slate-200 dark:border-slate-600 rounded-lg text-sm bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
                value={severityFilter}
                onChange={(e) => setSeverityFilter(e.target.value)}
              >
                <option value="All">All Severities</option>
                {Object.values(Severity).map(s => <option key={s} value={s}>{s}</option>)}
              </select>
          </div>
        </div>

        <div className="flex gap-2">
           <button 
            onClick={() => exportToCSV(threats)}
            className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-white rounded-lg text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-600 transition-colors"
           >
            <Download size={16} /> CSV
           </button>
           <button 
            onClick={() => exportToPDF(threats, analysis)}
            className="flex items-center gap-2 px-4 py-2 bg-slate-900 dark:bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-slate-800 dark:hover:bg-blue-500 transition-colors"
           >
            <Download size={16} /> PDF Report
           </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden transition-colors">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-700/50 border-b border-slate-200 dark:border-slate-700 text-xs uppercase text-slate-500 dark:text-slate-400 font-semibold tracking-wider transition-colors">
                <th 
                  className="px-6 py-4 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors group"
                  onClick={() => handleSort('id')}
                >
                  <div className="flex items-center gap-1">ID {renderSortIcon('id')}</div>
                </th>
                <th 
                  className="px-6 py-4 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors group"
                  onClick={() => handleSort('title')}
                >
                  <div className="flex items-center gap-1">Title {renderSortIcon('title')}</div>
                </th>
                <th 
                  className="px-6 py-4 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors group"
                  onClick={() => handleSort('category')}
                >
                  <div className="flex items-center gap-1">Category {renderSortIcon('category')}</div>
                </th>
                <th 
                  className="px-6 py-4 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors group"
                  onClick={() => handleSort('severity')}
                >
                  <div className="flex items-center gap-1">Severity {renderSortIcon('severity')}</div>
                </th>
                <th className="px-6 py-4">Impact Preview</th>
                <th className="px-6 py-4"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {filteredAndSortedThreats.length > 0 ? (
                filteredAndSortedThreats.map((threat) => (
                  <tr key={threat.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors group">
                    <td className="px-6 py-4 text-sm font-mono text-slate-500 dark:text-slate-400">{threat.id}</td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-slate-900 dark:text-white">{threat.title}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[200px]">{threat.description}</p>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200">
                        {threat.category}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {severityBadge(threat.severity)}
                    </td>
                     <td className="px-6 py-4 text-sm text-slate-500 dark:text-slate-400 max-w-xs truncate">
                      {threat.impact}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => setSelectedThreat(threat)}
                        className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 text-sm font-medium inline-flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        View <ChevronRight size={14} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400 dark:text-slate-500">
                    <div className="flex flex-col items-center gap-2">
                      <AlertOctagon size={32} />
                      <p>No threats match your filters.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        {/* Footer Pagination (Simulated) */}
        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between text-sm text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-800 transition-colors">
          <p>Showing {filteredAndSortedThreats.length} of {threats.length} threats</p>
        </div>
      </div>

      <ThreatDetailModal 
        threat={selectedThreat} 
        onClose={() => setSelectedThreat(null)} 
      />
    </div>
  );
};

export default Dashboard;