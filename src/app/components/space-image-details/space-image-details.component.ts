import { Component, OnInit } from '@angular/core';
import { ApiSpaceImagesService } from '../../services/api-space-images.service';
import { ActivatedRoute, Router } from '@angular/router';
import { SpaceImage } from '../../models/space-image.model';
import { FixedModule } from '../../Fixed_module';
import { SavedImagesService } from '../../services/saved-images.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-space-image-details',
  standalone: true,
  imports: [FixedModule, CommonModule],
  templateUrl: './space-image-details.component.html',
  styleUrl: './space-image-details.component.scss',
})
export class SpaceImageDetailsComponent implements OnInit {
  public loading: boolean = false;
  public spaceImage: SpaceImage | null = null;
  public id: string = '';
  public isFavorite: boolean = false;
  
  constructor(
    private apiSpaceImagesService: ApiSpaceImagesService,
    private route: ActivatedRoute,
    private router: Router,
    private savedImages: SavedImagesService
  ) {}

  ngOnInit(): void {
    this.id = this.route.snapshot.params['id'];
    this.loadImage();
  }

  private loadImage(): void {
    this.loading = true;
    this.apiSpaceImagesService.getSpaceImageById(this.id).subscribe({
      next: (res: SpaceImage) => {
        this.spaceImage = res;
        this.isFavorite = this.savedImages.getStatusId(res.id);
        this.loading = false;
      },
      error: (error: any) => {
        console.error('Error loading image:', error);
        this.loading = false;
      }
    });
  }

  public toggleFavorite(): void {
    if (!this.spaceImage?.id) return;
    
    if (this.isFavorite) {
      this.savedImages.deleteElementFromListeSaveById(this.spaceImage.id);
      this.isFavorite = false;
    } else {
      this.savedImages.addElementToListeSaveById(this.spaceImage.id, this.spaceImage);
      this.isFavorite = true;
    }
  }

  public goBack(): void {
    this.router.navigate(['/user-dashboard']);
  }

  public downloadImage(): void {
    if (this.spaceImage?.imageUrl) {
      window.open(this.spaceImage.imageUrl, '_blank');
    }
  }
}
