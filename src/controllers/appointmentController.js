const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');

// @desc    Book Appointment
// @route   POST /api/appointments
// @access  Private (Patient)
exports.bookAppointment = async (req, res, next) => {
  try {
    const { doctorId, appointmentDate, startTime, endTime, reasonForVisit } = req.body;

    // 1. Check if doctor exists
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      res.status(404);
      throw new Error(`Doctor not found with id of ${doctorId}`);
    }

    // 2. Check if date is not in the past
    const apptDate = new Date(appointmentDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Reset time to compare dates only
    
    if (apptDate < today) {
      res.status(400);
      throw new Error('Appointment date cannot be in the past');
    }

    // 3. Check if slot is already booked for this doctor
    const existingAppointment = await Appointment.findOne({
      doctorId,
      appointmentDate: apptDate,
      startTime,
      status: { $nin: ['rejected', 'cancelled'] }
    });

    if (existingAppointment) {
      res.status(400);
      throw new Error('This time slot is already booked');
    }

    // Create appointment
    const appointment = await Appointment.create({
      doctorId,
      patientId: req.user.id,
      appointmentDate: apptDate,
      startTime,
      endTime,
      consultationFee: doctor.consultationFee,
      reasonForVisit
    });

    res.status(201).json({
      success: true,
      data: appointment
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Patient Appointment List
// @route   GET /api/appointments/my
// @access  Private (Patient)
exports.getPatientAppointments = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;

    const queryOptions = { patientId: req.user.id };

    if (req.query.status) {
      queryOptions.status = req.query.status;
    }

    const total = await Appointment.countDocuments(queryOptions);

    const appointments = await Appointment.find(queryOptions)
      .populate('doctorId', 'clinicName specialization')
      .skip(startIndex)
      .limit(limit)
      .sort({ appointmentDate: 1, startTime: 1 });

    res.status(200).json({
      success: true,
      count: appointments.length,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit)
      },
      data: appointments
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Doctor Appointment List
// @route   GET /api/appointments/doctor
// @access  Private (Doctor)
exports.getDoctorAppointments = async (req, res, next) => {
  try {
    // Find doctor's profile for the logged in user
    const doctor = await Doctor.findOne({ userId: req.user.id });
    if (!doctor) {
      res.status(404);
      throw new Error('Doctor profile not found');
    }

    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;

    const queryOptions = { doctorId: doctor._id };

    if (req.query.status) {
      queryOptions.status = req.query.status;
    }

    const total = await Appointment.countDocuments(queryOptions);

    const appointments = await Appointment.find(queryOptions)
      .populate('patientId', 'name email phone')
      .skip(startIndex)
      .limit(limit)
      .sort({ appointmentDate: 1, startTime: 1 });

    res.status(200).json({
      success: true,
      count: appointments.length,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit)
      },
      data: appointments
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get Appointment Details
// @route   GET /api/appointments/:id
// @access  Private (Patient or Doctor)
exports.getAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('patientId', 'name email phone')
      .populate({
        path: 'doctorId',
        populate: { path: 'userId', select: 'name email phone' }
      });

    if (!appointment) {
      res.status(404);
      throw new Error(`Appointment not found with id of ${req.params.id}`);
    }

    // Ensure user is the patient or the doctor of the appointment
    const isPatient = appointment.patientId._id.toString() === req.user.id;
    const isDoctor = appointment.doctorId.userId._id.toString() === req.user.id;

    if (!isPatient && !isDoctor) {
      res.status(403);
      throw new Error('Not authorized to access this appointment');
    }

    res.status(200).json({
      success: true,
      data: appointment
    });
  } catch (error) {
    next(error);
  }
};

// Helper for changing status
const updateAppointmentStatus = async (appointmentId, userId, newStatus, roleCheck) => {
  const appointment = await Appointment.findById(appointmentId).populate('doctorId');
  
  if (!appointment) {
    throw new Error(`Appointment not found with id of ${appointmentId}`);
  }

  // Authorization check
  if (roleCheck === 'doctor') {
    if (appointment.doctorId.userId.toString() !== userId) {
      throw new Error('Not authorized to modify this appointment');
    }
  } else if (roleCheck === 'patient') {
    if (appointment.patientId.toString() !== userId) {
      throw new Error('Not authorized to modify this appointment');
    }
  }

  appointment.status = newStatus;
  await appointment.save();
  
  return appointment;
};

// @desc    Accept Appointment
// @route   PATCH /api/appointments/:id/accept
// @access  Private (Doctor)
exports.acceptAppointment = async (req, res, next) => {
  try {
    const appointment = await updateAppointmentStatus(req.params.id, req.user.id, 'accepted', 'doctor');
    res.status(200).json({ success: true, data: appointment });
  } catch (error) {
    res.status(error.message.includes('authorized') ? 403 : 404);
    next(error);
  }
};

// @desc    Reject Appointment
// @route   PATCH /api/appointments/:id/reject
// @access  Private (Doctor)
exports.rejectAppointment = async (req, res, next) => {
  try {
    const appointment = await updateAppointmentStatus(req.params.id, req.user.id, 'rejected', 'doctor');
    res.status(200).json({ success: true, data: appointment });
  } catch (error) {
    res.status(error.message.includes('authorized') ? 403 : 404);
    next(error);
  }
};

// @desc    Complete Appointment
// @route   PATCH /api/appointments/:id/complete
// @access  Private (Doctor)
exports.completeAppointment = async (req, res, next) => {
  try {
    const appointment = await updateAppointmentStatus(req.params.id, req.user.id, 'completed', 'doctor');
    res.status(200).json({ success: true, data: appointment });
  } catch (error) {
    res.status(error.message.includes('authorized') ? 403 : 404);
    next(error);
  }
};

// @desc    Cancel Appointment
// @route   PATCH /api/appointments/:id/cancel
// @access  Private (Patient)
exports.cancelAppointment = async (req, res, next) => {
  try {
    const appointment = await updateAppointmentStatus(req.params.id, req.user.id, 'cancelled', 'patient');
    res.status(200).json({ success: true, data: appointment });
  } catch (error) {
    res.status(error.message.includes('authorized') ? 403 : 404);
    next(error);
  }
};
