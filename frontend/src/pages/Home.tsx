import React, { useState, useEffect } from 'react';
import { getVideos, ingestMockData, ingestYoutubeVideo } from '../api';
import type { Video } from '../types';
import VideoCard from '../components/VideoCard';
import { Loader2, Plus, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Home: React.FC = () => {
    const [videos, setVideos] = useState<Video[]>([]);
    const [loading, setLoading] = useState(true);
    const [ingesting, setIngesting] = useState(false);
    const [filter, setFilter] = useState<'all' | 'short' | 'medium' | 'long'>('all');
    const [showIngestModal, setShowIngestModal] = useState(false);
    const [youtubeUrl, setYoutubeUrl] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        fetchVideos();
    }, [filter]);

    const fetchVideos = async () => {
        setLoading(true);
        try {
            let min, max;
            if (filter === 'short') { max = 2; }
            else if (filter === 'medium') { min = 2; max = 5; }
            else if (filter === 'long') { min = 5; max = 15; }
            
            const data = await getVideos(min, max);
            setVideos(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleMockIngest = async () => {
        setIngesting(true);
        try {
            await ingestMockData();
            await fetchVideos();
        } catch (error) {
            console.error(error);
        } finally {
            setIngesting(false);
        }
    };

    const handleRealIngest = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIngesting(true);
        
        try {
            // Extract ID from URL
            let id = youtubeUrl;
            if (youtubeUrl.includes('v=')) {
                id = youtubeUrl.split('v=')[1].split('&')[0];
            } else if (youtubeUrl.includes('youtu.be/')) {
                id = youtubeUrl.split('youtu.be/')[1].split('?')[0];
            }
            
            if (id.length !== 11) {
                throw new Error("Invalid YouTube ID");
            }

            await ingestYoutubeVideo(id);
            setYoutubeUrl('');
            setShowIngestModal(false);
            await fetchVideos();
        } catch (err: any) {
            console.error(err);
            setError(err.response?.data?.detail || err.message || 'Failed to ingest video');
        } finally {
            setIngesting(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Navbar */}
            <nav className="bg-white border-b border-gray-100 sticky top-0 z-10 shadow-sm/50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="bg-blue-600 text-white p-1.5 rounded-lg font-bold text-lg shadow-sm">NI</div>
                        <span className="font-bold text-xl text-gray-900 tracking-tight">News Insight</span>
                    </div>
                    <div className="flex gap-4">
                        <button 
                            onClick={() => setShowIngestModal(true)}
                            className="bg-gray-900 text-white px-4 py-2 rounded-lg font-medium hover:bg-gray-800 transition-colors inline-flex items-center gap-2 text-sm"
                        >
                            <Plus className="w-4 h-4" /> Add Video
                        </button>
                    </div>
                </div>
            </nav>

            {/* Hero */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center space-y-6">
                <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight sm:text-5xl lg:text-6xl">
                    Learn Global News Through <br className="hidden sm:block" />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">Short Videos</span>
                </h1>
                <p className="text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
                    Watch news, understand context with AI explanations, and expand your vocabulary effortlessly.
                </p>
                <div className="pt-6 flex justify-center gap-4">
                     <button 
                        onClick={handleMockIngest}
                        disabled={ingesting}
                        className="bg-white text-gray-700 border border-gray-200 px-6 py-3 rounded-full font-medium hover:bg-gray-50 transition-colors inline-flex items-center gap-2 shadow-sm hover:shadow transform hover:-translate-y-0.5"
                    >
                        {ingesting ? <Loader2 className="animate-spin w-4 h-4" /> : 'Generate Sample Data'}
                    </button>
                </div>
            </div>

            {/* Filters */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-10">
                <div className="flex gap-3 justify-center flex-wrap">
                    {['all', 'short', 'medium', 'long'].map((f) => {
                        const label = f === 'all' ? 'All' : f === 'short' ? '< 2 min' : f === 'medium' ? '2-5 min' : '5-15 min';
                        const isActive = filter === f;
                        return (
                            <button
                                key={f}
                                onClick={() => setFilter(f as any)}
                                className={`px-5 py-2.5 rounded-full text-sm font-medium transition-all ${
                                    isActive 
                                        ? 'bg-blue-600 text-white shadow-md shadow-blue-200 scale-105' 
                                        : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200 hover:border-gray-300'
                                }`}
                            >
                                {label}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Video Grid */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
                {loading && videos.length === 0 ? (
                    <div className="flex justify-center py-20">
                        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
                    </div>
                ) : videos.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                        {videos.map((video) => (
                            <VideoCard 
                                key={video.id} 
                                video={video} 
                                onClick={() => navigate(`/video/${video.id}`)}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-300">
                        <p className="text-gray-500 text-lg">No videos found yet.</p>
                        <p className="text-gray-400 text-sm mt-2">Try adding a video or generating sample data.</p>
                    </div>
                )}
            </div>

            {/* Ingest Modal */}
            {showIngestModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-5 animate-in zoom-in-95 duration-200">
                        <div className="flex justify-between items-center">
                            <h2 className="text-xl font-bold text-gray-900">Add YouTube Video</h2>
                            <button onClick={() => setShowIngestModal(false)} className="p-1 hover:bg-gray-100 rounded-full">
                                <X className="w-5 h-5 text-gray-500" />
                            </button>
                        </div>
                        
                        <form onSubmit={handleRealIngest} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">YouTube URL or ID</label>
                                <input 
                                    type="text" 
                                    value={youtubeUrl}
                                    onChange={(e) => setYoutubeUrl(e.target.value)}
                                    placeholder="https://www.youtube.com/watch?v=..."
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                                    required
                                />
                                <p className="text-xs text-gray-500 mt-2">
                                    Supports auto-generated captions.
                                </p>
                            </div>
                            
                            {error && (
                                <div className="text-red-500 text-sm bg-red-50 p-3 rounded-lg">
                                    {error}
                                </div>
                            )}
                            
                            <button 
                                type="submit" 
                                disabled={ingesting}
                                className="w-full bg-blue-600 text-white py-2.5 rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2"
                            >
                                {ingesting ? <Loader2 className="animate-spin w-4 h-4" /> : 'Process Video'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Home;
