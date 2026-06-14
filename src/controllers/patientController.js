const Patient = require('../models/Patient');
const User = require('../models/User');
const Appointment = require('../models/Appointment');

// @desc    Get Patient Profile
// @route   GET /api/patients/profile
// @access  Private (Patient)
exports.getPatientProfile = async (req, res, next) => {
  try {
    let patient = await Patient.findOne({ userId: req.user.id }).populate('userId', 'name email phone');
    
    if (!patient) {
      // If patient profile doesn't exist yet, return the basic user info
      return res.status(200).json({
        success: true,
        data: {
          userId: {
            _id: req.user._id,
            name: req.user.name,
            email: req.user.email,
            phone: req.user.phone
          }
        }
      });
    }

    res.status(200).json({
      success: true,
      data: patient
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update Patient Profile
// @route   PUT /api/patients/profile
// @access  Private (Patient)
exports.updatePatientProfile = async (req, res, next) => {
  try {
    const { name, phone, age, gender, address, profileImage } = req.body;

    // Update user info
    if (name || phone) {
      const userUpdate = {};
      if (name) userUpdate.name = name;
      if (phone) userUpdate.phone = phone;
      await User.findByIdAndUpdate(req.user.id, userUpdate, { new: true, runValidators: true });
    }

    // Update or create patient profile
    const patientUpdate = {};
    if (age !== undefined) patientUpdate.age = age;
    if (gender) patientUpdate.gender = gender;
    if (address) patientUpdate.address = address;
    if (profileImage) patientUpdate.profileImage = profileImage;

    let patient = await Patient.findOneAndUpdate(
      { userId: req.user.id },
      patientUpdate,
      { new: true, runValidators: true, upsert: true }
    ).populate('userId', 'name email phone');

    res.status(200).json({
      success: true,
      data: patient
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get Patient Dashboard
// @route   GET /api/patients/dashboard
// @access  Private (Patient)
exports.getPatientDashboard = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const upcomingAppointments = await Appointment.find({
      patientId: req.user.id,
      status: { $in: ['pending', 'accepted'] },
      appointmentDate: { $gte: today }
    }).populate('doctorId', 'clinicName specialization').sort({ appointmentDate: 1, startTime: 1 });

    const completedAppointments = await Appointment.find({
      patientId: req.user.id,
      status: 'completed'
    }).countDocuments();

    const cancelledAppointments = await Appointment.find({
      patientId: req.user.id,
      status: { $in: ['cancelled', 'rejected'] }
    }).countDocuments();

    res.status(200).json({
      success: true,
      data: {
        upcomingAppointments,
        stats: {
          completedAppointments,
          cancelledAppointments
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get Appointment History
// @route   GET /api/patients/history
// @access  Private (Patient)
exports.getAppointmentHistory = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;

    const queryOptions = { patientId: req.user.id };

    if (req.query.date) {
      const queryDate = new Date(req.query.date);
      queryOptions.appointmentDate = queryDate;
    }

    const total = await Appointment.countDocuments(queryOptions);

    const appointments = await Appointment.find(queryOptions)
      .populate('doctorId', 'clinicName specialization')
      .skip(startIndex)
      .limit(limit)
      .sort({ appointmentDate: -1, startTime: -1 });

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
