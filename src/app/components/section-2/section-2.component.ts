import { Component, OnInit } from '@angular/core';
import { FixedModule } from '../../Fixed_module';
import { HeaderService } from '../../services/header.service';
import { ApiSpaceImagesService } from '../../services/api-space-images.service';
import { SpaceImage } from '../../models/space-image.model';

@Component({
  selector: 'app-section-2',
  imports: [FixedModule],
  templateUrl: './section-2.component.html',
  styleUrl: './section-2.component.scss'
})
export class HomeComponent implements OnInit {
  
  public fixedPathTranslate: string = 'SPACE_VIEW.SECTION_2.';
  
  // --- VARIABLES POUR LA SECTION "GÉNÉRATEUR" ---
  public randomImage: SpaceImage | null = null;
  public isLoadingImage: boolean = false;
  
  // Liste de mots-clés pour le hasard
  private spaceTerms: string[] = ['nebula', 'galaxy', 'supernova', 'mars', 'moon', 'saturn', 'black hole', 'earth', 'sun'];

  constructor(
    private headerService: HeaderService,
    private apiSpaceImagesService: ApiSpaceImagesService
  ) {}

  ngOnInit(): void {
    // Ta logique existante pour le header
    this.headerService.selectPage(0);

    // 3. LANCER UNE IMAGE AU CHARGEMENT DE LA PAGE (Optionnel)
    this.loadNewRandomImage(); 
  }

  // --- FONCTION APPELÉE PAR LE BOUTON "GÉNÉRER" ---
  public loadNewRandomImage() {
    this.isLoadingImage = true;
    
    // Choisir un mot au hasard
    const randomTerm = this.spaceTerms[Math.floor(Math.random() * this.spaceTerms.length)];

    // Appel au service
    this.apiSpaceImagesService.getSpaceImagesBySearch(randomTerm).subscribe({
      next: (images: SpaceImage[]) => {
        if (images.length > 0) {
          // Prendre une image au hasard dans les résultats
          const randomIndex = Math.floor(Math.random() * images.length);
          this.randomImage = images[randomIndex];
        }
        this.isLoadingImage = false;
      },
      error: (err: any) => {
        console.error('Erreur API NASA', err);
        this.isLoadingImage = false;
      }
    });
  }
}