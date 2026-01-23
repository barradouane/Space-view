import { Component, OnInit } from '@angular/core'; // N'oublie pas OnInit
import { HeaderService } from '../../services/header.service';
import { FixedModule } from '../../Fixed_module';

@Component({
  selector: 'app-connect-us',
  imports: [FixedModule],
  templateUrl: './connect-us.component.html',
  styleUrl: './connect-us.component.scss',
})
export class ConnectUsComponent implements OnInit {
  public errorMessage: string = '';
  public isloading: boolean = false;
  
  // Je garde ton chemin de traduction exact
  public fixedPathTranslate: string = 'SPACE_VIEW.CONNECT_US.'; 
  
  public info: any = {
    first_name: '',
    last_name: '',
    email: '',
    object: '',
    number: '',
    message: '',
  };

  constructor(public headerService: HeaderService) {}
  
  // Je garde cette variable même si elle n'est pas utilisée dans le HTML actuel
  paysIndex: string[] = ['+212', '+33', '+1', '+44', '+49', '+216', '+213'];

  ngOnInit(): void {
    this.headerService.selectPage(4);
  }

  public validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  public validateNumber(number: string): boolean {
    const numberRegex = /^[0-9]+$/;
    return numberRegex.test(number);
  }

  public validateMessage(message: string): boolean {
    return message.length > 10;
  }

  public send() {
    // Reset erreur
    this.errorMessage = '';

    if (
      this.info.first_name === '' ||
      this.info.last_name === '' ||
      this.info.email === '' ||
      this.info.object === '' ||
      this.info.number === '' ||
      this.info.message === ''
    ) {
      this.errorMessage = this.fixedPathTranslate + 'ERRORS.ERROR_1';
    } else if (!this.validateEmail(this.info.email)) {
      this.errorMessage = this.fixedPathTranslate + 'ERRORS.ERROR_2';
    } else if (!this.validateNumber(this.info.number)) {
      this.errorMessage = this.fixedPathTranslate + 'ERRORS.ERROR_3';
    } else if (!this.validateMessage(this.info.message)) {
      this.errorMessage = this.fixedPathTranslate + 'ERRORS.ERROR_4';
    } else {
      // --- CORRECTION : AJOUT DE LA SIMULATION D'ENVOI ---
      // Sinon le bouton ne fait rien visuellement
      this.isloading = true;

      // Simulation d'envoi vers l'espace (2 secondes)
      setTimeout(() => {
        this.isloading = false;
        console.log('Message envoyé :', this.info);
        
        // Optionnel : Vider le formulaire après succès
        // this.info = { first_name: '', last_name: '', email: '', object: '', number: '', message: '' };
        
      }, 2000);
    }
  }
}