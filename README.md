# Space View

**Angular 19 · Firebase Authentication · Firestore**

Explore NASA imagery by category, open a detailed view and save a personal collection. The gallery connects each saved image to the signed-in user so favourites can be retrieved on a later visit.

[Application routes](src/app/app.routes.ts) · [Firebase service](src/app/services/fire-base.service.ts) · [Saved images](src/app/services/saved-images.service.ts)

## Gallery navigation

```mermaid
flowchart TD
    A["Sign in"] --> B["Email and password"]
    A --> C["Google popup"]
    B --> D["Firebase Authentication"]
    C --> D
    D --> E["Gallery dashboard"]
    E --> F["Image details"]
    F --> G["Favourites in Firestore"]
```

## From sign-in to a saved image

1. The [sign-in component](src/app/components/authentication/authentication.component.ts) accepts email and password or opens a Google sign-in popup. Firebase Authentication manages the session and its tokens.
2. The service listens for `onAuthStateChanged`. The [route guard](src/app/guards/auth.guard.ts) waits for that state before opening `/user-dashboard` or redirecting to `/main-page/auth`.
3. The gallery uses the Firebase user ID to read and update favourites. Firestore rules determine which records each client may access.
4. Password reset and sign-out use Firebase’s `sendPasswordResetEmail` and `signOut` methods.

## Run locally

Create the git-ignored module `src/app/config/firebase.config.ts` with your Firebase web app configuration. Export the initialized Auth and Firestore instances as `auth` and `db`. Enable the email/password and Google providers in the Firebase project.

```bash
npm ci
npx ng serve
```

Open [localhost:4200](http://localhost:4200/). To check session restoration, sign in, save an image and reload the dashboard. Sign out and revisit the dashboard to check the redirect.

## Build and test

Run `npx ng build` for a production build or `npx ng test` to run the Angular unit tests.
