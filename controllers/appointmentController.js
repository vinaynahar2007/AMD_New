const store = require('../data/store');

exports.createAppointment = (req, res, next) => {
    try {
        const { patientName, dept, time } = req.body;
        
        const newApt = store.addAppointment(patientName, dept, time);
        
        res.status(201).json({
            success: true,
            message: 'Appointment created successfully',
            data: newApt
        });
    } catch (err) {
        next(err);
    }
};

exports.getAppointments = (req, res, next) => {
    try {
        // The doctor sees all appointments array for now
        res.status(200).json({
            success: true,
            data: store.getData().doctor.patients
        });
    } catch (err) {
        next(err);
    }
};

exports.updateTask = (req, res, next) => {
    try {
        const taskId = req.params.id;
        const updatedTask = store.toggleTask(taskId);
        if (updatedTask) {
            res.json({ success: true, task: updatedTask });
        } else {
            res.status(404).json({ success: false, message: 'Task not found' });
        }
    } catch (err) {
        next(err);
    }
};
