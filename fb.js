firebase.initializeApp(window.FIREBASE_CONFIG);
const auth = firebase.auth(), fs = firebase.firestore();
const $$ = id => document.getElementById(id);
const authError = e => ({"auth/email-already-in-use":"Email hii imeshasajiliwa.","auth/weak-password":"Password iwe angalau herufi 6.","auth/invalid-email":"Email si sahihi.","auth/network-request-failed":"Hakuna mtandao."}[e.code] || "Imeshindikana. Hakiki email, password na mtandao.");
