const express = require('express');
const { body } = require('express-validator');

// Controllers
const authCtrl = require('../controllers/authController');
const aptCtrl = require('../controllers/appointmentController');
const recCtrl = require('../controllers/recordController');
const adminCtrl = require('../controllers/adminController');

// Middlewares
const { protect, authorize } = require('../middlewares/authMiddleware');
const { validate } = require('../middlewares/validationMiddleware');

const router = express.Router();

// ---------------------------------------------------------
// AUTHENTICATION ROUTES
// ---------------------------------------------------------
router.post('/auth/login', [
    body('email').isEmail().withMessage('Please provide a valid email'),
    body('password').notEmpty().withMessage('Password is required'),
    validate
], authCtrl.login);

router.get('/auth/profile', protect, authCtrl.getProfile);

// ---------------------------------------------------------
// DOCTOR / APPOINTMENT ROUTES
// ---------------------------------------------------------
// E.g., doctor dashboard returns patients and tasks from store (in a real app this is queries)
router.get('/doctor/dashboard', protect, authorize('doctor', 'admin'), (req, res, next) => {
    const store = require('../data/store');
    res.json({
        success: true,
        data: store.getData().doctor
    });
});

router.post('/appointments', [
    protect, 
    authorize('doctor', 'patient', 'admin'),
    body('patientName').notEmpty().withMessage('Patient name is required'),
    body('dept').notEmpty().withMessage('Department is required'),
    body('time').notEmpty().withMessage('Time is required'),
    validate
], aptCtrl.createAppointment);

router.get('/appointments', protect, aptCtrl.getAppointments);

router.put('/doctor/tasks/:id', protect, authorize('doctor', 'admin'), aptCtrl.updateTask);


// ---------------------------------------------------------
// PATIENT / RECORD ROUTES
// ---------------------------------------------------------
router.get('/patient/portal', protect, authorize('patient', 'doctor', 'admin'), recCtrl.getPatientPortal);

router.post('/patient/chat', [
    protect,
    body('text').notEmpty().trim().escape().withMessage('Message text is required'),
    validate
], recCtrl.addMessage);

// ---------------------------------------------------------
// ADMIN / REPORTING ROUTES
// ---------------------------------------------------------
router.get('/admin/operations', protect, authorize('admin'), adminCtrl.getAdminDashboard);

module.exports = router;
