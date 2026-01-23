import { Injectable } from '@angular/core';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User,
  sendPasswordResetEmail,
  signInWithPopup,
  GoogleAuthProvider
} from 'firebase/auth';
import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  addDoc, 
  deleteDoc,
  query,
  where,
  updateDoc,
  serverTimestamp
} from 'firebase/firestore';
import { auth, db } from '../config/firebase.config';
import { Observable, BehaviorSubject, firstValueFrom } from 'rxjs';
import { filter, take } from 'rxjs/operators';
import { SpaceImage } from '../models/space-image.model';
import { SavedImage } from '../models/saved-image.model';

@Injectable({
  providedIn: 'root',
})
export class FireBaseService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();
  private authReadySubject = new BehaviorSubject<boolean>(false);
  public authReady$ = this.authReadySubject.asObservable();

  constructor() {
    // Observer l'état d'authentification
    onAuthStateChanged(auth, (user) => {
      this.currentUserSubject.next(user);
      this.authReadySubject.next(true);
    });
  }

  // ===============> Authentication <===============

  // Sign in with email and password
  async signInWithEmailAndPassword(email: string, password: string): Promise<any> {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      return userCredential.user;
    } catch (error: any) {
      throw new Error(error.message);
    }
  }

  // Create user with email and password
  async createUserWithEmailAndPassword(email: string, password: string): Promise<any> {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      // Créer un profil utilisateur dans Firestore
      await this.createUserProfile(userCredential.user.uid, email);
      return userCredential.user;
    } catch (error: any) {
      throw new Error(error.message);
    }
  }

  // Sign out
  async signOut(): Promise<void> {
    try {
      await signOut(auth);
    } catch (error: any) {
      throw new Error(error.message);
    }
  }

  // Logout (alias for signOut)
  async logout(): Promise<void> {
    return this.signOut();
  }

  // Get current user
  getCurrentUser(): User | null {
    return auth.currentUser;
  }

  // Wait for the first resolved auth state (user or null)
  async waitForAuthReady(): Promise<User | null> {
    await firstValueFrom(
      this.authReady$.pipe(
        filter((ready) => ready),
        take(1)
      )
    );
    return this.getCurrentUser();
  }

  // Send password reset email
  async sendPasswordResetEmail(email: string): Promise<void> {
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (error: any) {
      throw new Error(error.message);
    }
  }

  // Sign in with Google
  async signInWithGoogle(): Promise<any> {
    try {
      const provider = new GoogleAuthProvider();
      const userCredential = await signInWithPopup(auth, provider);
      // Créer un profil utilisateur dans Firestore s'il n'existe pas
      const userProfile = await this.getUserProfile(userCredential.user.uid);
      if (!userProfile) {
        await this.createUserProfile(
          userCredential.user.uid,
          userCredential.user.email || ''
        );
      }
      return userCredential.user;
    } catch (error: any) {
      throw new Error(error.message);
    }
  }

  // ===============> User Profile <===============

  // Create user profile
  async createUserProfile(userId: string, email: string): Promise<void> {
    try {
      const userRef = doc(db, 'users', userId);
      await setDoc(userRef, {
        email,
        createdAt: serverTimestamp(),
        favorites: []
      });
    } catch (error: any) {
      throw new Error(error.message);
    }
  }

  // Get user profile
  async getUserProfile(userId: string): Promise<any> {
    try {
      const userRef = doc(db, 'users', userId);
      const userSnap = await getDoc(userRef);
      if (userSnap.exists()) {
        return userSnap.data();
      }
      return null;
    } catch (error: any) {
      throw new Error(error.message);
    }
  }

  // ===============> Space Images CRUD <===============

  // Add space image to Firestore
  async addSpaceImage(spaceImage: SpaceImage): Promise<string> {
    try {
      const imagesRef = collection(db, 'spaceImages');
      const { id: _omitId, ...spaceImageWithoutId } = spaceImage as any;
      const docRef = await addDoc(imagesRef, {
        ...spaceImageWithoutId,
        createdAt: serverTimestamp()
      });
      return docRef.id;
    } catch (error: any) {
      throw new Error(error.message);
    }
  }

  // Get all space images
  async getAllSpaceImages(): Promise<SpaceImage[]> {
    try {
      const imagesRef = collection(db, 'spaceImages');
      const querySnapshot = await getDocs(imagesRef);
      const images: SpaceImage[] = [];
      querySnapshot.forEach((doc) => {
        images.push({ ...(doc.data() as any), id: doc.id } as SpaceImage);
      });
      return images;
    } catch (error: any) {
      throw new Error(error.message);
    }
  }

  // Get space image by ID
  async getSpaceImageById(imageId: string): Promise<SpaceImage | null> {
    try {
      const imageRef = doc(db, 'spaceImages', imageId);
      const imageSnap = await getDoc(imageRef);
      if (imageSnap.exists()) {
        return { ...(imageSnap.data() as any), id: imageSnap.id } as SpaceImage;
      }
      return null;
    } catch (error: any) {
      throw new Error(error.message);
    }
  }

  // Search space images
  async searchSpaceImages(searchTerm: string): Promise<SpaceImage[]> {
    try {
      const imagesRef = collection(db, 'spaceImages');
      const querySnapshot = await getDocs(imagesRef);
      const images: SpaceImage[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data() as SpaceImage;
        if (data.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            data.description.toLowerCase().includes(searchTerm.toLowerCase())) {
          images.push({ ...(data as any), id: doc.id });
        }
      });
      return images;
    } catch (error: any) {
      throw new Error(error.message);
    }
  }

  // ===============> Favorites <===============

  private favoriteDoc(userId: string, imageId: string) {
    return doc(db, 'users', userId, 'favorites', imageId);
  }

  // Add to favorites (stores full image data for offline reuse)
  async addToFavorites(userId: string, image: SpaceImage): Promise<void> {
    try {
      if (!image.id) throw new Error('Image without id');
      const favoriteRef = this.favoriteDoc(userId, image.id);
      await setDoc(favoriteRef, {
        id: image.id,
        title: image.title || '',
        description: image.description || '',
        imageUrl: image.imageUrl || '',
        date: image.date || '',
        nasaId: (image as any).nasa_id || image.id,
        addedAt: serverTimestamp(),
      });
    } catch (error: any) {
      throw new Error(error.message);
    }
  }

  // Remove from favorites
  async removeFromFavorites(userId: string, imageId: string): Promise<void> {
    try {
      const favoriteRef = this.favoriteDoc(userId, imageId);
      await deleteDoc(favoriteRef);
    } catch (error: any) {
      throw new Error(error.message);
    }
  }

  // Get user favorites (returns saved image payloads)
  async getUserFavorites(userId: string): Promise<SavedImage[]> {
    try {
      const favoritesRef = collection(db, 'users', userId, 'favorites');
      const querySnapshot = await getDocs(favoritesRef);
      const favorites: SavedImage[] = [];

      querySnapshot.forEach((docSnap) => {
        const data = docSnap.data() as any;
        favorites.push({
          id: data.id || docSnap.id,
          imageInfo: {
            id: data.id || docSnap.id,
            title: data.title || '',
            description: data.description || '',
            imageUrl: data.imageUrl || '',
            date: data.date || '',
          } as SpaceImage,
        });
      });

      return favorites;
    } catch (error: any) {
      throw new Error(error.message);
    }
  }

  // Check if image is favorite
  async isFavorite(userId: string, imageId: string): Promise<boolean> {
    try {
      const favoriteRef = this.favoriteDoc(userId, imageId);
      const favoriteSnap = await getDoc(favoriteRef);
      return favoriteSnap.exists();
    } catch (error: any) {
      throw new Error(error.message);
    }
  }

  // ===============> Tombola <===============

  // Add email to tombola
  async addEmailToTombola(email: string): Promise<void> {
    try {
      const tombolaRef = collection(db, 'tombola');
      await addDoc(tombolaRef, {
        email,
        submittedAt: serverTimestamp()
      });
    } catch (error: any) {
      throw new Error(error.message);
    }
  }
}
