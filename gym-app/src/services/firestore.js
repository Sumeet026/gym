import {
  collection, doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc,
  query, where, orderBy, onSnapshot, serverTimestamp, Timestamp,
  addDoc, limit
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../config/firebase';

export const COLLECTIONS = {
  USERS: 'users',
  MEMBERSHIPS: 'memberships',
  ATTENDANCE: 'attendance',
  PAYMENTS: 'payments',
  ANNOUNCEMENTS: 'announcements',
  WORKOUTS: 'workouts',
  DIET_PLANS: 'diet_plans',
  PROGRESS: 'progress_tracking',
  NOTIFICATIONS: 'notifications',
  EVENTS: 'events',
  FEEDBACK: 'feedback',
  AI_HISTORY: 'ai_history',
  ACHIEVEMENTS: 'achievements',
  TRAINERS: 'trainers',
  TRAINING_REQUESTS: 'training_requests',
};

export const firestoreService = {
  async createDocument(collectionName, data, docId) {
    const docRef = docId
      ? doc(db, collectionName, docId)
      : doc(collection(db, collectionName));
    await setDoc(docRef, { ...data, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
    return docRef.id;
  },

  async getDocument(collectionName, docId) {
    const docRef = doc(db, collectionName, docId);
    const docSnap = await getDoc(docRef);
    return docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } : null;
  },

  async updateDocument(collectionName, docId, data) {
    const docRef = doc(db, collectionName, docId);
    await updateDoc(docRef, { ...data, updatedAt: serverTimestamp() });
  },

  async deleteDocument(collectionName, docId) {
    await deleteDoc(doc(db, collectionName, docId));
  },

  async getDocuments(collectionName, conditions = [], orderByField = null, limitCount = null) {
    let q = collection(db, collectionName);
    const constraints = [];
    conditions.forEach(({ field, operator, value }) => {
      constraints.push(where(field, operator, value));
    });
    if (orderByField) constraints.push(orderBy(orderByField.desc ? orderByField.field : orderByField, orderByField?.desc ? 'desc' : 'asc'));
    if (limitCount) constraints.push(limit(limitCount));
    q = query(q, ...constraints);
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  },

  subscribeToCollection(collectionName, callback, conditions = []) {
    let q = collection(db, collectionName);
    const constraints = conditions.map(({ field, operator, value }) =>
      where(field, operator, value)
    );
    q = query(q, ...constraints);
    return onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      callback(data);
    });
  },

  subscribeToDocument(collectionName, docId, callback) {
    const docRef = doc(db, collectionName, docId);
    return onSnapshot(docRef, (docSnap) => {
      callback(docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } : null);
    });
  },

  async uploadFile(file, path) {
    const storageRef = ref(storage, path);
    await uploadBytes(storageRef, file);
    return getDownloadURL(storageRef);
  },
};

export const userService = {
  async createUser(userId, userData) {
    return firestoreService.createDocument(COLLECTIONS.USERS, {
      ...userData,
      role: userData.role || 'user',
      isActive: true,
    }, userId);
  },

  async getUser(userId) {
    return firestoreService.getDocument(COLLECTIONS.USERS, userId);
  },

  async updateUser(userId, data) {
    return firestoreService.updateDocument(COLLECTIONS.USERS, userId, data);
  },

  subscribeToUser(userId, callback) {
    return firestoreService.subscribeToDocument(COLLECTIONS.USERS, userId, callback);
  },

  subscribeToAllUsers(callback) {
    return firestoreService.subscribeToCollection(COLLECTIONS.USERS, callback);
  },

  async getAllUsers() {
    return firestoreService.getDocuments(COLLECTIONS.USERS);
  },
};

export const membershipService = {
  async createMembership(data) {
    return firestoreService.createDocument(COLLECTIONS.MEMBERSHIPS, data);
  },

  async getMembership(membershipId) {
    return firestoreService.getDocument(COLLECTIONS.MEMBERSHIPS, membershipId);
  },

  async updateMembership(membershipId, data) {
    return firestoreService.updateDocument(COLLECTIONS.MEMBERSHIPS, membershipId, data);
  },

  async getMembershipByUser(userId) {
    const results = await firestoreService.getDocuments(
      COLLECTIONS.MEMBERSHIPS,
      [{ field: 'userId', operator: '==', value: userId }],
      { field: 'createdAt', desc: true },
      1
    );
    return results[0] || null;
  },

  subscribeToUserMembership(userId, callback) {
    return firestoreService.subscribeToCollection(
      COLLECTIONS.USERS, callback,
      [{ field: 'uid', operator: '==', value: userId }]
    );
  },
};

export const attendanceService = {
  async checkIn(userId, userName) {
    const today = new Date().toISOString().split('T')[0];
    return firestoreService.createDocument(COLLECTIONS.ATTENDANCE, {
      userId,
      userName,
      date: today,
      checkIn: new Date().toISOString(),
      checkOut: null,
      status: 'checked-in',
    });
  },

  async checkOut(attendanceId) {
    return firestoreService.updateDocument(COLLECTIONS.ATTENDANCE, attendanceId, {
      checkOut: new Date().toISOString(),
      status: 'checked-out',
    });
  },

  async getTodayAttendance(userId) {
    const today = new Date().toISOString().split('T')[0];
    const results = await firestoreService.getDocuments(
      COLLECTIONS.ATTENDANCE,
      [
        { field: 'userId', operator: '==', value: userId },
        { field: 'date', operator: '==', value: today },
      ]
    );
    return results[0] || null;
  },

  subscribeToAttendance(callback, conditions = []) {
    return firestoreService.subscribeToCollection(COLLECTIONS.ATTENDANCE, callback, conditions);
  },

  async getAllAttendance() {
    return firestoreService.getDocuments(COLLECTIONS.ATTENDANCE, [], { field: 'date', desc: true });
  },
};

export const announcementService = {
  async createAnnouncement(data) {
    return firestoreService.createDocument(COLLECTIONS.ANNOUNCEMENTS, {
      ...data,
      likes: [],
      comments: [],
    });
  },

  async updateAnnouncement(id, data) {
    return firestoreService.updateDocument(COLLECTIONS.ANNOUNCEMENTS, id, data);
  },

  async deleteAnnouncement(id) {
    return firestoreService.deleteDocument(COLLECTIONS.ANNOUNCEMENTS, id);
  },

  subscribeToAnnouncements(callback) {
    return firestoreService.subscribeToCollection(
      COLLECTIONS.ANNOUNCEMENTS, callback,
      []
    );
  },
};

export const eventService = {
  async createEvent(data) {
    return firestoreService.createDocument(COLLECTIONS.EVENTS, data);
  },

  async updateEvent(id, data) {
    return firestoreService.updateDocument(COLLECTIONS.EVENTS, id, data);
  },

  async deleteEvent(id) {
    return firestoreService.deleteDocument(COLLECTIONS.EVENTS, id);
  },

  subscribeToEvents(callback) {
    return firestoreService.subscribeToCollection(COLLECTIONS.EVENTS, callback);
  },
};

export const notificationService = {
  async createNotification(data) {
    return firestoreService.createDocument(COLLECTIONS.NOTIFICATIONS, {
      ...data,
      read: false,
    });
  },

  subscribeToNotifications(userId, callback) {
    return firestoreService.subscribeToCollection(
      COLLECTIONS.NOTIFICATIONS, callback,
      [{ field: 'userId', operator: '==', value: userId }]
    );
  },

  async markAsRead(notificationId) {
    return firestoreService.updateDocument(COLLECTIONS.NOTIFICATIONS, notificationId, { read: true });
  },
};

export const progressService = {
  async addProgress(data) {
    return firestoreService.createDocument(COLLECTIONS.PROGRESS, data);
  },

  subscribeToProgress(userId, callback) {
    return firestoreService.subscribeToCollection(
      COLLECTIONS.PROGRESS, callback,
      [{ field: 'userId', operator: '==', value: userId }]
    );
  },
};

export const feedbackService = {
  async createFeedback(data) {
    return firestoreService.createDocument(COLLECTIONS.FEEDBACK, {
      ...data,
      status: 'pending',
    });
  },

  subscribeToFeedback(callback) {
    return firestoreService.subscribeToCollection(COLLECTIONS.FEEDBACK, callback);
  },

  async updateFeedback(id, data) {
    return firestoreService.updateDocument(COLLECTIONS.FEEDBACK, id, data);
  },
};

export const paymentService = {
  async createPayment(data) {
    return firestoreService.createDocument(COLLECTIONS.PAYMENTS, {
      ...data,
      status: data.status || 'pending',
    });
  },

  subscribeToPayments(callback) {
    return firestoreService.subscribeToCollection(COLLECTIONS.PAYMENTS, callback);
  },

  async updatePayment(id, data) {
    return firestoreService.updateDocument(COLLECTIONS.PAYMENTS, id, data);
  },
};

export const trainerService = {
  async createTrainer(data) {
    return firestoreService.createDocument(COLLECTIONS.TRAINERS, {
      ...data,
      isActive: true,
    });
  },

  async updateTrainer(id, data) {
    return firestoreService.updateDocument(COLLECTIONS.TRAINERS, id, data);
  },

  async deleteTrainer(id) {
    return firestoreService.deleteDocument(COLLECTIONS.TRAINERS, id);
  },

  async getTrainer(id) {
    return firestoreService.getDocument(COLLECTIONS.TRAINERS, id);
  },

  subscribeToTrainers(callback) {
    return firestoreService.subscribeToCollection(COLLECTIONS.TRAINERS, callback);
  },

  async getAllTrainers() {
    return firestoreService.getDocuments(COLLECTIONS.TRAINERS);
  },
};

export const trainingRequestService = {
  async createRequest(data) {
    return firestoreService.createDocument(COLLECTIONS.TRAINING_REQUESTS, {
      ...data,
      status: 'pending',
    });
  },

  async updateRequest(id, data) {
    return firestoreService.updateDocument(COLLECTIONS.TRAINING_REQUESTS, id, data);
  },

  async deleteRequest(id) {
    return firestoreService.deleteDocument(COLLECTIONS.TRAINING_REQUESTS, id);
  },

  subscribeToRequests(callback) {
    return firestoreService.subscribeToCollection(COLLECTIONS.TRAINING_REQUESTS, callback);
  },

  subscribeToUserRequests(userId, callback) {
    return firestoreService.subscribeToCollection(
      COLLECTIONS.TRAINING_REQUESTS, callback,
      [{ field: 'userId', operator: '==', value: userId }]
    );
  },

  subscribeToTrainerRequests(trainerId, callback) {
    return firestoreService.subscribeToCollection(
      COLLECTIONS.TRAINING_REQUESTS, callback,
      [{ field: 'trainerId', operator: '==', value: trainerId }]
    );
  },
};
