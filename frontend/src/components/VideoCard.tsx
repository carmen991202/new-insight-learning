import React from 'react';
import type { Video } from '../types';
import { Play } from 'lucide-react';

interface VideoCardProps {
    video: Video;
    onClick: () => void;
}

const VideoCard: React.FC<VideoCardProps> = ({ video, onClick }) => {
    // Format duration mm:ss
    const minutes = Math.floor(video.duration / 60);
    const seconds = video.duration % 60;
    const durationStr = `${minutes}:${seconds.toString().padStart(2, '0')}`;

    return (
        <div 
            className="bg-white rounded-xl shadow-sm hover:shadow-md hover:scale-[1.02] transition-all cursor-pointer overflow-hidden border border-gray-100"
            onClick={onClick}
        >
            <div className="relative aspect-video bg-gray-200">
                <img 
                    src={`https://img.youtube.com/vi/${video.youtube_id}/mqdefault.jpg`} 
                    alt={video.title}
                    className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity bg-black/20">
                    <Play className="text-white w-12 h-12 fill-current" />
                </div>
                <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                    {durationStr}
                </div>
            </div>
            <div className="p-4">
                <h3 className="font-semibold text-gray-900 line-clamp-2 mb-2 h-12">
                    {video.title}
                </h3>
                <div className="flex items-center text-sm text-gray-500">
                    <span>News Source</span>
                    <span className="mx-2">•</span>
                    <span>{durationStr}</span>
                </div>
            </div>
        </div>
    );
};

export default VideoCard;
