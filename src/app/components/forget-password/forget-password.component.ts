import { Component, OnInit } from '@angular/core';
import { FireBaseService } from '../../services/fire-base.service';
import { HeaderService } from '../../services/header.service';
import { Router } from '@angular/router';
import { FixedModule } from '../../Fixed_module';

@Component({
  selector: 'app-forget-password',
  imports: [FixedModule],
  templateUrl: './forget-password.component.html',
  styleUrls: ['./forget-password.component.scss'],
})
export class ForgetPasswordComponent implements OnInit {
  public email: string = '';
  public errorMessage: string = '';
  public successMessage: string = '';
  public isLoading: boolean = false;
  public fixedPathTranslate: string = 'SPACE_VIEW.FORGET_PASSWORD.';

  constructor(
    private readonly fireBaseService: FireBaseService,
    private readonly headerService: HeaderService,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    this.headerService.selectPage(6);
  }

  private checkFormatMail(mail: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(mail);
  }

  public async sendPasswordResetEmail() {
    this.errorMessage = '';
    this.successMessage = '';

    // Validation
    if (!this.email) {
      this.errorMessage = this.fixedPathTranslate + 'ERRORS.ERROR_1';
      return;
    }

    if (!this.checkFormatMail(this.email)) {
      this.errorMessage = this.fixedPathTranslate + 'ERRORS.ERROR_2';
      return;
    }

    this.isLoading = true;

    try {
      await this.fireBaseService.sendPasswordResetEmail(this.email);
      this.successMessage = this.fixedPathTranslate + 'SUCCESS';
      this.email = '';
      
      // Rediriger après 3 secondes
      setTimeout(() => {
        this.router.navigate(['/authentication']);
      }, 3000);
    } catch (error: any) {
      console.log(error);
      this.errorMessage = this.fixedPathTranslate + 'ERRORS.ERROR_3';
      this.isLoading = false;
    }
  }

  public goBack() {
    this.router.navigate(['/authentication']);
  }
}
