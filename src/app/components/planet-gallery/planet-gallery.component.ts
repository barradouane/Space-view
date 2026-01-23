import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FixedModule } from '../../Fixed_module';
import { ApiSpaceImagesService } from '../../services/api-space-images.service';
import { SavedImagesService } from '../../services/saved-images.service';
import { SpaceImage } from '../../models/space-image.model';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-planet-gallery',
  standalone: true,
  imports: [FixedModule, CommonModule, FormsModule],
  templateUrl: './planet-gallery.component.html',
  styleUrl: './planet-gallery.component.scss'
})
export class PlanetGalleryComponent implements OnInit {
  public planetId: string = '';
  public planetName: string = '';
  public planetColor: string = 'blue';
  public images: SpaceImage[] = [];
  public favorites: Set<string> = new Set();
  public isLoading: boolean = false;
  public sortOrder: 'desc' | 'asc' = 'desc';
  
  private planetConfig: Record<string, { name: string; queries: string[]; color: string }> = {
    mercury: { 
      name: 'Mercure', 
      queries: ['mercury planet', 'mercury nasa', 'mercury messenger', 'mercury surface', 'mercury craters'],
      color: 'orange' 
    },
    venus: { 
      name: 'Vénus', 
      queries: ['venus planet', 'venus nasa', 'venus magellan', 'venus atmosphere', 'venus clouds'],
      color: 'yellow' 
    },
    earth: { 
      name: 'Terre', 
      queries: ['earth planet', 'earth blue marble', 'earth from space', 'earth iss', 'earth nasa'],
      color: 'blue' 
    },
    mars: { 
      name: 'Mars', 
      queries: ['mars planet', 'mars rover', 'mars nasa', 'mars curiosity', 'mars perseverance', 'mars landscape'],
      color: 'red' 
    },
    jupiter: { 
      name: 'Jupiter', 
      queries: ['jupiter planet', 'jupiter nasa', 'jupiter juno', 'jupiter great red spot', 'jupiter clouds'],
      color: 'amber' 
    },
    saturn: { 
      name: 'Saturne', 
      queries: ['saturn planet', 'saturn rings', 'saturn cassini', 'saturn nasa', 'saturn titan'],
      color: 'yellow' 
    },
    uranus: { 
      name: 'Uranus', 
      queries: ['uranus planet', 'uranus nasa', 'uranus voyager', 'uranus rings'],
      color: 'cyan' 
    },
    neptune: { 
      name: 'Neptune', 
      queries: ['neptune planet', 'neptune nasa', 'neptune voyager', 'neptune triton'],
      color: 'blue' 
    },
  };

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private apiService: ApiSpaceImagesService,
    private savedImagesService: SavedImagesService
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.planetId = params['id'];
      const config = this.planetConfig[this.planetId];
      
      if (config) {
        this.planetName = config.name;
        this.planetColor = config.color;
        this.loadPlanetImages(config.queries);
      } else {
        this.router.navigate(['/user-dashboard']);
      }
    });

    this.loadFavorites();
  }

  /**
   * Load all images for the planet
   */
  private loadPlanetImages(queries: string[]): void {
    this.isLoading = true;
    const requests = queries.map(query => this.apiService.getSpaceImages(query));

    forkJoin(requests).subscribe({
      next: (resultSets) => {
        const allImages = resultSets.flat();
        // Deduplicate by id
        const seenIds = new Set<string>();
        this.images = allImages.filter(img => {
          if (seenIds.has(img.id)) return false;
          seenIds.add(img.id);
          return true;
        });
        this.sortImages();
        this.isLoading = false;
      },
      error: (error) => {
        console.error(`Error loading ${this.planetName}:`, error);
        this.isLoading = false;
      }
    });
  }

  /**
   * Sort images by date
   */
  public sortImages(): void {
    this.images.sort((a, b) => {
      const dateA = new Date(a.date).getTime();
      const dateB = new Date(b.date).getTime();
      return this.sortOrder === 'desc' ? dateB - dateA : dateA - dateB;
    });
  }

  /**
   * Toggle sort order
   */
  public toggleSortOrder(): void {
    this.sortOrder = this.sortOrder === 'desc' ? 'asc' : 'desc';
    this.sortImages();
  }

  /**
   * Load favorites
   */
  private loadFavorites(): void {
    this.favorites = new Set(this.savedImagesService.listeSaveId.map(img => img.id || ''));
  }

  /**
   * Toggle favorite
   */
  public toggleFavorite(image: SpaceImage): void {
    if (this.favorites.has(image.id || '')) {
      this.favorites.delete(image.id || '');
      this.savedImagesService.deleteElementFromListeSaveById(image.id || '');
    } else {
      this.favorites.add(image.id || '');
      this.savedImagesService.addElementToListeSaveById(image.id || '', image);
    }
  }

  /**
   * Check if image is favorite
   */
  public isFavorite(imageId: string | undefined): boolean {
    return this.favorites.has(imageId || '');
  }

  /**
   * Get color classes for planet
   */
  public getPlanetColorClasses(): { border: string; bg: string; text: string } {
    const colorMap: Record<string, { border: string; bg: string; text: string }> = {
      orange: { border: 'border-orange-500/30', bg: 'bg-orange-500/20', text: 'text-orange-400' },
      yellow: { border: 'border-yellow-500/30', bg: 'bg-yellow-500/20', text: 'text-yellow-400' },
      blue: { border: 'border-blue-500/30', bg: 'bg-blue-500/20', text: 'text-blue-400' },
      red: { border: 'border-red-500/30', bg: 'bg-red-500/20', text: 'text-red-400' },
      amber: { border: 'border-amber-500/30', bg: 'bg-amber-500/20', text: 'text-amber-400' },
      cyan: { border: 'border-cyan-500/30', bg: 'bg-cyan-500/20', text: 'text-cyan-400' },
    };
    return colorMap[this.planetColor] || colorMap['blue'];
  }

  /**
   * Navigate to image detail
   */
  public viewImage(image: SpaceImage): void {
    if (image.id) {
      this.router.navigate(['/user-dashboard/space-image', image.id]);
    } else {
      console.warn('Image sans ID:', image);
    }
  }

  /**
   * Go back to gallery
   */
  public goBack(): void {
    this.router.navigate(['/user-dashboard']);
  }

  /**
   * Track by function
   */
  public trackById(index: number, image: SpaceImage): string {
    return image.id || index.toString();
  }
}
