import { Component, OnInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { FixedModule } from '../../Fixed_module';
import { ApiSpaceImagesService } from '../../services/api-space-images.service';
import { SavedImagesService } from '../../services/saved-images.service';
import { SpaceImage } from '../../models/space-image.model';
import { SavedImage } from '../../models/saved-image.model';
import { forkJoin } from 'rxjs';

interface FilterOption {
  key: string;
  label: string;
  active: boolean;
}

interface Category {
  id: string;
  name: string;
  query: string;
}

interface Planet {
  id: string;
  name: string;
  query: string;
  color: string;
  images: SpaceImage[];
  loading: boolean;
}

@Component({
  selector: 'app-space-gallery',
  imports: [FixedModule, CommonModule, FormsModule],
  templateUrl: './space-gallery.component.html',
  styleUrl: './space-gallery.component.scss'
})
export class SpaceGalleryComponent implements OnInit {
  // Categories
  public categories: Category[] = [
    { id: 'system', name: 'Système Solaire', query: 'solar system planets' },
    { id: 'galaxies', name: 'Galaxies', query: 'spiral galaxy hubble deep field' },
    { id: 'nebula', name: 'Nébuleuses', query: 'colorful nebula emission reflection' },
    { id: 'mission', name: 'Missions', query: 'space mission apollo ISS mars' },
    { id: 'telescope', name: 'Télescopes', query: 'hubble james webb telescope observation' },
  ];

  // Planets data structure with multiple queries
  public planets: Planet[] = [
    { id: 'mercury', name: 'Mercure', query: 'mercury', color: 'orange', images: [], loading: false },
    { id: 'venus', name: 'Vénus', query: 'venus', color: 'yellow', images: [], loading: false },
    { id: 'earth', name: 'Terre', query: 'earth', color: 'blue', images: [], loading: false },
    { id: 'mars', name: 'Mars', query: 'mars', color: 'red', images: [], loading: false },
    { id: 'jupiter', name: 'Jupiter', query: 'jupiter', color: 'amber', images: [], loading: false },
    { id: 'saturn', name: 'Saturne', query: 'saturn', color: 'yellow', images: [], loading: false },
    { id: 'uranus', name: 'Uranus', query: 'uranus', color: 'cyan', images: [], loading: false },
    { id: 'neptune', name: 'Neptune', query: 'neptune', color: 'blue', images: [], loading: false },
  ];

  // Additional queries for each planet
  private planetQueries: Record<string, string[]> = {
    mercury: ['mercury planet', 'mercury nasa', 'mercury messenger'],
    venus: ['venus planet', 'venus nasa', 'venus magellan'],
    earth: ['earth planet', 'earth blue marble', 'earth from space'],
    mars: ['mars planet', 'mars rover', 'mars nasa'],
    jupiter: ['jupiter planet', 'jupiter nasa', 'jupiter juno'],
    saturn: ['saturn planet', 'saturn rings', 'saturn cassini'],
    uranus: ['uranus planet', 'uranus nasa', 'uranus voyager'],
    neptune: ['neptune planet', 'neptune nasa', 'neptune voyager'],
  };

  // Active category
  public activeCategory: string = '';
  public activePlanet: string = '';

  // Images data
  public allImages: SpaceImage[] = [];
  public displayedImages: SpaceImage[] = [];
  public filteredImages: SpaceImage[] = [];

  // UI State
  public loading: boolean = false;
  public searchQuery: string = '';
  public sortBy: string = 'recent';
  public favorites: Set<string> = new Set();
  public isLoadingMore: boolean = false;

  // Infinite scroll
  private currentPage: number = 0;
  private itemsPerPage: number = 12;

  // Filters
  public filters: FilterOption[] = [
    { key: 'high-quality', label: '🔥 Haute Qualité', active: false },
    { key: 'high-res', label: '4K+', active: false },
    { key: 'recent', label: '🆕 Récent', active: false },
  ];

  constructor(
    public router: Router,
    private apiService: ApiSpaceImagesService,
    private savedImagesService: SavedImagesService
  ) {}

  ngOnInit(): void {
    this.loadFavorites();
    this.loadSolarSystemImages();
  }

  /**
   * Load images for all planets in solar system
   */
  private loadSolarSystemImages(): void {
    this.planets.forEach(planet => {
      planet.loading = true;
      const queries = this.planetQueries[planet.id] || [planet.query];
      const requests = queries.map(query => this.apiService.getSpaceImages(query));

      forkJoin(requests).subscribe({
        next: (resultSets) => {
          const allImages = resultSets.flat();
          planet.images = this.preparePlanetImages(allImages, 4);
          planet.loading = false;
        },
        error: (error) => {
          console.error(`Error loading ${planet.name}:`, error);
          planet.images = [];
          planet.loading = false;
        }
      });
    });
  }

  // Deduplicate and limit
  private preparePlanetImages(images: SpaceImage[], limit: number = 4): SpaceImage[] {
    const deduped = images.filter((img, index, self) => 
      index === self.findIndex(t => t.id === img.id)
    );
    const usable = deduped.filter(img => img.imageUrl);
    return usable.slice(0, limit);
  }

  /**
   * Load images for a category
   */
  private async loadCategory(categoryId: string): Promise<void> {
    this.loading = true;
    this.currentPage = 0;
    this.displayedImages = [];

    try {
      const category = this.categories.find(c => c.id === categoryId);
      if (!category) return;

      const response$ = this.apiService.getSpaceImages(category.query);
      response$.subscribe({
        next: (images) => {
          this.allImages = images || [];
          this.applyFilters();
          this.loadMoreImages();
          this.loading = false;
        },
        error: (error) => {
          console.error('Erreur lors du chargement:', error);
          this.loading = false;
        }
      });
    } catch (error) {
      console.error('Erreur lors du chargement:', error);
      this.loading = false;
    }
  }

  /**
   * Change category
   */
  public selectCategory(categoryId: string): void {
    this.activeCategory = categoryId;
    this.activePlanet = '';
    this.searchQuery = '';
    this.filters.forEach(f => f.active = false);
    if (categoryId !== 'system') {
      this.loadCategory(categoryId);
    }
  }

  /**
   * Select planet (for solar system)
   */
  public selectPlanet(planet: string): void {
    this.activePlanet = planet;
    this.loadCategory(planet);
  }

  /**
   * Apply filters and search
   */
  private applyFilters(): void {
    let filtered = [...this.allImages];

    // Search filter
    if (this.searchQuery.trim()) {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(img =>
        img.title?.toLowerCase().includes(query) ||
        img.description?.toLowerCase().includes(query)
      );
    }

    // Quality filters
    if (this.filters.find(f => f.key === 'high-quality')?.active) {
      filtered = filtered.filter(img => img.imageUrl && img.imageUrl.length > 50);
    }

    // High resolution filter
    if (this.filters.find(f => f.key === 'high-res')?.active) {
      filtered = filtered.filter(img => img.imageUrl);
    }

    // Sort
    switch (this.sortBy) {
      case 'recent':
        filtered.sort((a, b) => {
          const dateA = new Date(a.date || 0).getTime();
          const dateB = new Date(b.date || 0).getTime();
          return dateB - dateA;
        });
        break;
      case 'popular':
        filtered = filtered.slice().reverse();
        break;
      case 'alphabetical':
        filtered.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
        break;
    }

    this.filteredImages = filtered;
    this.currentPage = 0;
    this.displayedImages = [];
    this.loadMoreImages();
  }

  /**
   * Search handler
   */
  public onSearch(query: string): void {
    this.searchQuery = query;
    this.applyFilters();
  }

  /**
   * Toggle filter
   */
  public toggleFilter(filterKey: string): void {
    const filter = this.filters.find(f => f.key === filterKey);
    if (filter) {
      filter.active = !filter.active;
      this.applyFilters();
    }
  }

  /**
   * Change sort
   */
  public changeSortBy(sortBy: string): void {
    this.sortBy = sortBy;
    this.applyFilters();
  }

  /**
   * Load more images (infinite scroll)
   */
  public loadMoreImages(): void {
    if (this.isLoadingMore || !this.filteredImages.length) return;

    this.isLoadingMore = true;
    const start = this.currentPage * this.itemsPerPage;
    const end = start + this.itemsPerPage;

    setTimeout(() => {
      this.displayedImages.push(...this.filteredImages.slice(start, end));
      this.currentPage++;
      this.isLoadingMore = false;
    }, 300);
  }

  /**
   * Infinite scroll detection
   */
  @HostListener('window:scroll')
  onScroll(): void {
    const scrollPosition = window.innerHeight + window.scrollY;
    const documentHeight = document.documentElement.scrollHeight;

    if (scrollPosition >= documentHeight - 500 && !this.isLoadingMore) {
      this.loadMoreImages();
    }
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
   * Get color classes for planet border and button
   */
  public getPlanetColorClasses(color: string): { border: string; bg: string; hover: string } {
    const colorMap: Record<string, { border: string; bg: string; hover: string }> = {
      orange: { border: 'border-orange-500/20', bg: 'bg-orange-500/20', hover: 'hover:bg-orange-500/40' },
      yellow: { border: 'border-yellow-500/20', bg: 'bg-yellow-500/20', hover: 'hover:bg-yellow-500/40' },
      blue: { border: 'border-blue-500/20', bg: 'bg-blue-500/20', hover: 'hover:bg-blue-500/40' },
      red: { border: 'border-red-500/20', bg: 'bg-red-500/20', hover: 'hover:bg-red-500/40' },
      amber: { border: 'border-amber-500/20', bg: 'bg-amber-500/20', hover: 'hover:bg-amber-500/40' },
      cyan: { border: 'border-cyan-500/20', bg: 'bg-cyan-500/20', hover: 'hover:bg-cyan-500/40' },
    };
    return colorMap[color] || colorMap['blue'];
  }

  /**
   * Check if image is favorite
   */
  public isFavorite(imageId: string | undefined): boolean {
    return this.favorites.has(imageId || '');
  }

  /**
   * Track by function for *ngFor images
   */
  public trackById(index: number, image: SpaceImage): string {
    return image.id || index.toString();
  }

  /**
   * Track by function for *ngFor planets
   */
  public trackByPlanet(index: number, planet: Planet): string {
    return planet.id;
  }

  /**
   * Navigate to planet detail page
   */
  public viewPlanetGallery(planetId: string): void {
    this.router.navigate(['/user-dashboard/planet', planetId]);
  }

  /**
   * Navigate to category detail page
   */
  public viewCategoryGallery(categoryId: string): void {
    this.router.navigate(['/user-dashboard/category', categoryId]);
  }

  /**
   * Navigate to image detail
   */
  public viewImage(image: SpaceImage): void {
    if (image.id) {
      this.router.navigate(['/user-dashboard/space-image', image.id]);
    }
  }
}
