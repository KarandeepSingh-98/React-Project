// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAfLpNQxos2lje8uNmf-t7Qv1OkeYWK3f0",
  authDomain: "my-app-412af.firebaseapp.com",
  projectId: "my-app-412af",
  storageBucket: "my-app-412af.firebasestorage.app",
  messagingSenderId: "817498309763",
  appId: "1:817498309763:web:3f992d034e7c3f23b607b6"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const auth  = getAuth(app)