import axios from 'axios';
import type { Video, Transcript, Term } from './types';

const API_URL = 'http://localhost:8000';

export const getVideos = async (min?: number, max?: number) => {
    const params = new URLSearchParams();
    if (min) params.append('duration_min', min.toString());
    if (max) params.append('duration_max', max.toString());
    const response = await axios.get<Video[]>(`${API_URL}/videos`, { params });
    return response.data;
};

export const getVideo = async (id: number) => {
    const response = await axios.get<Video>(`${API_URL}/videos/${id}`);
    return response.data;
};

export const getTranscripts = async (videoId: number) => {
    const response = await axios.get<Transcript[]>(`${API_URL}/videos/${videoId}/transcripts`);
    return response.data;
};

export const getTerm = async (id: number) => {
    const response = await axios.get<Term>(`${API_URL}/terms/${id}`);
    return response.data;
};

export const ingestMockData = async () => {
    await axios.post(`${API_URL}/ingest/mock`);
};

export const ingestYoutubeVideo = async (youtubeId: string) => {
    const response = await axios.post(`${API_URL}/ingest/youtube`, { youtube_id: youtubeId });
    return response.data;
};
