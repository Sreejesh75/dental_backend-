const express = require('express');
const {
  getPatientProfile,
  updatePatientProfile,
  getPatientDashboard,
  getAppointmentHistory
} = require('../controllers/patientController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// All routes are private and patient only
router.use(protect);
router.use(authorize('patient'));

/**
 * @swagger
 * components:
 *   schemas:
 *     PatientProfileUpdate:
 *       type: object
 *       properties:
 *         name:
 *           type: string
 *         phone:
 *           type: string
 *         age:
 *           type: number
 *         gender:
 *           type: string
 *           enum: [Male, Female, Other]
 *         address:
 *           type: string
 *         profileImage:
 *           type: string
 */

/**
 * @swagger
 * /api/patients/profile:
 *   get:
 *     summary: Get patient profile
 *     tags: [Patients]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Patient profile data
 *   put:
 *     summary: Update patient profile
 *     tags: [Patients]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/PatientProfileUpdate'
 *     responses:
 *       200:
 *         description: Profile updated
 */
router.route('/profile')
  .get(getPatientProfile)
  .put(updatePatientProfile);

/**
 * @swagger
 * /api/patients/dashboard:
 *   get:
 *     summary: Get patient dashboard
 *     tags: [Patients]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard stats and upcoming appointments
 */
router.get('/dashboard', getPatientDashboard);

/**
 * @swagger
 * /api/patients/history:
 *   get:
 *     summary: Get appointment history
 *     tags: [Patients]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *       - in: query
 *         name: date
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter by specific date (YYYY-MM-DD)
 *     responses:
 *       200:
 *         description: Appointment history
 */
router.get('/history', getAppointmentHistory);

module.exports = router;
