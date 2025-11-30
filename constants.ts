import { Clip } from './types';

// Using a placeholder vertical video for demo purposes
export const DEMO_VIDEO_URL = "https://assets.mixkit.co/videos/preview/mixkit-man-working-on-his-laptop-308-large.mp4";

export const MOCK_CLIPS: Clip[] = [
  {
    id: '1',
    title: 'Nama yang Akrab',
    score: 93,
    duration: '0:15',
    thumbnail: 'https://picsum.photos/id/1012/300/500',
    transcript: "Momen lucu ketika seorang wanita menyadari bahwa dua pria memiliki nama panggilan...",
    startTime: 0,
    endTime: 15
  },
  {
    id: '2',
    title: 'Alasan Ngepel Berdua',
    score: 85,
    duration: '0:12',
    thumbnail: 'https://picsum.photos/id/1025/300/500',
    transcript: "Momen komedi yang melibatkan dua pria yang memberikan alasan konyol.",
    startTime: 15,
    endTime: 27
  },
  {
    id: '3',
    title: 'Komunikasi Unik Bapak-Anak',
    score: 69,
    duration: '0:13',
    thumbnail: 'https://picsum.photos/id/1005/300/500',
    transcript: "Momen lucu yang dimulai dengan pertanyaan tentang keakraban, dijawab dengan serius.",
    startTime: 27,
    endTime: 40
  }
];

export const PROCESSING_STEPS = [
  "Downloading video...",
  "Extracting audio...",
  "AI analyzing funny moments...",
  "Transcribing audio...",
  "Generating 3 clips...",
  "Finalizing viral scores..."
];