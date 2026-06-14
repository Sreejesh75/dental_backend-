const express = require('express');
const { getDoctorDashboard, getPatientDashboard } = require('../controllers/dashboardController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

/**
 * @swagger
 * /api/dashboard/doctor:
 *   get:
 *     summary: Get doctor dashboard statistics
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Doctor dashboard stats
 */
router.get('/doctor', authorize('doctor'), getDoctorDashboard);

/**
 * @swagger
 * /api/dashboard/patient:
 *   get:
 *     summary: Get patient dashboard statistics
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Patient dashboard stats
 */
router.get('/patient', authorize('patient'), getPatientDashboard);

module.exports = router;
