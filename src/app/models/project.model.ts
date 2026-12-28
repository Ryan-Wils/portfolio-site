export interface Project {
  id: string;
  name: string;
  type: string;
  description: string;
  contribution: string;
  url?: string;
  previewImage?: string;
  previewType: 'screenshot' | 'artwork';
  imageWidth?: number;
  imageHeight?: number;
  logoImage?: string;
}
