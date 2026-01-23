import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CreateAccountComponent } from './create-account.component';
import { HeaderService } from '../../services/header.service';
import { FireBaseService } from '../../services/fire-base.service';

describe('CreateAccountComponent', () => {
  let component: CreateAccountComponent;
  let fixture: ComponentFixture<CreateAccountComponent>;

  // Mocks
  let headerServiceMock: any;
  let fireBaseServiceMock: any;

  beforeEach(async () => {
    // Définition des mocks
    headerServiceMock = {
      selectPage: jasmine.createSpy('selectPage')
    };

    fireBaseServiceMock = {
      createUserWithEmailAndPassword: jasmine.createSpy('createUserWithEmailAndPassword').and.returnValue(Promise.resolve(true))
    };

    await TestBed.configureTestingModule({
      imports: [CreateAccountComponent],
      // AJOUT : Fournir les mocks
      providers: [
        { provide: HeaderService, useValue: headerServiceMock },
        { provide: FireBaseService, useValue: fireBaseServiceMock }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CreateAccountComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call selectPage with 7 on init', () => {
    expect(headerServiceMock.selectPage).toHaveBeenCalledWith(7);
  });
});