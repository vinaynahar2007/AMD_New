const store = require('../data/store');

exports.getPatientPortal = (req, res, next) => {
    try {
        res.status(200).json({
            success: true,
            data: store.getData().patient
        });
    } catch(err) {
        next(err);
    }
};

exports.addMessage = (req, res, next) => {
    try {
        const { text, sender } = req.body;
        const newMsg = store.addChatMessage(sender || 'patient', text);
        
        res.status(201).json({
            success: true,
            message: 'Message sent',
            data: newMsg
        });
    } catch (err) {
        next(err);
    }
};
