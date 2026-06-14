const express = require('express');
const {
  bookAppointment,
  getPatientAppointments,
  getDoctorAppointments,
  getAppointment,
  acceptAppointment,
  rejectAppointment,
  completeAppointment,
  cancelAppointment
} = require('../controllers/appointmentController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// Apply protect middleware to all appointment routes
router.use(protect);

/**
 * @swagger
 * components:
 *   schemas:
 *     Appointment:
 *       type: object
 *       required:
 *         - doctorId
 *         - appointmentDate
 *         - startTime
 *         - endTime
 *         - reasonForVisit
 *       properties:
 *         doctorId:
 *           type: string
 *         appointmentDate:
 *           type: string
 *           format: date
 *         startTime:
 *           type: string
 *         endTime:
 *           type: string
 *         reasonForVisit:
 *           type: string
 */

/**
 * @swagger
 * /api/appointments:
 *   post:
 *     summary: Book an appointment
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Appointment'
 *     responses:
 *       201:
 *         description: Appointment booked successfully
 */
router.post('/', authorize('patient'), bookAppointment);

/**
 * @swagger
 * /api/appointments/my:
 *   get:
 *     summary: Get patient's appointments
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: List of appointments
 */
router.get('/my', authorize('patient'), getPatientAppointments);

/**
 * @swagger
 * /api/appointments/doctor:
 *   get:
 *     summary: Get doctor's appointments
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: List of doctor's appointments
 */
router.get('/doctor', authorize('doctor'), getDoctorAppointments);

/**
 * @swagger
 * /api/appointments/{id}:
 *   get:
 *     summary: Get appointment details
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Appointment details
 */
router.get('/:id', getAppointment);

/**
 * @swagger
 * /api/appointments/{id}/accept:
 *   patch:
 *     summary: Accept appointment
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Appointment accepted
 */
router.patch('/:id/accept', authorize('doctor'), acceptAppointment);

/**
 * @swagger
 * /api/appointments/{id}/reject:
 *   patch:
 *     summary: Reject appointment
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Appointment rejected
 */
router.patch('/:id/reject', authorize('doctor'), rejectAppointment);

/**
 * @swagger
 * /api/appointments/{id}/complete:
 *   patch:
 *     summary: Complete appointment
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Appointment completed
 */
router.patch('/:id/complete', authorize('doctor'), completeAppointment);

/**
 * @swagger
 * /api/appointments/{id}/cancel:
 *   patch:
 *     summary: Cancel appointment
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Appointment cancelled
 */
router.patch('/:id/cancel', authorize('patient'), cancelAppointment);

module.exports = router;
