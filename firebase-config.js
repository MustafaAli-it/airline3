// إعدادات Firebase - مشروع mamlakat-alhaiba
firebase.initializeApp({
  apiKey: "AIzaSyD4d7-7gUW-2G1sUpmOIvsbXeVDzA0P2K8",
  authDomain: "mamlakat-alhaiba.firebaseapp.com",
  projectId: "mamlakat-alhaiba",
  storageBucket: "mamlakat-alhaiba.firebasestorage.app",
  messagingSenderId: "650441035929",
  appId: "1:650441035929:web:ba5da4419ce9636c3c6808"
});
window.db=firebase.firestore();
if(firebase.auth)window.auth=firebase.auth();
