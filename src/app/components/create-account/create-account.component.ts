import { Component, OnInit } from '@angular/core'; // Ajout de OnInit
import { FixedModule } from '../../Fixed_module';
import { HeaderService } from '../../services/header.service';
import { FireBaseService } from '../../services/fire-base.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-create-account',
  imports: [FixedModule],
  templateUrl: './create-account.component.html',
  styleUrl: './create-account.component.scss',
})
export class CreateAccountComponent implements OnInit {
  public fixedPathTranslate: string = 'SPACE_VIEW.CREATE_ACCOUNT.';
  public mail: string = '';
  public password: string = '';
  public confirmPassword: string = '';
  public errorMessage: string = '';
  public isloading: boolean = false;
  public googleLoading: boolean = false;
  public passwordEye: boolean = false;
  public confirmPasswordEye: boolean = false;
  public firstName: string = '';
  public lastName: string = '';

  constructor(
    private readonly headerService: HeaderService,
    private readonly fireBaseService: FireBaseService,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    this.headerService.selectPage(7);
  }

  private initVal() {
    this.mail = '';
    this.password = '';
    this.confirmPassword = '';
    this.errorMessage = '';
  }

  private checkForamtMail(mail: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(mail);
  }

  public createAccount() {
    // 1. Reset erreur
    this.errorMessage = '';

    if (
      !this.mail ||
      !this.password ||
      !this.confirmPassword ||
      !this.firstName ||
      !this.lastName
    ) {
      this.errorMessage = this.fixedPathTranslate + 'ERRORS.ERROR_1';
      return;
    } 
    // CORRECTION : Ajout du "!" (NOT). Si le format n'est PAS bon, on affiche l'erreur.
    else if (!this.checkForamtMail(this.mail)) {
      this.errorMessage = this.fixedPathTranslate + 'ERRORS.ERROR_3';
      return;
    } 
    else if (this.password.length < 8) {
      this.errorMessage = this.fixedPathTranslate + 'ERRORS.ERROR_2';
      return;
    } 
    else if (this.password !== this.confirmPassword) {
      this.errorMessage = this.fixedPathTranslate + 'ERRORS.ERROR_4';
      return;
    } 
    else {
      // CORRECTION : On lance le loading ICI, seulement si tout est valide
      this.isloading = true;

      this.fireBaseService
        .createUserWithEmailAndPassword(this.mail, this.password)
        .then((res) => {
          console.log(res);
          this.isloading = false; // Arrêter le chargement succès
          // Redirection vers la page utilisateur après création
          this.router.navigate(['/user-dashboard']);
        })
        .catch((err) => {
          console.log(err);
          this.isloading = false; // Arrêter le chargement erreur
          this.errorMessage = 'Erreur création compte'; // Fallback
        });
    }
  }

  // Sign up with Google
  public async signUpWithGoogle() {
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
      this.errorMessage = 'Erreur inscription Google';
    }
  }
}