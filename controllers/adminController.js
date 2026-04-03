const store = require('../data/store');

exports.getAdminDashboard = (req, res, next) => {
    try {
        res.status(200).json({
            success: true,
            data: store.getData().admin
        });
    } catch (err) {
        next(err);
    }
};
