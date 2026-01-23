import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FixedModule } from '../../Fixed_module';
import { ApiSpaceImagesService } from '../../services/api-space-images.service';
import { SavedImagesService } from '../../services/saved-images.service';
import { SpaceImage } from '../../models/space-image.model';

interface CategoryConfig {
  name: string;
  queries: string[];
  color: string;
  description: string;
}

@Component({
  selector: 'app-category-gallery',
  standalone: true,
  imports: [FixedModule, CommonModule, FormsModule],
  templateUrl: './category-gallery.component.html',
  styleUrl: './category-gallery.component.scss'
})
export class CategoryGalleryComponent implements OnInit {
  public categoryId: string = '';
  public categoryName: string = '';
  public categoryColor: string = 'blue';
  public categoryDescription: string = '';
  public images: SpaceImage[] = [];
  public favorites: Set<string> = new Set();
  public isLoading: boolean = false;
  public sortOrder: 'desc' | 'asc' = 'desc';
  
  private categoryConfigs: Record<string, CategoryConfig> = {
    galaxies: {
      name: 'Galaxies',
      queries: ['spiral galaxy', 'elliptical galaxy', 'irregular galaxy', 'galaxy cluster', 'andromeda galaxy', 'whirlpool galaxy'],
      color: 'purple',
      description: 'Explorez les galaxies lointaines de notre univers'
    },
    nebula: {
      name: 'Nébuleuses',
      queries: ['planetary nebula', 'emission nebula', 'reflection nebula', 'dark nebula', 'orion nebula', 'crab nebula', 'eagle nebula'],
      color: 'pink',
      description: 'Découvrez les pouponnières d\'étoiles et nuages cosmiques'
    },
    mission: {
      name: 'Missions Spatiales',
      queries: ['apollo mission', 'space shuttle', 'international space station ISS', 'mars rover', 'spacewalk EVA', 'rocket launch', 'satellite deployment'],
      color: 'orange',
      description: 'Revivez les grandes missions spatiales'
    },
    telescope: {
      name: 'Télescopes',
      queries: ['hubble space telescope', 'james webb telescope', 'chandra x-ray', 'spitzer telescope', 'telescope observation', 'deep space observation'],
      color: 'indigo',
      description: 'Les images capturées par les grands télescopes spatiaux'
    }
  };

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private apiService: ApiSpaceImagesService,
    private savedImagesService: SavedImagesService
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.categoryId = params['id'];
      const config = this.categoryConfigs[this.categoryId];
      
      if (config) {
        this.categoryName = config.name;
        this.categoryColor = config.color;
        this.categoryDescription = config.description;
        this.loadCategoryImages(config.queries);
      } else {
        this.router.navigate(['/user-dashboard']);
      }
    });

    this.loadFavorites();
  }

  /**
   * Load images for the category using multiple queries
   */
  private loadCategoryImages(queries: string[]): void {
    this.isLoading = true;
    this.images = [];
    
    let completedQueries = 0;
    const allImages: SpaceImage[] = [];

    queries.forEach(query => {
      this.apiService.getSpaceImages(query).subscribe({
        next: (images) => {
          allImages.push(...images);
          completedQueries++;
          
          if (completedQueries === queries.length) {
            // Remove duplicates based on image ID
            const uniqueImages = allImages.filter((img, index, self) => 
              index === self.findIndex(t => t.id === img.id)
            );
            this.images = uniqueImages;
            this.sortImages();
            this.isLoading = false;
          }
        },
        error: (error) => {
          console.error(`Error loading ${query}:`, error);
          completedQueries++;
          if (completedQueries === queries.length) {
            this.sortImages();
            this.isLoading = false;
          }
        }
      });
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
   * Get color classes for category
   */
  public getCategoryColorClasses(): { border: string; bg: string; text: string } {
    const colorMap: Record<string, { border: string; bg: string; text: string }> = {
      purple: { border: 'border-purple-500/30', bg: 'bg-purple-500/20', text: 'text-purple-400' },
      pink: { border: 'border-pink-500/30', bg: 'bg-pink-500/20', text: 'text-pink-400' },
      orange: { border: 'border-orange-500/30', bg: 'bg-orange-500/20', text: 'text-orange-400' },
      indigo: { border: 'border-indigo-500/30', bg: 'bg-indigo-500/20', text: 'text-indigo-400' },
    };
    return colorMap[this.categoryColor] || colorMap['purple'];
  }

  /**
   * Navigate to image detail
   */
  public viewImage(image: SpaceImage): void {
    if (image.id) {
      this.router.navigate(['/user-dashboard/space-image', image.id]);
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
