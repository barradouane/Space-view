import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConnectUsComponent } from './connect-us.component';
import { HeaderService } from '../../services/header.service';

describe('ConnectUsComponent', () => {
  let component: ConnectUsComponent;
  let fixture: ComponentFixture<ConnectUsComponent>;

  // Création du Mock pour HeaderService
  let headerServiceMock: any;

  beforeEach(async () => {
    // Définition du comportement du mock
    headerServiceMock = {
      selectPage: jasmine.createSpy('selectPage')
    };

    await TestBed.configureTestingModule({
      imports: [ConnectUsComponent],
      // AJOUT : Fournir le mock
      providers: [
        { provide: HeaderService, useValue: headerServiceMock }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ConnectUsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // Test supplémentaire pour vérifier que ngOnInit appelle bien selectPage
  it('should call selectPage with 4 on init', () => {
    expect(headerServiceMock.selectPage).toHaveBeenCalledWith(4);
  });
});