import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable, of, catchError, forkJoin } from 'rxjs';
import { SpaceImage } from '../models/space-image.model';

interface NasaSearchFields {
  title?: string;
  description?: string;
  keywords?: string[];
}

@Injectable({
  providedIn: 'root',
})
export class ApiSpaceImagesService {
  private readonly baseUrl = 'https://images-api.nasa.gov/search';
  private readonly blackListTerms = [
    'graph', 'chart', 'plot', 'diagram', 'map', 'spectrum', 'curve', 'profile',
    'data', 'table', 'spreadsheet', 'document', 'text', 'interface',
    'thumbnail', 'logo', 'icon', 'badge', 'stamp', 'label'
  ];
  private readonly whiteListTerms = [
    'photograph', 'image', 'photo', 'picture', 'satellite', 'view', 'orbit',
    'nasa', 'hubble', 'james webb', 'mission', 'astronaut', 'shuttle'
  ];
  private cache = new Map<string, SpaceImage[]>();

  constructor(private http: HttpClient) {}

  // Get space images (from Firebase or NASA API)
  public getSpaceImages(query: string = 'galaxy'): Observable<SpaceImage[]> {
    const normalizedQuery = this.normalizeQuery(query);
    const key = `q:${normalizedQuery}:pages:4`;
    if (this.cache.has(key)) {
      return of(this.cache.get(key)!);
    }
    return this.getSpaceImagesFromNASA(normalizedQuery, 4, 100);
  }

  // Advanced fetch with custom pages/max results (exposed for special use cases)
  public getSpaceImagesAdvanced(query: string, pages: number = 6, maxResults: number = 100): Observable<SpaceImage[]> {
    return this.getSpaceImagesFromNASA(query, pages, maxResults);
  }

  // Planet-focused search: force keywords into title/description fields
  public searchPlanetImages(options: {
    query: string;
    titleHint?: string;
    descriptionHint?: string;
    keywords?: string[];
    pages?: number;
    maxResults?: number;
  }): Observable<SpaceImage[]> {
    const pages = options.pages ?? 3;
    const maxResults = options.maxResults ?? 60;
    const normalizedKeywords = options.keywords && options.keywords.length
      ? Array.from(new Set(options.keywords))
      : undefined;

    const normalizedQuery = this.normalizeQuery(options.query);

    return this.getSpaceImagesFromNASA(
      normalizedQuery,
      pages,
      maxResults,
      {
        title: options.titleHint,
        description: options.descriptionHint,
        keywords: normalizedKeywords
      }
    );
  }

  // Normalize titles to help deduplicate similar items (e.g., "Image 1", "Image 2")
  private normalizeTitle(title: string): string {
    return (title || '')
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .replace(/[-_]*(\(|\[)?\s*(image|photo|view|frame|panel|figure|fig)\s*\d+.*$/i, '')
      .replace(/\s*\d+\s*$/i, '')
      .trim();
  }

  // Translate common French terms to English for NASA queries
  private normalizeQuery(query: string): string {
    const base = (query || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

    const map: Record<string, string> = {
      'mercure': 'mercury',
      'venus': 'venus',
      'terre': 'earth',
      'mars': 'mars',
      'jupiter': 'jupiter',
      'saturne': 'saturn',
      'uranus': 'uranus',
      'neptune': 'neptune',
      'soleil': 'sun',
      'lune': 'moon',
      'galaxie': 'galaxy',
      'galaxies': 'galaxy',
      'nebuleuse': 'nebula',
      'nebuleuses': 'nebula',
      'etoile': 'star',
      'etoiles': 'stars',
      'espace': 'space',
      'mission': 'mission',
      'missions': 'missions',
      'astronaute': 'astronaut',
      'astronautes': 'astronauts',
      'navette': 'shuttle',
      'navettes': 'shuttle',
      'planete': 'planet',
      'planetes': 'planets',
      'voie lactee': 'milky way',
      'cosmos': 'cosmos',
      'univers': 'universe',
      'hubble': 'hubble',
      'webb': 'webb',
      'james webb': 'james webb',
      'cassini': 'cassini',
      'voyager': 'voyager',
      'apollo': 'apollo',
      'curiosity': 'curiosity rover',
      'perseverance': 'perseverance rover',
      'juno': 'juno spacecraft'
    };

    let translated = base;
    Object.entries(map).forEach(([fr, en]) => {
      const regex = new RegExp(`\\b${fr}\\b`, 'g');
      translated = translated.replace(regex, en);
    });

    const trimmed = translated.trim();
    return trimmed.length ? trimmed : 'space';
  }

  // Extract SpaceImage from NASA search item
  private mapItemToImage(item: any): SpaceImage | null {
    const data = item?.data?.[0];
    const link = item?.links?.find((l: any) => l?.href) || item?.links?.[0];
    if (!data || !link || !link.href) return null;
    return {
      id: data.nasa_id || `img-${Date.now()}`,
      title: data.title || 'Untitled',
      description: data.description || '',
      date: data.date_created,
      imageUrl: link.href
    };
  }

  // Build NASA search URL with optional field scoping (title/description/keywords)
  private buildSearchUrl(query: string, page: number, fields?: NasaSearchFields): string {
    const params = new URLSearchParams();
    params.set('q', this.normalizeQuery(query));
    params.set('media_type', 'image');
    params.set('page', page.toString());
    if (fields?.title) params.set('title', fields.title);
    if (fields?.description) params.set('description', fields.description);
    if (fields?.keywords && fields.keywords.length) {
      params.set('keywords', fields.keywords.join(','));
    }
    return `${this.baseUrl}?${params.toString()}`;
  }

  // Fetch and merge multiple pages, apply filtering and deduplication
  private getSpaceImagesFromNASA(
    query: string,
    pages: number = 4,
    maxResults: number = 60,
    fields?: NasaSearchFields
  ): Observable<SpaceImage[]> {
    const requests = Array.from({ length: pages }, (_, i) =>
      this.http.get<any>(this.buildSearchUrl(query, i + 1, fields))
    );

    return forkJoin(requests).pipe(
      map(responses => {
        const allItems = responses.flatMap(r => r?.collection?.items || []);
        const mapped = allItems
          .map(item => this.mapItemToImage(item))
          .filter((img): img is SpaceImage => !!img);

        // Strict filtering
        const filtered = mapped.filter((img: SpaceImage) => {
          const titleLower = img.title.toLowerCase();
          const descLower = (img.description || '').toLowerCase();
          const fullText = (titleLower + ' ' + descLower);

          const hasBadWord = this.blackListTerms.some(badWord => fullText.includes(badWord));
          if (hasBadWord) return false;
          if (!img.imageUrl) return false;
          if (titleLower.length < 2) return false;

          return true;
        });

        // Deduplicate by id and normalized title
        const seenIds = new Set<string>();
        const seenTitles = new Set<string>();
        const unique: SpaceImage[] = [];
        for (const img of filtered) {
          const norm = this.normalizeTitle(img.title);
          if (seenIds.has(img.id)) continue;
          if (seenTitles.has(norm)) continue;
          seenIds.add(img.id);
          seenTitles.add(norm);
          unique.push(img);
        }

        // Cache and limit
        const fieldKey = fields
          ? `:title:${fields.title || ''}:desc:${fields.description || ''}:kw:${fields.keywords?.join('-') || ''}`
          : '';
        const key = `q:${query}${fieldKey}:pages:${pages}`;
        this.cache.set(key, unique);
        return unique.slice(0, maxResults);
      }),
      catchError(err => {
        console.error(`[NASA API] Error for query "${query}":`, err);
        throw err;
      })
    );
  }

  // Get space images by page
  public getSpaceImagesByPage(query: string = 'space', page: number = 1): Observable<SpaceImage[]> {
    const normalizedQuery = this.normalizeQuery(query);
    const key = `q:${normalizedQuery}:page:${page}`;
    if (this.cache.has(key)) {
      return of(this.cache.get(key)!);
    }
    return this.getSpaceImagesByPageFromNASA(normalizedQuery, page);
  }

  private getSpaceImagesByPageFromNASA(query: string, page: number): Observable<SpaceImage[]> {
    const url = `${this.baseUrl}?q=${query}&media_type=image&page=${page}`;
    
    return this.http.get<any>(url).pipe(
      map(response => {
        const items = response.collection.items || [];
        const mapped = items.map((item: any) => {
          const data = item.data ? item.data[0] : {};
          const links = item.links ? item.links[0] : {};
          
          return {
            id: data.nasa_id,
            title: data.title || 'Untitled',
            description: data.description || '',
            date: data.date_created,
            imageUrl: links.href || ''
          } as SpaceImage;
        }).filter((img: SpaceImage) => img.imageUrl.length > 0);
        const key = `q:${query}:page:${page}`;
        this.cache.set(key, mapped);
        return mapped;
      })
    );
  }

  // Search space images
  public getSpaceImagesBySearch(search: string): Observable<SpaceImage[]> {
    const normalized = this.normalizeQuery(search || 'space');
    const key = `search:${normalized}`;
    if (this.cache.has(key)) {
      return of(this.cache.get(key)!);
    }
    return this.getSpaceImages(normalized).pipe(
      map((res) => {
        this.cache.set(key, res);
        return res;
      })
    );
  }

  // Get space image by ID
  public getSpaceImageById(id: string): Observable<SpaceImage> {
    return this.getSpaceImageByIdFromNASA(id);
  }

  private getSpaceImageByIdFromNASA(id: string): Observable<SpaceImage> {
    // Use search endpoint with nasa_id to get full metadata
    const searchUrl = `${this.baseUrl}?nasa_id=${id}`;
    return this.http.get<any>(searchUrl).pipe(
      map(response => {
        const items = response?.collection?.items || [];
        if (items.length > 0) {
          const item = items[0];
          const data = item.data?.[0] || {};
          const link = item.links?.find((l: any) => l?.href) || item.links?.[0];
          
          if (!link?.href) {
            throw new Error('Image URL not found');
          }
          
          return {
            id: data.nasa_id || id,
            title: data.title || 'Untitled Space Image',
            description: data.description || 'No description available.',
            date: data.date_created || new Date().toISOString(),
            imageUrl: link.href
          } as SpaceImage;
        }
        throw new Error('Image not found');
      }),
      catchError(err => {
        console.error(`Error fetching image ${id}:`, err);
        throw err;
      })
    );
  }
}
