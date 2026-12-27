const url = String.fromCharCode(104,116,116,112,115,58,47,47,119,119,119,46,103,115,116,97,116,105,99,46,99,111,109,47,102,105,114,101,98,97,115,101,106,115,47,49,48,46,49,50,46,50,47);
const { initializeApp } = await import(url + "firebase-app.js");
const { 
  getAuth, 
  RecaptchaVerifier, 
  signInWithPhoneNumber, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  sendEmailVerification, 
  updatePassword, 
  deleteUser, 
  signOut 
} = await import(url + "firebase-auth.js");

// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAg_yFxQJquU4K6KXqGUBL8CKZNlPe5U1Q",
  authDomain: "qubixone-d65ae.firebaseapp.com",
  projectId: "qubixone-d65ae",
  storageBucket: "qubixone-d65ae.firebasestorage.app",
  messagingSenderId: "131787645933",
  appId: "1:131787645933:web:059dcc8b67b34855b3fde4",
  measurementId: "G-5XT89096WE"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
let phoneConfirmation = null;
let phoneVerified = false;

function showAlert(msg, type = 'error') {
  const box = document.getElementById('alertBox');
  box.textContent = msg;
  box.className = 'alert ' + type;
}

window.switchTab = (tab) => {
  document.getElementById('alertBox').className = 'alert';
  document.getElementById('tabLogin').classList.toggle('active', tab === 'login');
  document.getElementById('tabSignup').classList.toggle('active', tab === 'signup');
  document.getElementById('loginScreen').classList.toggle('active', tab === 'login');
  document.getElementById('signupScreen').classList.toggle('active', tab === 'signup');
  document.getElementById('settingsScreen').classList.remove('active');
  document.getElementById('authTabs').style.display = 'flex';
};

function openSettings(user) {
  document.getElementById('authTabs').style.display = 'none';
  document.getElementById('loginScreen').classList.remove('active');
  document.getElementById('signupScreen').classList.remove('active');
  document.getElementById('settingsScreen').classList.add('active');
  document.getElementById('userDetails').innerHTML = 
    '<strong>ಸಕ್ರಿಯ ಖಾತೆ (Active Account)</strong><br>' +
    'ಇಮೇಲ್: ' + (user.email || 'ನೀಡಿಲ್ಲ') + '<br>' +
    'ಮೊಬೈಲ್: ' + (user.phoneNumber || 'ನೀಡಿಲ್ಲ');
}

window.sendPhoneOTP = async () => {
  const phone = document.getElementById('regPhone').value.trim();
  if (!phone.startsWith('+') || phone.length < 12) {
    return showAlert('ದೇಶದ ಕೋಡ್ ಸಹಿತ ಸರಿಯಾದ ಮೊಬೈಲ್ ನಂಬರ್ ಹಾಕಿ (ಉದಾ: +919876543210)');
  }
  try {
    window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', { size: 'invisible' });
    phoneConfirmation = await signInWithPhoneNumber(auth, phone, window.recaptchaVerifier);
    document.getElementById('phoneOtpBox').style.display = 'block';
    showAlert('ಮೊಬೈಲ್‌ಗೆ ನೈಜ OTP ಕಳುಹಿಸಲಾಗಿದೆ!', 'success');
  } catch (e) {
    showAlert('OTP ದೋಷ: ' + e.message);
  }
};
window.verifyPhoneOTP = async () => {
  const code = document.getElementById('phoneOtpCode').value.trim();
  try {
    await phoneConfirmation.confirm(code);
    phoneVerified = true;
    showAlert('ಮೊಬೈಲ್ OTP ದೃಢೀಕರಿಸಲಾಗಿದೆ!', 'success');
  } catch (e) {
    showAlert('ತಪ್ಪಾದ OTP! ಮತ್ತೆ ಪರಿಶೀಲಿಸಿ.');
  }
};

window.sendEmailLink = () => {
  const email = document.getElementById('regEmail').value.trim();
  if (!email.includes('@')) return showAlert('ಸರಿಯಾದ ಇಮೇಲ್ ID ಹಾಕಿ');
  showAlert('ಇಮೇಲ್ ಸಿದ್ಧವಾಗಿದೆ. ಪಾಸ್‌ವರ್ಡ್ ಹಾಕಿ Sign Up ಒತ್ತಿ.', 'success');
};

window.handleSignup = async () => {
  const email = document.getElementById('regEmail').value.trim();
  const pass = document.getElementById('regPass').value;

  if (pass.length < 6) return showAlert('ಪಾಸ್‌ವರ್ಡ್ ಕನಿಷ್ಠ 6 ಅಂಕಿಗಳಿರಲೇಬೇಕು!');
  if (!email && !phoneVerified) return showAlert('ಮೊಬೈಲ್ OTP ದೃಢೀಕರಿಸಿ ಅಥವಾ ಇಮೇಲ್ ID ಹಾಕಿ.');

  try {
    if (email) {
      const res = await createUserWithEmailAndPassword(auth, email, pass);
      await sendEmailVerification(res.user);
      showAlert('ಹೊಸ ಖಾತೆ ರಚನೆಯಾಗಿದೆ & ಇಮೇಲ್‌ಗೆ ಲಿಂಕ್ ಕಳುಹಿಸಲಾಗಿದೆ!', 'success');
      openSettings(res.user);
    } else if (auth.currentUser) {
      await updatePassword(auth.currentUser, pass);
      showAlert('ಮೊಬೈಲ್ ಖಾತೆ ಸಿದ್ಧವಾಗಿದೆ!', 'success');
      openSettings(auth.currentUser);
    }
  } catch (e) {
    showAlert('Sign Up ದೋಷ: ' + e.message);
  }
};

window.handleLogin = async () => {
  const id = document.getElementById('loginId').value.trim();
  const pass = document.getElementById('loginPass').value;

  if (pass.length < 6) return showAlert('ಪಾಸ್‌ವರ್ಡ್ ಕನಿಷ್ಠ 6 ಅಂಕಿಗಳಿರಬೇಕು.');

  try {
    const res = await signInWithEmailAndPassword(auth, id, pass);
    showAlert('ಲಾಗಿನ್ ಯಶಸ್ವಿಯಾಗಿದೆ!', 'success');
    openSettings(res.user);
  } catch (e) {
    if (e.code === 'auth/user-not-found' || e.code === 'auth/invalid-credential') {
      showAlert('ಈ ಖಾತೆ ಅಸ್ತಿತ್ವದಲ್ಲಿಲ್ಲ ಅಥವಾ ಡಿಲೀಟ್ ಆಗಿದೆ! ಹೊಸದಾಗಿ Sign Up ಆಗಿ.');
    } else {
      showAlert('ಲಾಗಿನ್ ದೋಷ: ' + e.message);
    }
  }
};

window.updateUserPassword = async () => {
  const newPass = document.getElementById('newPass').value;
  if (newPass.length < 6) return showAlert('ಹೊಸ ಪಾಸ್‌ವರ್ಡ್ ಕನಿಷ್ಠ 6 ಅಂಕಿಗಳಿರಬೇಕು!');
  try {
    await updatePassword(auth.currentUser, newPass);
    showAlert('ಹೊಸ 6-ಅಂಕಿ ಪಾಸ್‌ವರ್ಡ್ ಅಪ್‌ಡೇಟ್ ಆಗಿದೆ!', 'success');
  } catch (e) {
    showAlert('ಸುರಕ್ಷತೆಗಾಗಿ ಮತ್ತೊಮ್ಮೆ Login ಆಗಿ ನಂತರ ಪಾಸ್‌ವರ್ಡ್ ಬದಲಾಯಿಸಿ.');
  }
};

window.handleLogout = async () => {
  await signOut(auth);
  switchTab('login');
  showAlert('ಲಾಗಿನ್‌ನಿಂದ ಹೊರಬಂದಿದ್ದೀರಿ.', 'success');
};

window.handleDeleteAccount = async () => {
  if (!confirm('ನಿಮ್ಮ ಖಾತೆಯನ್ನು ಖಚಿತವಾಗಿ ಡಿಲೀಟ್ ಮಾಡಬೇಕೇ?')) return;
  try {
    await deleteUser(auth.currentUser);
    phoneVerified = false;
    switchTab('signup');
    showAlert('ಖಾತೆ ಸಂಪೂರ್ಣ ಡಿಲೀಟ್ ಆಗಿದೆ. ಈಗ ಅದೇ ID ಯಲ್ಲಿ ಮತ್ತೆ ಹೊಸದಾಗಿ Sign Up ಆಗಬಹುದು!', 'success');
  } catch (e) {
    showAlert('ಸುರಕ್ಷತೆಗಾಗಿ ಒಮ್ಮೆ Logout ಆಗಿ ಮತ್ತೆ Login ಆದ ತಕ್ಷಣ Delete ಒತ್ತಿ.');
  }
};
// Settings ಒಳಗೆ ಹೊಸ ಮೊಬೈಲ್‌ಗೆ OTP ಕಳುಹಿಸಿ ಲಿಂಕ್ ಮಾಡುವುದು
let setPhoneConfirmation = null;

window.linkNewPhone = async () => {
  const phone = document.getElementById('setPhone').value.trim();
  if (!phone.startsWith('+') || phone.length < 12) {
    return showAlert('ದೇಶದ ಕೋಡ್ ಸಹಿತ ಸರಿಯಾದ ಮೊಬೈಲ್ ನಂಬರ್ ಹಾಕಿ (ಉದಾ: +919876543210)');
  }
  try {
    const { linkWithPhoneNumber } = await import(url + "firebase-auth.js");
    window.setRecaptcha = new RecaptchaVerifier(auth, 'settings-recaptcha', { size: 'invisible' });
    setPhoneConfirmation = await linkWithPhoneNumber(auth.currentUser, phone, window.setRecaptcha);
    document.getElementById('setPhoneOtpBox').style.display = 'block';
    showAlert('ಹೊಸ ಮೊಬೈಲ್ ನಂಬರ್‌ಗೆ ನೈಜ OTP ಕಳುಹಿಸಲಾಗಿದೆ!', 'success');
  } catch (e) {
    showAlert('ಮೊಬೈಲ್ OTP ದೋಷ: ' + e.message);
  }
};

window.verifyLinkedPhone = async () => {
  const code = document.getElementById('setPhoneOtpCode').value.trim();
  try {
    const res = await setPhoneConfirmation.confirm(code);
    document.getElementById('setPhoneOtpBox').style.display = 'none';
    openSettings(res.user);
    showAlert('ಹೊಸ ಮೊಬೈಲ್ ನಂಬರ್ ನಿಮ್ಮ ಖಾತೆಗೆ ಯಶಸ್ವಿಯಾಗಿ ಸೇರ್ಪಡೆಯಾಗಿದೆ!', 'success');
  } catch (e) {
    showAlert('ತಪ್ಪಾದ OTP! ಮತ್ತೆ ಪರಿಶೀಲಿಸಿ.');
  }
};

// Settings ಒಳಗೆ ಹೊಸ ಇಮೇಲ್ ID ಸೇರಿಸಿ ದೃಢೀಕರಣ ಕಳುಹಿಸುವುದು
window.linkNewEmail = async () => {
  const email = document.getElementById('setEmail').value.trim();
  const pass = prompt('ಸುರಕ್ಷತೆಗಾಗಿ ನಿಮ್ಮ 6-ಅಂಕಿಯ ಪಾಸ್‌ವರ್ಡ್ ನಮೂದಿಸಿ:');
  if (!email.includes('@') || !pass || pass.length < 6) {
    return showAlert('ಸರಿಯಾದ ಇಮೇಲ್ ಮತ್ತು ಕನಿಷ್ಠ 6-ಅಂಕಿ ಪಾಸ್‌ವರ್ಡ್ ಅಗತ್ಯವಿದೆ.');
  }
  try {
    const { EmailAuthProvider, linkWithCredential } = await import(url + "firebase-auth.js");
    const credential = EmailAuthProvider.credential(email, pass);
    const res = await linkWithCredential(auth.currentUser, credential);
    await sendEmailVerification(res.user);
    openSettings(res.user);
    showAlert('ಹೊಸ ಇಮೇಲ್ ಸೇರಿಸಲಾಗಿದೆ & ದೃಢೀಕರಣ ಲಿಂಕ್ ಕಳುಹಿಸಲಾಗಿದೆ!', 'success');
  } catch (e) {
    showAlert('ಇಮೇಲ್ ಸೇರಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ: ' + e.message);
  }
};
