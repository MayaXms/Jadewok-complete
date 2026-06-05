import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyApKQgZ9JsqZpdkbGZ58wAj8wXxVm-TUHU',
  authDomain: 'jadewok-e3ea3.firebaseapp.com',
  projectId: 'jadewok-e3ea3',
  storageBucket: 'jadewok-e3ea3.firebasestorage.app',
  messagingSenderId: '987459787274',
  appId: '1:987459787274:web:63ae8fb9ccb3299cd81df3',
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);