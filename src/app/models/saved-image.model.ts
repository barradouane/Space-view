import { SpaceImage } from "./space-image.model";

export interface SavedImage {
  id: string;
  imageInfo: SpaceImage | null;
}
