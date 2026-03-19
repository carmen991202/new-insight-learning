import React from 'react';
import type { Transcript, Term } from '../types';

interface TranscriptViewProps {
    transcripts: Transcript[];
    onTermClick: (term: Term) => void;
}

const TranscriptView: React.FC<TranscriptViewProps> = ({ transcripts, onTermClick }) => {
    return (
        <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
            {transcripts.map((t) => (
                <div key={t.id} className="flex gap-4 p-3 hover:bg-gray-50 rounded-lg transition-colors group">
                    <span className="text-xs text-gray-400 font-mono shrink-0 w-10 pt-1.5 opacity-60 group-hover:opacity-100 transition-opacity">
                        {formatTime(t.start_time)}
                    </span>
                    <div className="flex-1 space-y-1">
                        <p className="text-[17px] leading-[1.7] text-gray-900 font-normal">
                            <RenderSentence 
                                sentence={t.sentence} 
                                terms={t.sentence_terms?.map(st => st.term) || []}
                                onTermClick={onTermClick}
                            />
                        </p>
                        {/* Placeholder for translation if added to backend */}
                    </div>
                </div>
            ))}
        </div>
    );
};

const RenderSentence = ({ sentence, terms, onTermClick }: { sentence: string, terms: Term[], onTermClick: (t: Term) => void }) => {
    if (!terms.length) return <>{sentence}</>;
    
    // Sort terms by length descending to match longest phrases first
    // Note: This regex approach matches case-insensitive but preserves original casing in display
    const termMap = new Map<string, Term>();
    // Deduplicate terms by lowercased string
    terms.forEach(t => termMap.set(t.term.toLowerCase(), t));
    
    if (termMap.size === 0) return <>{sentence}</>;

    const escapeRegExp = (string: string) => string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    
    // Create regex pattern: \b(term1|term2|...)\b
    // Use word boundaries \b to avoid matching partial words
    const patternString = `\\b(${Array.from(termMap.keys()).map(escapeRegExp).join('|')})\\b`;
    const pattern = new RegExp(patternString, 'gi');
    
    const parts = sentence.split(pattern);
    
    return (
        <>
            {parts.map((part, i) => {
                const lowerPart = part.toLowerCase();
                const term = termMap.get(lowerPart);
                if (term) {
                    return (
                        <span 
                            key={i}
                            className="text-blue-600 font-medium cursor-pointer hover:underline decoration-blue-400 underline-offset-4 decoration-2"
                            onClick={(e) => {
                                e.stopPropagation();
                                onTermClick(term);
                            }}
                        >
                            {part}
                        </span>
                    );
                }
                return <span key={i}>{part}</span>;
            })}
        </>
    );
};

function formatTime(seconds: number) {
    const min = Math.floor(seconds / 60);
    const sec = Math.floor(seconds % 60);
    return `${min}:${sec.toString().padStart(2, '0')}`;
}

export default TranscriptView;
