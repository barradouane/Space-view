import { FireBaseService } from './../../services/fire-base.service';
import { Component, OnInit } from '@angular/core';
import { HeaderService } from '../../services/header.service';
import { FixedModule } from '../../Fixed_module';
import { Router } from '@angular/router';

@Component({
  selector: 'app-authentication',
  imports: [FixedModule],
  templateUrl: './authentication.component.html',
  styleUrls: ['./authentication.component.scss'],
})
export class AuthenticationComponent implements OnInit {
  public mail: string = '';
  public password: string = '';
  public errorMessage: string = '';
  public isloading: boolean = false;
  public googleLoading: boolean = false;
  // J'ai gardé ton prefix, mais attention il s'appelle maintenant SPACE_VIEW
  public fixedPathTranslate: string = 'SPACE_VIEW.AUTHENTICATION.';
  public passwordEye: boolean = false;

  constructor(private readonly headerService: HeaderService,
    private readonly fireBaseService : FireBaseService,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    this.headerService.selectPage(6);
  }

  private initVal() {
    this.errorMessage = '';
    this.password = '';
    this.mail = '';
  }

  // J'ai gardé la faute de frappe "foramt" pour ne pas casser ton code
  private checkForamtMail(mail: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(mail);
  }

  public async authentication() {
    // 1. On nettoie les erreurs précédentes
    this.errorMessage = '';

    // --- VALIDATION ---
    if (!this.mail || !this.password) {
      this.errorMessage = this.fixedPathTranslate + 'ERRORS.ERROR_1';
      return;
    }
    // CORRECTION : Ajout du "!" car on veut l'erreur si le format est INVAlide
    else if(!this.checkForamtMail(this.mail)){
      this.errorMessage = this.fixedPathTranslate + 'ERRORS.ERROR_3';
      return;
    }
    else if(this.password.length < 8){
      this.errorMessage = this.fixedPathTranslate + 'ERRORS.ERROR_2';
      return;
    }
    
    // --- CONNEXION ---
    // 2. On lance le chargement seulement si tout est validé
    this.isloading = true;

    this.fireBaseService.signInWithEmailAndPassword(this.mail, this.password)
      .then((res) => {
        console.log(res);
        this.isloading = false; // Arrêter le chargement
        
        // CORRECTION : La navigation se fait ICI, seulement si succès
        this.router.navigate(['/user-dashboard']); 
      })
      .catch((err) => {
        console.log(err);
        this.isloading = false; // Arrêter le chargement même si erreur
        this.errorMessage = 'Identifiants incorrects'; // Message temporaire ou via traduction
      });
  }

  // Sign in with Google
  public async signInWithGoogle() {
    this.errorMessage = '';
    this.googleLoading = true;

    try {
      const res = await this.fireBaseService.signInWithGoogle();
      console.log(res);
      this.googleLoading = false;
      this.router.navigate(['/user-dashboard']);
    } catch (err: any) {
      console.log(err);
      this.googleLoading = false;
      this.errorMessage = 'Erreur de connexion Google';
    }
  }
}
