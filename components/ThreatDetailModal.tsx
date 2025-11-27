import React from 'react';
import { Threat, Severity } from '../types';
import { X, ShieldAlert, ShieldCheck, Target, AlertTriangle, Layers } from 'lucide-react';

interface Props {
  threat: Threat | null;
  onClose: () => void;
}

const ThreatDetailModal: React.FC<Props> = ({ threat, onClose }) => {
  if (!threat) return null;

  const severityColor = {
    [Severity.LOW]: 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-800',
    [Severity.MEDIUM]: 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-300 dark:border-yellow-800',
    [Severity.HIGH]: 'bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-900/30 dark:text-orange-300 dark:border-orange-800',
    [Severity.CRITICAL]: 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800',
  }[threat.severity];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200 border border-transparent dark:border-slate-700 transition-colors">
        
        {/* Header */}
        <div className="flex items-start justify-between p-6 border-b border-gray-100 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="text-gray-400 dark:text-slate-500 font-mono text-sm font-bold tracking-wider">{threat.id}</span>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${severityColor}`}>
                {threat.severity}
              </span>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{threat.title}</h2>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-8">
          
          {/* Category & Assets */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-lg border border-slate-100 dark:border-slate-700">
              <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 mb-2">
                <Layers size={18} />
                <span className="text-sm font-semibold uppercase">Category</span>
              </div>
              <p className="font-medium text-slate-900 dark:text-white">{threat.category}</p>
            </div>
            <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-lg border border-slate-100 dark:border-slate-700">
              <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 mb-2">
                <Target size={18} />
                <span className="text-sm font-semibold uppercase">Affected Assets</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {threat.assets.map((asset, i) => (
                  <span key={i} className="inline-flex items-center px-2 py-1 rounded bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-xs font-medium text-slate-700 dark:text-slate-200 shadow-sm">
                    {asset}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 className="flex items-center gap-2 text-lg font-semibold text-gray-900 dark:text-white mb-3">
              <AlertTriangle className="text-amber-500" size={20} />
              Threat Description
            </h3>
            <p className="text-gray-600 dark:text-slate-300 leading-relaxed text-justify">
              {threat.description}
            </p>
          </div>

          {/* Impact */}
          <div>
            <h3 className="flex items-center gap-2 text-lg font-semibold text-gray-900 dark:text-white mb-3">
              <ShieldAlert className="text-red-500 dark:text-red-400" size={20} />
              Operational Impact
            </h3>
            <div className="bg-red-50/50 dark:bg-red-900/10 rounded-lg p-4 border border-red-100 dark:border-red-900/30 text-gray-700 dark:text-slate-300 leading-relaxed">
              {threat.impact}
            </div>
          </div>

          {/* Mitigation */}
          <div>
            <h3 className="flex items-center gap-2 text-lg font-semibold text-gray-900 dark:text-white mb-3">
              <ShieldCheck className="text-green-600 dark:text-green-400" size={20} />
              Recommended Mitigation
            </h3>
            <div className="bg-green-50/50 dark:bg-green-900/10 rounded-lg p-4 border border-green-100 dark:border-green-900/30 text-gray-700 dark:text-slate-300 leading-relaxed">
              {threat.mitigation}
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 bg-gray-50 dark:bg-slate-800 border-t border-gray-100 dark:border-slate-700 flex justify-end rounded-b-xl">
          <button 
            onClick={onClose}
            className="px-6 py-2 bg-slate-900 dark:bg-blue-600 text-white font-medium rounded-lg hover:bg-slate-800 dark:hover:bg-blue-500 transition-colors shadow-sm"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default ThreatDetailModal;