import { Routes } from '@angular/router';
import { PresentationPageComponent } from './components/presentation-page/presentation-page.component';
import { CreateAccountComponent } from './components/create-account/create-account.component';
import { FaqPageComponent } from './components/faq-page/faq-page.component';
import { ConnectUsComponent } from './components/connect-us/connect-us.component';
import { AuthenticationComponent } from './components/authentication/authentication.component';
import { ForgetPasswordComponent } from './components/forget-password/forget-password.component';
import { MainPageComponent } from './components/main-page/main-page.component';
import { PageUserComponent } from './components/page-user/page-user.component';
import { SpaceGalleryComponent } from './components/space-gallery/space-gallery.component';
import { SpaceImageDetailsComponent } from './components/space-image-details/space-image-details.component';
import { SavedImagesComponent } from './components/saved-images/saved-images.component';
import { PlanetGalleryComponent } from './components/planet-gallery/planet-gallery.component';
import { CategoryGalleryComponent } from './components/category-gallery/category-gallery.component';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'main-page', pathMatch: 'full' },
  {
    path: 'main-page',
    component: MainPageComponent,
    children: [
      { path: '', component: PresentationPageComponent },
      { path: 'home', component: PresentationPageComponent },
      { path: 'auth', component: AuthenticationComponent },
      { path: 'authentication', component: AuthenticationComponent },
      { path: 'forget-password', component: ForgetPasswordComponent },
      { path: 'create-account', component: CreateAccountComponent },
      { path: 'faq', component: FaqPageComponent },
      { path: 'help', component: ConnectUsComponent },
    ],
  },
  {
    path: 'authentication',
    component: AuthenticationComponent,
  },
  {
    path: 'forget-password',
    component: ForgetPasswordComponent,
  },
  {
    path: 'user-dashboard',
    canActivate: [authGuard],
    component: PageUserComponent,
    children: [
      { path: '', component: SpaceGalleryComponent },
      { path: 'home', component: SpaceGalleryComponent },
      { path: 'space-image/:id', component: SpaceImageDetailsComponent },
      { path: 'planet/:id', component: PlanetGalleryComponent },
      { path: 'category/:id', component: CategoryGalleryComponent },
      { path: 'saved-images', component: SavedImagesComponent },
    ],
  },

  {path : "*", redirectTo: "main-page", pathMatch: "full"},
];
