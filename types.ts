
export enum AppMode {
  HOME = 'HOME',
  EDITOR = 'EDITOR'
}

export enum ToolType {
  LOGO = 'Logo Maker',
  THUMBNAIL = 'YouTube Thumbnail',
  INSTAGRAM = 'Instagram Post',
  FACEBOOK = 'Facebook Cover',
  LINKEDIN = 'LinkedIn Banner',
  TIKTOK = 'TikTok Poster'
}

export interface DesignElement {
  id: string;
  type: 'text' | 'image' | 'shape';
  content?: string; // For text
  imageSrc?: string; // For images
  x: number;
  y: number;
  fontSize?: number; // For text
  color?: string; // For text or shape fill
  fontFamily?: string; // For text
  width?: number; // For images/shapes
  height?: number; // For images/shapes
  
  // Shape specific
  shapeType?: 'circle' | 'square' | 'triangle' | 'polygon' | 'rounded-square';

  // Effects
  shadowBlur?: number;
  shadowColor?: string;
  shadowOffsetX?: number;
  shadowOffsetY?: number;
}

export interface CanvasState {
  backgroundImage: string | null; // Base64
  elements: DesignElement[];
  width: number;
  height: number;
}
