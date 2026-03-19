import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getVideo, getTranscripts } from '../api';
import type { Video, Transcript, Term } from '../types';
import TranscriptView from '../components/TranscriptView';
import TermModal from '../components/TermModal';
import { ArrowLeft, Loader2, Sparkles } from 'lucide-react';

const VideoPage = () => {
    const { id } = useParams<{ id: string }>();
    const [video, setVideo] = useState<Video | null>(null);
    const [transcripts, setTranscripts] = useState<Transcript[]>([]);
    const [selectedTerm, setSelectedTerm] = useState<Term | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (id) {
            fetchData(parseInt(id));
        }
    }, [id]);

    const fetchData = async (videoId: number) => {
        setLoading(true);
        try {
            const [v, t] = await Promise.all([
                getVideo(videoId),
                getTranscripts(videoId)
            ]);
            setVideo(v);
            setTranscripts(t);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-50">
                <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
            </div>
        );
    }

    if (!video) {
        return <div className="p-8 text-center text-red-500">Video not found</div>;
    }

    return (
        <div className="min-h-screen bg-gray-50 pb-20 font-sans">
            {/* Nav */}
            <nav className="bg-white border-b border-gray-100 sticky top-0 z-20 shadow-sm/30 backdrop-blur-md bg-white/90">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center">
                    <Link to="/" className="flex items-center gap-2 text-gray-500 hover:text-gray-900 transition-colors font-medium">
                        <ArrowLeft className="w-5 h-5" />
                        <span>Back to Home</span>
                    </Link>
                </div>
            </nav>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Video & Summary */}
                <div className="lg:col-span-2 space-y-8">
                    {/* Video Player */}
                    <div className="bg-black rounded-2xl overflow-hidden shadow-xl aspect-video ring-1 ring-black/5">
                        <iframe 
                            src={`https://www.youtube.com/embed/${video.youtube_id}`}
                            title={video.title}
                            className="w-full h-full border-0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                        />
                    </div>

                    <div className="space-y-4">
                        <h1 className="text-2xl font-bold text-gray-900 leading-tight">{video.title}</h1>
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                            <span className="bg-gray-100 px-2 py-1 rounded text-gray-600 font-medium">BBC News</span>
                            <span>•</span>
                            <span>{Math.floor(video.duration / 60)}:{(video.duration % 60).toString().padStart(2, '0')}</span>
                            <span>•</span>
                            <span>{new Date(video.created_at).toLocaleDateString()}</span>
                        </div>
                    </div>

                    {/* AI Summary */}
                    <div className="bg-gradient-to-br from-white to-blue-50/30 rounded-2xl shadow-sm p-6 border border-blue-100/50">
                        <div className="flex items-center gap-2 mb-4">
                            <div className="bg-blue-100 p-1.5 rounded-lg text-blue-600">
                                <Sparkles className="w-5 h-5" />
                            </div>
                            <h2 className="text-lg font-bold text-gray-900">AI Summary</h2>
                        </div>
                        <p className="text-gray-700 leading-relaxed text-[17px]">
                            {video.summary}
                        </p>
                    </div>
                </div>

                {/* Right Column: Transcript */}
                <div className="lg:col-span-1">
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 h-[calc(100vh-140px)] sticky top-24 flex flex-col overflow-hidden">
                        <div className="p-4 border-b border-gray-100 bg-gray-50/50">
                            <h2 className="font-bold text-gray-900">Transcript</h2>
                            <p className="text-xs text-gray-500 mt-1">Click highlighted terms for context</p>
                        </div>
                        <div className="flex-1 overflow-hidden p-2 bg-white relative">
                            <TranscriptView 
                                transcripts={transcripts} 
                                onTermClick={setSelectedTerm} 
                            />
                            {/* Fade at bottom */}
                            <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-white to-transparent pointer-events-none" />
                        </div>
                    </div>
                </div>
            </div>

            <TermModal 
                term={selectedTerm} 
                onClose={() => setSelectedTerm(null)} 
            />
        </div>
    );
};

export default VideoPage;
