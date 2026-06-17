import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      app: { name: 'FitPro Gym', tagline: 'Your Fitness Journey Starts Here' },
      nav: { dashboard: 'Dashboard', members: 'Members', attendance: 'Attendance', payments: 'Payments', announcements: 'Announcements', events: 'Events', settings: 'Settings', profile: 'Profile', logout: 'Logout', community: 'Community', workouts: 'Workouts', progress: 'Progress', aiAssistant: 'AI Assistant', dietPlanner: 'Diet Planner', leaderboard: 'Leaderboard', feedback: 'Feedback', membership: 'Membership' },
      auth: { login: 'Login', signup: 'Sign Up', email: 'Email', password: 'Password', confirmPassword: 'Confirm Password', fullName: 'Full Name', loginTitle: 'Welcome Back', signupTitle: 'Create Account', noAccount: "Don't have an account?", hasAccount: 'Already have an account?', loginBtn: 'Sign In', signupBtn: 'Sign Up' },
      dashboard: { welcome: 'Welcome', membershipStatus: 'Membership Status', daysRemaining: 'Days Remaining', todayWorkout: "Today's Workout", recentActivity: 'Recent Activity', upcomingEvents: 'Upcoming Events', notifications: 'Notifications', progressOverview: 'Progress Overview' },
      membership: { active: 'Active', expired: 'Expired', expiringSoon: 'Expiring Soon', renew: 'Renew', plan: 'Plan', startDate: 'Start Date', expiryDate: 'Expiry Date', price: 'Price', month1: '1 Month', month3: '3 Months', month6: '6 Months', month12: '12 Months' },
      admin: { memberManagement: 'Member Management', attendanceManagement: 'Attendance', paymentManagement: 'Payments', reports: 'Reports', analytics: 'Analytics', addMember: 'Add Member', editMember: 'Edit Member', deleteMember: 'Delete Member', totalMembers: 'Total Members', totalRevenue: 'Total Revenue', activeMembers: 'Active Members' },
      common: { save: 'Save', cancel: 'Cancel', delete: 'Delete', edit: 'Edit', add: 'Add', search: 'Search', filter: 'Filter', loading: 'Loading...', noData: 'No data available', success: 'Success', error: 'Error', confirm: 'Confirm', back: 'Back', submit: 'Submit', close: 'Close' },
    },
  },
  es: {
    translation: {
      app: { name: 'FitPro Gym', tagline: 'Tu Viaje Fitness Comienza Aqui' },
      nav: { dashboard: 'Panel', members: 'Miembros', attendance: 'Asistencia', payments: 'Pagos', announcements: 'Anuncios', events: 'Eventos', settings: 'Configuracion', profile: 'Perfil', logout: 'Salir', community: 'Comunidad', workouts: 'Entrenamientos', progress: 'Progreso', aiAssistant: 'Asistente IA', dietPlanner: 'Plan de Dieta', leaderboard: 'Clasificacion', feedback: 'Comentarios', membership: 'Membresia' },
      auth: { login: 'Iniciar Sesion', signup: 'Registrarse', email: 'Correo', password: 'Contrasena', confirmPassword: 'Confirmar Contrasena', fullName: 'Nombre Completo', loginTitle: 'Bienvenido', signupTitle: 'Crear Cuenta', noAccount: 'No tienes cuenta?', hasAccount: 'Ya tienes cuenta?', loginBtn: 'Iniciar Sesion', signupBtn: 'Registrarse' },
      dashboard: { welcome: 'Bienvenido', membershipStatus: 'Estado de Membresia', daysRemaining: 'Dias Restantes', todayWorkout: 'Entrenamiento de Hoy', recentActivity: 'Actividad Reciente', upcomingEvents: 'Proximos Eventos', notifications: 'Notificaciones', progressOverview: 'Resumen de Progreso' },
      membership: { active: 'Activa', expired: 'Expirada', expiringSoon: 'Por Expirar', renew: 'Renovar', plan: 'Plan', startDate: 'Fecha Inicio', expiryDate: 'Fecha Expiracion', price: 'Precio', month1: '1 Mes', month3: '3 Meses', month6: '6 Meses', month12: '12 Meses' },
      admin: { memberManagement: 'Gestion de Miembros', attendanceManagement: 'Asistencia', paymentManagement: 'Pagos', reports: 'Reportes', analytics: 'Analiticas', addMember: 'Agregar Miembro', editMember: 'Editar Miembro', deleteMember: 'Eliminar Miembro', totalMembers: 'Total Miembros', totalRevenue: 'Ingresos Totales', activeMembers: 'Miembros Activos' },
      common: { save: 'Guardar', cancel: 'Cancelar', delete: 'Eliminar', edit: 'Editar', add: 'Agregar', search: 'Buscar', filter: 'Filtrar', loading: 'Cargando...', noData: 'Sin datos', success: 'Exito', error: 'Error', confirm: 'Confirmar', back: 'Volver', submit: 'Enviar', close: 'Cerrar' },
    },
  },
};

i18n.use(initReactI18next).init({
  resources,
  lng: localStorage.getItem('gymAppLang') || 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
});

export default i18n;
