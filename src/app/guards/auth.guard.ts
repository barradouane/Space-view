import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { FireBaseService } from '../services/fire-base.service';

export const authGuard: CanActivateFn = async () => {
  const router = inject(Router);
  const fireBaseService = inject(FireBaseService);

  const existingUser = fireBaseService.getCurrentUser();
  if (existingUser) {
    return true;
  }

  const user = await fireBaseService.waitForAuthReady();
  if (user) {
    return true;
  }

  return router.createUrlTree(['/main-page/auth']);
};
