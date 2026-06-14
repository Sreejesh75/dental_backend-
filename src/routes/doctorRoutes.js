const express = require('express');
const {
  createDoctorProfile,
  updateDoctorProfile,
  getDoctorProfile,
  getDoctors,
  toggleAvailability
} = require('../controllers/doctorController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     Doctor:
 *       type: object
 *       required:
 *         - specialization
 *         - clinicName
 *         - consultationFee
 *       properties:
 *         specialization:
 *           type: string
 *         qualification:
 *           type: string
 *         experienceYears:
 *           type: number
 *         clinicName:
 *           type: string
 *         clinicAddress:
 *           type: string
 *         consultationFee:
 *           type: number
 *         about:
 *           type: string
 *         profileImage:
 *           type: string
 *         availableDays:
 *           type: array
 *           items:
 *             type: string
 *         availableTimeSlots:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               startTime:
 *                 type: string
 *               endTime:
 *                 type: string
 *         isAvailable:
 *           type: boolean
 */

/**
 * @swagger
 * /api/doctors:
 *   post:
 *     summary: Create doctor profile
 *     tags: [Doctors]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Doctor'
 *     responses:
 *       201:
 *         description: Profile created
 *   get:
 *     summary: Get all doctors
 *     tags: [Doctors]
 *     parameters:
 *       - in: query
 *         name: name
 *         schema:
 *           type: string
 *         description: Search by doctor name
 *       - in: query
 *         name: specialization
 *         schema:
 *           type: string
 *         description: Search by specialization
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         description: Items per page
 *     responses:
 *       200:
 *         description: List of doctors
 */
router.route('/')
  .post(protect, authorize('doctor'), createDoctorProfile)
  .get(getDoctors);

/**
 * @swagger
 * /api/doctors/{id}:
 *   get:
 *     summary: Get doctor by ID
 *     tags: [Doctors]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Doctor profile
 *   put:
 *     summary: Update doctor profile
 *     tags: [Doctors]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Doctor'
 *     responses:
 *       200:
 *         description: Profile updated
 */
router.route('/:id')
  .get(getDoctorProfile)
  .put(protect, authorize('doctor'), updateDoctorProfile);

/**
 * @swagger
 * /api/doctors/{id}/availability:
 *   patch:
 *     summary: Toggle doctor availability
 *     tags: [Doctors]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               isAvailable:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Availability toggled
 */
router.route('/:id/availability')
  .patch(protect, authorize('doctor'), toggleAvailability);

module.exports = router;
