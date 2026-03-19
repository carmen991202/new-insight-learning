export interface Video {
    id: number;
    title: string;
    youtube_id: string;
    duration: number;
    summary: string;
    created_at: string;
}

export interface Term {
    id: number;
    term: string;
    type: string;
    meaning: string;
    historical_background: string;
}

export interface SentenceTerm {
    id: number;
    transcript_id: number;
    term_id: number;
    term: Term;
}

export interface Transcript {
    id: number;
    video_id: number;
    start_time: number;
    end_time: number;
    sentence: string;
    sentence_terms: SentenceTerm[];
}
