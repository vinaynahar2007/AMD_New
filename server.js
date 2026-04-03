const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const morgan = require('morgan');

const apiRoutes = require('./routes/apiRoutes');
const { errorHandler } = require('./middlewares/errorMiddleware');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(morgan('dev')); // Audit & Logging

// Serve static frontend files
app.use(express.static(path.join(__dirname, '.')));

// API Routes
app.use('/api', apiRoutes);

// Fallback for SPA Routing (Serve index.html for unknown GETs avoiding API routes)
app.get(/.*/, (req, res, next) => {
    if (req.url.startsWith('/api/')) return next();
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Centralized Error Handling Middleware (MUST be last)
app.use(errorHandler);

/* =======================================================
   SERVER START
======================================================= */
app.listen(PORT, () => {
    console.log(`CareFlow Advanced Server running on http://localhost:${PORT}`);
    console.log('Serving API endpoints:');
    console.log(' - GET     /api/doctor/dashboard');
    console.log(' - PUT     /api/doctor/tasks/:id');
    console.log(' - GET     /api/patient/portal');
    console.log(' - POST    /api/patient/chat');
    console.log(' - GET     /api/admin/operations');
});
