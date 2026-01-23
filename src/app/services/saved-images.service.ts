import { Injectable } from '@angular/core';
import { SavedImage } from '../models/saved-image.model';
import { FireBaseService } from './fire-base.service';
import { SpaceImage } from '../models/space-image.model';

@Injectable({
  providedIn: 'root',
})
export class SavedImagesService {
  public listeSaveId: SavedImage[] = [];
  private useFirebase = true;

  constructor(private firebaseService: FireBaseService) {
    // Charger les favoris depuis Firebase au démarrage
    this.loadFavoritesFromFirebase();
  }

  // Charger les favoris depuis Firebase
  private async loadFavoritesFromFirebase(): Promise<void> {
    if (!this.useFirebase) return;
    
    try {
      await this.firebaseService.waitForAuthReady();
      const user = this.firebaseService.getCurrentUser();
      if (user) {
        const favorites = await this.firebaseService.getUserFavorites(user.uid);
        this.listeSaveId = favorites;
      }
    } catch (error) {
      console.error('Error loading favorites from Firebase:', error);
    }
  }

  // Vérifier si une image est favorite
  public getStatusId(id_image: string): boolean {
    return this.listeSaveId.some((image) => image.id === id_image);
  }

  // Ajouter une image aux favoris
  public async addElementToListeSaveById(id_image: string, imageInfo?: SpaceImage): Promise<void> {
    if (this.getStatusId(id_image)) {
      return;
    }

    // Ajouter localement avec payload pour éviter de refetch
    this.listeSaveId.push({
      id: id_image,
      imageInfo: imageInfo || null,
    });

    // Ajouter à Firebase
    if (this.useFirebase) {
      try {
        const user = this.firebaseService.getCurrentUser();
        if (user && imageInfo) {
          await this.firebaseService.addToFavorites(user.uid, imageInfo);
        }
      } catch (error) {
        console.error('Error adding to Firebase favorites:', error);
      }
    }
  }

  // Supprimer une image des favoris
  public async deleteElementFromListeSaveById(id_image: string): Promise<void> {
    this.listeSaveId = this.listeSaveId.filter((image) => image.id !== id_image);

    // Supprimer de Firebase
    if (this.useFirebase) {
      try {
        const user = this.firebaseService.getCurrentUser();
        if (user) {
          await this.firebaseService.removeFromFavorites(user.uid, id_image);
        }
      } catch (error) {
        console.error('Error removing from Firebase favorites:', error);
      }
    }
  }

  // Obtenir la liste des favoris
  public getListeSave(): SavedImage[] {
    return this.listeSaveId;
  }

  // Recharger les favoris depuis Firebase
  public async refreshFavorites(): Promise<void> {
    await this.loadFavoritesFromFirebase();
  }

  // Toggle Firebase usage
  public setUseFirebase(use: boolean): void {
    this.useFirebase = use;
  }
}
