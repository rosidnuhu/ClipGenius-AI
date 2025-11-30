export interface Clip {
  id: string;
  title: string;
  score: number;
  duration: string;
  thumbnail: string;
  transcript: string;
  startTime: number; // in seconds
  endTime: number; // in seconds
}

export interface CaptionStyle {
  fontFamily: 'Modern' | 'Clean' | 'Bold' | 'Serif';
  fontSize: number;
  textColor: string;
  backgroundColor: string; // 'none' | 'black' | 'white' etc
  yPosition: number; // percentage from top
}

export type AppStep = 'input' | 'processing' | 'editor';

export const FONT_MAP = {
  'Modern': 'font-sans font-bold uppercase tracking-wide',
  'Clean': 'font-sans font-medium',
  'Bold': 'font-black uppercase italic',
  'Serif': 'font-serif font-bold',
};