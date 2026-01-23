import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SpaceImageDetailsComponent } from './space-image-details.component';

describe('SpaceImageDetailsComponent', () => {
  let component: SpaceImageDetailsComponent;
  let fixture: ComponentFixture<SpaceImageDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SpaceImageDetailsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SpaceImageDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
