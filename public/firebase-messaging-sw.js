// Import Firebase scripts v8 (kiểm tra phiên bản tương thích mới nhất)
importScripts('https://www.gstatic.com/firebasejs/8.10.1/firebase-app.js')
importScripts('https://www.gstatic.com/firebasejs/8.10.1/firebase-messaging.js')

const firebaseConfig = {
  apiKey: 'AIzaSyA0fiQePy9Ouo3b4r-zH2_7vzW-iFRn-k4',
  authDomain: 'scalably-membership-3856e.firebaseapp.com',
  databaseURL:
    'https://scalably-membership-3856e-default-rtdb.asia-southeast1.firebasedatabase.app',
  projectId: 'scalably-membership-3856e',
  storageBucket: 'scalably-membership-3856e.firebasestorage.app',
  messagingSenderId: '292272440294',
  appId: '1:292272440294:web:c1766128de2ed7144d4c27',
  measurementId: 'G-H8S6KD49H9'
}

// Khởi tạo Firebase App trong Service Worker
if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig)
  console.log('[SW] Firebase App Initialized')
} else {
  firebase.app() // if already initialized, use that one
  console.log('[SW] Firebase App already exists')
}

// Lấy instance Messaging
const messaging = firebase.messaging()

// Handler cho background messages
messaging.onBackgroundMessage((payload) => {
  console.log(
    '[firebase-messaging-sw.js] Received background message ',
    payload
  )

  // Tùy chỉnh thông báo hiển thị ở đây
  const notificationTitle = payload.notification?.title || 'Thông báo mới'
  const notificationOptions = {
    body: payload.notification?.body || 'Bạn có tin nhắn mới.',
    icon: payload.notification?.icon || '/favicon.ico' // Thay đổi icon nếu cần
    // Thêm các tùy chọn khác nếu muốn: image, actions, badge...
  }

  // Hiển thị thông báo
  self.registration.showNotification(notificationTitle, notificationOptions)
})

console.log('[firebase-messaging-sw.js] Service worker initialized.')
