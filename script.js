/**
 * CareFlow Demo Logic
 * Handles single-page application routing, interactive elements, and API data fetching.
 */

document.addEventListener('DOMContentLoaded', () => {

    let jwtToken = null;
    
    // Auto-login for hackathon demo to seamlessly access protected routes
    async function autoLogin() {
        try {
            const res = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: 'admin@careflow.com', password: 'password' })
            });
            const data = await res.json();
            if (data.success) {
                jwtToken = data.token;
                console.log("Auto-logged in as Admin with JWT");
            }
        } catch (e) {
            console.error('Login failed', e);
        }
    }

    async function apiFetch(url, options = {}) {
        if (!options.headers) options.headers = {};
        if (jwtToken) {
            options.headers['Authorization'] = `Bearer ${jwtToken}`;
        }
        return fetch(url, options);
    }

    // --- Navigation & View Switching Logic ---
    const navItems = document.querySelectorAll('.sidebar-nav .nav-item');
    const viewPanels = document.querySelectorAll('.view-panel');
    const sidebar = document.getElementById('sidebar');
    const mobileClose = document.getElementById('mobile-close');
    const menuTrigger = document.getElementById('menu-trigger');

    // Function to switch view based on target ID
    function switchView(targetId) {
        // Hide all views
        viewPanels.forEach(panel => {
            panel.classList.remove('active');
            panel.classList.remove('fade-in'); 
            // Re-trigger animation hack
            void panel.offsetWidth; 
        });

        // Remove active class from all nav items
        navItems.forEach(nav => nav.classList.remove('active'));

        // Show target view
        const targetView = document.getElementById(targetId);
        if (targetView) {
            targetView.classList.add('active');
            targetView.classList.add('fade-in');
        }

        // Set nav item as active
        const activeNav = document.querySelector(`.nav-item[data-target="${targetId}"]`);
        if (activeNav) {
            activeNav.classList.add('active');
        }

        // Ensure page scrolls to top on view change
        document.querySelector('.main-workspace').scrollTo({ top: 0, behavior: 'smooth' });

        // On mobile, automatically close sidebar after clicking
        if (window.innerWidth <= 768) {
            sidebar.classList.remove('open');
        }

        // Attempt to fetch fresh data from Node backend
        loadDynamicData(targetId);
    }

    // --- Dynamic Data Fetching ---
    async function loadDynamicData(targetId) {
        try {
            if (targetId === 'view-doctor') {
                // Populate Table dynamically
                const tbody = document.querySelector('.data-table tbody');
                tbody.innerHTML = '<tr><td colspan="5"><div class="spinner-container"><div class="spinner"></div>Loading patients...</div></td></tr>'; 
                
                const res = await apiFetch('/api/doctor/dashboard');
                if (!res.ok) throw new Error('API not running');
                const jsonResponse = await res.json();
                const data = jsonResponse.data;
                
                tbody.innerHTML = '';
                
                if (!data.patients || data.patients.length === 0) {
                    tbody.innerHTML = '<tr><td colspan="5"><div class="empty-state"><div class="empty-icon">📂</div><p>No patients scheduled today.</p></div></td></tr>';
                }
                
                if (data.patients) {
                    data.patients.forEach(p => {
                        const row = document.createElement('tr');
                        const imgUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(p.name)}&background=random`;
                        row.innerHTML = `
                            <td>
                                <div class="table-user">
                                    <div class="avatar-sm"><img src="${imgUrl}" alt="${p.name}"></div>
                                    <div><strong>${p.name}</strong><span>ID: ${p.id}</span></div>
                                </div>
                            </td>
                            <td>${p.time}</td>
                            <td>${p.reason}</td>
                            <td><span class="badge ${p.statusClass}">${p.status}</span></td>
                            <td><button class="btn btn-sm btn-outline">Open Chart</button></td>
                        `;
                        tbody.appendChild(row);
                    });
                }
                
                // Populate Tasks dynamically
                const taskList = document.querySelector('.task-list');
                taskList.innerHTML = '';
                if (data.tasks) {
                    data.tasks.forEach(t => {
                        const div = document.createElement('div');
                        div.className = 'task-item ' + (t.urgent ? 'urgent' : '');
                        div.dataset.id = t.id;
                        const isChecked = t.completed ? 'style="background-color: var(--teal-main); border-color: var(--teal-main);"' : '';
                        if (t.completed) div.style.opacity = '0.6';
                        div.innerHTML = `
                            <div class="checkbox" ${isChecked}></div>
                            <div class="task-info">
                                <strong>${t.title}</strong>
                                <span>${t.desc}</span>
                            </div>
                            ${t.urgent ? '<span class="badge red">Urgent</span>' : ''}
                        `;
                        taskList.appendChild(div);
                    });
                }
                
                rebindTaskClicks();
            } else if (targetId === 'view-patient') {
                const res = await apiFetch('/api/patient/portal');
                if (!res.ok) throw new Error('API not running');
                const jsonResponse = await res.json();
                const data = jsonResponse.data;
                
                // Populate Prescriptions dynamically
                const rxList = document.querySelector('.rx-list');
                rxList.innerHTML = '';
                data.prescriptions.forEach(rx => {
                    const div = document.createElement('div');
                    div.className = 'rx-item';
                    let statusHtml = rx.status ? `<span class="badge ${rx.statusClass}">${rx.status}</span>` : `<button class="btn btn-sm btn-outline">Refill</button>`;
                    div.innerHTML = `
                        <div class="rx-icon">${rx.icon}</div>
                        <div class="rx-details">
                            <strong>${rx.drug}</strong>
                            <span>${rx.detail}</span>
                        </div>
                        ${statusHtml}
                    `;
                    rxList.appendChild(div);
                }); // Added missing closing bracket
                
                // Populate Chat dynamically
                const chatViewport = document.querySelector('.chat-viewport');
                if (chatViewport && data.chat) {
                    chatViewport.innerHTML = '';
                    data.chat.forEach(msg => {
                        const newMsg = document.createElement('div');
                        const isSent = msg.sender === 'patient';
                        newMsg.className = `chat-message ${isSent ? 'sent' : 'received'} fade-in`;
                        
                        let avatarHtml = '';
                        if (!isSent) {
                            avatarHtml = `<div class="avatar-sm"><img src="https://ui-avatars.com/api/?name=Dr+Smith&background=008080&color=fff" alt="Dr"></div>`;
                        }

                        newMsg.innerHTML = `
                            ${avatarHtml}
                            <div class="msg-bubble">
                                <p>${msg.text}</p>
                                <span class="time">${msg.time}</span>
                            </div>
                        `;
                        chatViewport.appendChild(newMsg);
                    });
                    chatViewport.scrollTop = chatViewport.scrollHeight;
                }
            } else if (targetId === 'view-admin') {
                const res = await apiFetch('/api/admin/operations');
                if (!res.ok) throw new Error('API not running');
                const jsonResponse = await res.json();
                const data = jsonResponse.data;

                if (data && data.kpis) {
                    const checkins = document.getElementById('adm-checkins');
                    const noshow = document.getElementById('adm-noshow');
                    const staff = document.getElementById('adm-staff');
                    const capacityText = document.getElementById('adm-capacity-text');

                    if (checkins) checkins.innerText = data.kpis.checkins;
                    if (noshow) noshow.innerText = data.kpis.noShowRate;
                    if (staff) staff.innerText = data.kpis.staffActive;
                    if (capacityText) capacityText.innerText = `${data.kpis.capacityPercent}% of daily capacity`;
                }
            }
        } catch (e) {
            console.log('Mocking via frontend static HTML. Start Express server (node server.js) to load dynamic API data.');
        }
    }

    // Attach event listeners to sidebar nav items
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = item.getAttribute('data-target');
            switchView(targetId);
        });
    });

    // --- Mobile Sidebar Toggle ---
    if (menuTrigger && sidebar && mobileClose) {
        menuTrigger.addEventListener('click', () => sidebar.classList.add('open'));
        mobileClose.addEventListener('click', () => sidebar.classList.remove('open'));
        document.querySelector('.main-workspace').addEventListener('click', (e) => {
            if (window.innerWidth <= 768 && sidebar.classList.contains('open') && !e.target.closest('.menu-trigger')) {
                sidebar.classList.remove('open');
            }
        });
    }

    // --- Initialize default view by URL hash if present ---
    autoLogin().then(() => {
        const hash = window.location.hash;
        if (hash) {
            const targetId = 'view-' + hash.substring(1);
            if (document.getElementById(targetId)) {
                switchView(targetId);
            }
        } else {
            // Init initial view API call
            switchView('view-home');
        }
    });

    // --- Interactive Mock Data Functionality ---
    
    // Quick checkbox toggling for tasks
    function rebindTaskClicks() {
        const tasks = document.querySelectorAll('.task-item');
        tasks.forEach(task => {
            // Remove old listener to avoid duplicates if re-rendering
            const newClone = task.cloneNode(true);
            task.parentNode.replaceChild(newClone, task);
            newClone.addEventListener('click', async () => {
                const cb = newClone.querySelector('.checkbox');
                const taskId = newClone.dataset.id;
                
                if (!taskId) return; // Static tasks don't have ID in HTML mock

                // Optimistic UI update
                const isCurrentlyChecked = cb.style.backgroundColor === 'var(--teal-main)' || cb.style.backgroundColor === 'rgb(0, 128, 128)';
                
                if (isCurrentlyChecked) {
                    cb.style.backgroundColor = 'transparent';
                    cb.style.borderColor = 'var(--gray-300)';
                    newClone.style.opacity = '1';
                } else {
                    cb.style.backgroundColor = 'var(--teal-main)';
                    cb.style.borderColor = 'var(--teal-main)';
                    newClone.style.opacity = '0.6';
                }

                // Send request
                try {
                    await apiFetch(`/api/doctor/tasks/${taskId}`, { method: 'PUT' });
                } catch(e) {
                    console.error("Failed to update task", e);
                }
            });
        });
    }
    
    rebindTaskClicks();

    // Quick demo for chat send
    const chatInput = document.querySelector('.chat-input input');
    const chatBtn = document.querySelector('.chat-input button');
    const chatViewport = document.querySelector('.chat-viewport');
    
    if (chatBtn && chatInput && chatViewport) {
        chatBtn.addEventListener('click', async () => {
            const txt = chatInput.value.trim();
            if (txt) {
                // Instantly update UI for snappy feel
                const newMsg = document.createElement('div');
                newMsg.className = 'chat-message sent fade-in';
                newMsg.innerHTML = `
                    <div class="msg-bubble">
                        <p>${txt}</p>
                        <span class="time">Sending...</span>
                    </div>
                `;
                chatViewport.appendChild(newMsg);
                chatInput.value = '';
                chatViewport.scrollTop = chatViewport.scrollHeight;

                // POST to backend
                try {
                    const res = await apiFetch('/api/patient/chat', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ text: txt, sender: 'patient' })
                    });
                    const result = await res.json();
                    
                    if(result.success) {
                        newMsg.querySelector('.time').innerText = result.data.time;
                    }
                } catch(e) {
                    console.error("Failed to send message", e);
                    newMsg.querySelector('.time').innerText = 'Failed to send';
                    newMsg.querySelector('.time').style.color = 'red';
                }
            }
        });
        
        chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                chatBtn.click();
            }
        });
    }

    // --- Search Bar Filtering ---
    const searchInput = document.querySelector('.search-bar input');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase();
            // Filter table rows
            document.querySelectorAll('.data-table tbody tr').forEach(row => {
                const text = row.innerText.toLowerCase();
                row.style.display = text.includes(query) ? '' : 'none';
            });
            // Filter tasks
            document.querySelectorAll('.task-item').forEach(task => {
                const text = task.innerText.toLowerCase();
                task.style.display = text.includes(query) ? '' : 'none';
            });
            // Filter timeline
            document.querySelectorAll('.timeline-item').forEach(item => {
                const text = item.innerText.toLowerCase();
                item.style.display = text.includes(query) ? '' : 'none';
            });
        });
    }

    // --- Theme Toggle ---
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const root = document.documentElement;
            if (root.getAttribute('data-theme') === 'dark') {
                root.removeAttribute('data-theme');
            } else {
                root.setAttribute('data-theme', 'dark');
            }
        });
    }

    // --- Booking Modal Logic ---
    const modal = document.getElementById('booking-modal');
    const openModalBtns = document.querySelectorAll('.page-header .btn-primary');
    const closeModalBtn = document.getElementById('close-booking');
    const bookingForm = document.getElementById('booking-form');

    if (modal && bookingForm) {
        // Open action
        openModalBtns.forEach(btn => {
            if (btn.innerText.includes('New Appointment') || btn.innerText.includes('Book New Visit')) {
                btn.addEventListener('click', () => {
                    modal.classList.add('active');
                });
            }
        });

        // Close actions
        closeModalBtn.addEventListener('click', () => modal.classList.remove('active'));
        modal.addEventListener('click', (e) => {
            if (e.target === modal) modal.classList.remove('active');
        });

        // Submit Validation
        bookingForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            let isValid = true;
            const name = document.getElementById('b-name');
            const dept = document.getElementById('b-dept');
            const time = document.getElementById('b-time');
            
            // Hide errors
            document.querySelectorAll('.form-error').forEach(el => el.style.display = 'none');
            
            if (!name.value.trim()) {
                document.getElementById('err-name').style.display = 'block';
                isValid = false;
            }
            if (!dept.value) {
                document.getElementById('err-dept').style.display = 'block';
                isValid = false;
            }
            if (!time.value) {
                document.getElementById('err-time').style.display = 'block';
                isValid = false;
            }
            
            if (isValid) {
                // Submit to secure API
                apiFetch('/api/appointments', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        patientName: name.value.trim(),
                        dept: dept.value,
                        time: time.value
                    })
                }).then(r => r.json()).then(data => {
                    if (data.success) {
                        const btn = bookingForm.querySelector('button[type="submit"]');
                        const originalText = btn.innerText;
                        btn.innerText = 'Booking Confirmed!';
                        btn.style.backgroundColor = 'var(--green-tag-text)';
                        btn.style.color = 'var(--green-tag)';
                        btn.style.borderColor = 'var(--green-tag-text)';
                        
                        setTimeout(() => {
                            modal.classList.remove('active');
                            bookingForm.reset();
                            btn.innerText = originalText;
                            btn.style.backgroundColor = '';
                            btn.style.color = '';
                            btn.style.borderColor = '';
                            // Refresh dashboard
                            loadDynamicData('view-doctor');
                        }, 1500);
                    }
                }).catch(err => console.error('Booking failed', err));
            }
        });
    }

});
