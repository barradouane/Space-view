import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AuthenticationComponent } from './authentication.component';
import { HeaderService } from '../../services/header.service';
import { FireBaseService } from './../../services/fire-base.service';
import { Router } from '@angular/router';
import { of } from 'rxjs';

describe('AuthenticationComponent', () => {
  let component: AuthenticationComponent;
  let fixture: ComponentFixture<AuthenticationComponent>;

  let headerServiceMock: any;
  let fireBaseServiceMock: any;
  let routerMock: any;

  beforeEach(async () => {
    headerServiceMock = {
      selectPage: jasmine.createSpy('selectPage')
    };

    fireBaseServiceMock = {
      signInWithEmailAndPassword: jasmine.createSpy('signInWithEmailAndPassword').and.returnValue(Promise.resolve(true))
    };

    routerMock = {
      navigate: jasmine.createSpy('navigate')
    };

    await TestBed.configureTestingModule({
      imports: [AuthenticationComponent],
      providers: [
        { provide: HeaderService, useValue: headerServiceMock },
        { provide: FireBaseService, useValue: fireBaseServiceMock },
        { provide: Router, useValue: routerMock }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AuthenticationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call selectPage on init', () => {
    expect(headerServiceMock.selectPage).toHaveBeenCalledWith(6);
  });
});