const bcrypt = require('bcryptjs');

let db = {
    users: [], // users will be injected below
    doctor: {
        kpis: {
            todayPatients: 24, todayTrend: '↑ 12% vs yesterday',
            pendingFollowups: 8, followupsTrend: 'Urgent action needed for 2',
            scripts: 12, waitAvg: '14 min'
        },
        patients: [
            { id: '#P-8472', name: 'Emma Stone', time: '09:00 AM', reason: 'Annual Checkup', status: 'In Progress', statusClass: 'in-progress', dept: 'General' },
            { id: '#P-9321', name: 'John Doe', time: '09:45 AM', reason: 'Migraine Follow-up', status: 'Waiting - RM 2', statusClass: 'waiting', dept: 'Neurology' }
        ],
        tasks: [
            { id: 1, title: 'Approve Refill: Lisinopril', desc: 'Requested by R. Davis', urgent: true, completed: false },
            { id: 2, title: 'Sign off Lab Report', desc: 'Hematology panel ready', urgent: false, completed: false }
        ]
    },
    patient: {
        info: { name: 'Emma', nextAptTime: 'Tomorrow at 9:00 AM', doctorName: 'Dr. Smith' },
        prescriptions: [
            { id: 1, drug: 'Amoxicillin 500mg', detail: 'Take 1 pill every 12 hours.', icon: '💊', status: null }
        ],
        reports: [
            { id: 1, title: 'Metabolic Panel', date: 'Mar 15, 2026', status: 'Normal', statusClass: 'completed' }
        ],
        chat: [
            { id: 1, sender: 'doctor', text: 'Hi Emma, all normal!', time: 'Yesterday, 4:30 PM' }
        ]
    },
    admin: {
        kpis: { checkins: 142, capacityPercent: 75, noShowRate: '2.4%', staffActive: '18/20' },
        queues: [ { dept: 'General Practice', wait: '12m', count: 14, status: 'in-progress' } ]
    }
};

// Mock Users
const salt = bcrypt.genSaltSync(10);
db.users.push({ id: 1, email: 'doctor@careflow.com', password: bcrypt.hashSync('password', salt), role: 'doctor', name: 'Dr. Smith' });
db.users.push({ id: 2, email: 'patient@careflow.com', password: bcrypt.hashSync('password', salt), role: 'patient', name: 'Emma Stone' });
db.users.push({ id: 3, email: 'admin@careflow.com', password: bcrypt.hashSync('password', salt), role: 'admin', name: 'System Admin' });

module.exports = {
    getData: () => db,
    
    findUserByEmail: (email) => db.users.find(u => u.email === email),
    
    toggleTask: (taskId) => {
        const task = db.doctor.tasks.find(t => t.id === Number(taskId));
        if (task) { task.completed = !task.completed; return task; }
        return null;
    },

    addChatMessage: (sender, text) => {
        const newMsg = { id: db.patient.chat.length + 1, sender, text, time: 'Just now' };
        db.patient.chat.push(newMsg);
        return newMsg;
    },

    addAppointment: (patientName, dept, time) => {
        const newApt = {
            id: `#P-${Math.floor(Math.random()*9000)+1000}`,
            name: patientName,
            time: 'Just Added',
            reason: 'New Booking',
            status: 'Expected',
            statusClass: 'pending',
            dept: dept
        };
        db.doctor.patients.push(newApt);
        return newApt;
    }
};
