import React from 'react';
import type { Term } from '../types';
import { X } from 'lucide-react';

interface TermModalProps {
    term: Term | null;
    onClose: () => void;
}

const TermModal: React.FC<TermModalProps> = ({ term, onClose }) => {
    if (!term) return null;

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200" onClick={onClose}>
            <div 
                className="bg-white rounded-2xl shadow-2xl w-full max-w-[360px] p-6 space-y-5 animate-in zoom-in-95 duration-200 border border-gray-100"
                onClick={e => e.stopPropagation()}
            >
                <div className="flex justify-between items-start border-b border-gray-100 pb-4">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900 tracking-tight">{term.term}</h2>
                        <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full mt-1 inline-block">
                            {term.type}
                        </span>
                    </div>
                    <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-full transition-colors -mr-2 -mt-2">
                        <X className="w-5 h-5 text-gray-400" />
                    </button>
                </div>
                
                <div className="space-y-4">
                    <div>
                        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-2">
                            Meaning
                        </h3>
                        <p className="text-gray-800 text-[15px] leading-relaxed font-medium">{term.meaning}</p>
                    </div>
                    
                    {term.historical_background && (
                        <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-2">
                                Historical Context
                            </h3>
                            <p className="text-gray-600 text-sm leading-relaxed">{term.historical_background}</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default TermModal;
