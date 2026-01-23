import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FixedModule } from '../../Fixed_module';
import { SavedImagesService } from '../../services/saved-images.service';
import { ApiSpaceImagesService } from '../../services/api-space-images.service';
import { SpaceImage } from '../../models/space-image.model';

@Component({
  selector: 'app-saved-images',
  standalone: true,
  imports: [FixedModule, CommonModule],
  templateUrl: './saved-images.component.html',
  styleUrl: './saved-images.component.scss',
})
export class SavedImagesComponent implements OnInit {
  public loading: boolean = true;
  public images: SpaceImage[] = [];

  constructor(
    public savedImages: SavedImagesService,
    private apiSpaceImagesService: ApiSpaceImagesService,
    private router: Router
  ) {}

  async ngOnInit(): Promise<void> {
    window.scrollTo(0, 0);
    await this.loadAllFavorites();
  }

  // Charger toutes les images favorites
  private async loadAllFavorites(): Promise<void> {
    this.loading = true;
    await this.savedImages.refreshFavorites();
    const favorites = this.savedImages.getListeSave();
    
    if (favorites.length === 0) {
      this.loading = false;
      return;
    }

    try {
      const results = await Promise.all(
        favorites.map(async (fav) => {
          if (fav.imageInfo) {
            return fav.imageInfo as SpaceImage;
          }
          const fromApi = await this.apiSpaceImagesService.getSpaceImageById(fav.id).toPromise();
          return fromApi as SpaceImage | undefined;
        })
      );

      this.images = results.filter((img): img is SpaceImage => !!img);
    } catch (error) {
      console.error('Error loading favorite images:', error);
    } finally {
      this.loading = false;
    }
  }

  // Retirer des favoris
  public async removeFavorite(imageId: string): Promise<void> {
    await this.savedImages.deleteElementFromListeSaveById(imageId);
    this.images = this.images.filter(img => img.id !== imageId);
  }

  // Vérifier si une image est favorite
  public isFavorite(imageId: string): boolean {
    return this.savedImages.getStatusId(imageId);
  }

  // Voir les détails d'une image
  public viewImage(imageId: string): void {
    this.router.navigate(['/user-dashboard/space-image', imageId]);
  }

  // Retour à la galerie
  public goBack(): void {
    this.router.navigate(['/user-dashboard']);
  }

  // Track by pour *ngFor
  public trackById(index: number, image: SpaceImage): string {
    return image.id || index.toString();
  }
}
