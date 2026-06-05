import { Injectable } from '@angular/core';
import { initializeApp } from 'firebase/app';
import { getDownloadURL, getStorage, ref, uploadBytesResumable } from 'firebase/storage';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface UploadResult { progress: number; url?: string; }

@Injectable({ providedIn: 'root' })
export class FirebaseStorageService {
  private app = initializeApp(environment.firebase);
  private storage = getStorage(this.app);

  uploadCropImage(file: File): Observable<UploadResult> {
    return new Observable(observer => {
      const safeName = file.name.replace(/[^a-zA-Z0-9_.-]/g, '_');
      const task = uploadBytesResumable(ref(this.storage, `crop-images/${Date.now()}-${safeName}`), file);
      task.on('state_changed',
        snapshot => observer.next({ progress: Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100) }),
        error => observer.error(error),
        async () => { observer.next({ progress: 100, url: await getDownloadURL(task.snapshot.ref) }); observer.complete(); }
      );
    });
  }
}
