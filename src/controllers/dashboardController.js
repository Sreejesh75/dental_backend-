const mongoose = require('mongoose');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');

// @desc    Get Doctor Dashboard Stats
// @route   GET /api/dashboard/doctor
// @access  Private (Doctor)
exports.getDoctorDashboard = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user.id });
    if (!doctor) {
      res.status(404);
      throw new Error('Doctor profile not found');
    }

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const stats = await Appointment.aggregate([
      { $match: { doctorId: doctor._id } },
      {
        $facet: {
          total: [{ $count: 'count' }],
          pending: [
            { $match: { status: 'pending' } },
            { $count: 'count' }
          ],
          accepted: [
            { $match: { status: 'accepted' } },
            { $count: 'count' }
          ],
          completed: [
            { $match: { status: 'completed' } },
            { $count: 'count' }
          ],
          todaysAppointments: [
            { 
              $match: { 
                appointmentDate: { $gte: todayStart, $lte: todayEnd },
                status: { $in: ['pending', 'accepted'] } 
              } 
            },
            {
              $lookup: {
                from: 'users',
                localField: 'patientId',
                foreignField: '_id',
                as: 'patient'
              }
            },
            { $unwind: '$patient' },
            { $sort: { startTime: 1 } },
            {
              $project: {
                _id: 1,
                appointmentDate: 1,
                startTime: 1,
                endTime: 1,
                status: 1,
                reasonForVisit: 1,
                'patient._id': 1,
                'patient.name': 1,
                'patient.phone': 1
              }
            }
          ]
        }
      }
    ]);

    const result = stats[0];

    res.status(200).json({
      success: true,
      data: {
        totalAppointments: result.total[0]?.count || 0,
        pendingAppointments: result.pending[0]?.count || 0,
        acceptedAppointments: result.accepted[0]?.count || 0,
        completedAppointments: result.completed[0]?.count || 0,
        todaysAppointments: result.todaysAppointments || []
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get Patient Dashboard Stats
// @route   GET /api/dashboard/patient
// @access  Private (Patient)
exports.getPatientDashboard = async (req, res, next) => {
  try {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const patientId = new mongoose.Types.ObjectId(req.user.id);

    const stats = await Appointment.aggregate([
      { $match: { patientId: patientId } },
      {
        $facet: {
          upcoming: [
            { 
              $match: { 
                appointmentDate: { $gte: todayStart },
                status: { $in: ['pending', 'accepted'] }
              } 
            },
            {
              $lookup: {
                from: 'doctors',
                localField: 'doctorId',
                foreignField: '_id',
                as: 'doctor'
              }
            },
            { $unwind: '$doctor' },
            { $sort: { appointmentDate: 1, startTime: 1 } },
            {
              $project: {
                _id: 1,
                appointmentDate: 1,
                startTime: 1,
                endTime: 1,
                status: 1,
                reasonForVisit: 1,
                'doctor._id': 1,
                'doctor.clinicName': 1,
                'doctor.specialization': 1
              }
            }
          ],
          completed: [
            { $match: { status: 'completed' } },
            { $count: 'count' }
          ],
          cancelled: [
            { $match: { status: { $in: ['cancelled', 'rejected'] } } },
            { $count: 'count' }
          ]
        }
      }
    ]);

    const result = stats[0];

    res.status(200).json({
      success: true,
      data: {
        upcomingAppointments: result.upcoming || [],
        completedAppointments: result.completed[0]?.count || 0,
        cancelledAppointments: result.cancelled[0]?.count || 0
      }
    });
  } catch (error) {
    next(error);
  }
};
