import { Component } from '@angular/core';
import { Section1Component } from '../section-1/section-1.component';
import { HomeComponent } from '../section-2/section-2.component';

import { FinalCtaComponent } from '../finale-cta/finale-cta.component';

@Component({
  selector: 'app-presentation-page',
  imports: [Section1Component, HomeComponent, FinalCtaComponent],
  templateUrl: './presentation-page.component.html',
  styleUrl: './presentation-page.component.scss'
})
export class PresentationPageComponent {

}
