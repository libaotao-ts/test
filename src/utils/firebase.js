// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics, logEvent } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBDTzlBYGxQzKBhOWSTR8OCmjv6vC5bpjw",
  authDomain: "comtextphototool.firebaseapp.com",
  projectId: "comtextphototool",
  storageBucket: "comtextphototool.firebasestorage.app",
  messagingSenderId: "411966686716",
  appId: "1:411966686716:web:3e1904b155998bc3cf9e79",
  measurementId: "G-6J53EW4FZT"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

export const fireLogEvent = (eventName, eventParams) => {
  logEvent(analytics, eventName, eventParams);
};