import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PlanetGalleryComponent } from './planet-gallery.component';

describe('PlanetGalleryComponent', () => {
  let component: PlanetGalleryComponent;
  let fixture: ComponentFixture<PlanetGalleryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PlanetGalleryComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PlanetGalleryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
