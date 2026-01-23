import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';

// On définit une interface pour typer nos images proprement
export interface SpaceImage {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  date: string;
}

@Injectable({
  providedIn: 'root'
})
export class NasaService {
  // L'URL de l'API Recherche (Pas besoin de clé API pour ce endpoint !)
  private readonly baseUrl = 'https://images-api.nasa.gov/search';

  constructor(private http: HttpClient) { }

  /**
   * Cherche des images sur l'API NASA
   * @param query Le mot clé (ex: "moon", "galaxy")
   */
  searchImages(query: string): Observable<SpaceImage[]> {
    // On demande uniquement des images (pas de vidéos audio)
    const url = `${this.baseUrl}?q=${query}&media_type=image`;

    return this.http.get<any>(url).pipe(
      map(response => {
        // L'API renvoie "collection.items". On va les transformer.
        const items = response.collection.items || [];
        
        // On prend les 20 premiers résultats pour commencer
        return items.slice(0, 24).map((item: any) => {
          // Sécurisation des données
          const data = item.data ? item.data[0] : {};
          const links = item.links ? item.links[0] : {};

          return {
            id: data.nasa_id,
            title: data.title || 'Sans titre',
            description: data.description || 'Pas de description disponible.',
            date: data.date_created,
            // On récupère l'image "thumb" (miniature)
            imageUrl: links.href || 'assets/imgs/placeholder.jpg' 
          } as SpaceImage;
        });
      })
    );
  }
}