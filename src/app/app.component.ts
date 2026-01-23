import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FixedModule } from './Fixed_module';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ...FixedModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent implements OnInit {
  title = 'space-gallery';

  constructor(private translate: TranslateService) {}

  ngOnInit(): void {
    // Définir la langue par défaut et la langue actuelle
    this.translate.setDefaultLang('en');
    this.translate.use('en');
  }
}
