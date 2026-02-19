// Hospital Management System - Main JavaScript File

// Initialize data structures
let patients = [];
let doctors = [];
let appointments = [];
let invoices = [];
let expenses = [];
let payments = [];

// Load data from localStorage on page load
document.addEventListener('DOMContentLoaded', function () {
    // Check Authentication
    if (!Auth.check()) return;

    const path = window.location.pathname;
    const isLoginPage = path.includes('login.html') || path.endsWith('/login');

    if (isLoginPage) {
        setupLoginListeners();
    } else {
        loadData();
        initializeApp();
        setupEventListeners();
        updateDashboard();
    }
});

function setupLoginListeners() {
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const btn = e.target.querySelector('button');
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;

            Utils.setLoading(btn, true, 'Sign In');

            // Simulate Network Delay
            setTimeout(() => {
                if (Auth.login(email, password)) {
                    showToast('Login successful! Redirecting...', 'success');
                    setTimeout(() => window.location.href = 'index.html', 1000);
                } else {
                    showToast('Invalid email or password.', 'error');
                    Utils.setLoading(btn, false, 'Sign In');
                }
            }, 800);
        });
    }
}


// Professional Utilities & Validators
const Utils = {
    setLoading(btn, isLoading, originalText = 'Save') {
        if (!btn) return;
        if (isLoading) {
            btn.dataset.originalText = btn.textContent;
            btn.disabled = true;
            btn.innerHTML = '<span class="spinner-border"></span> Saving...';
        } else {
            btn.disabled = false;
            btn.textContent = btn.dataset.originalText || originalText;
        }
    },

    generateId(array) {
        return array.length > 0 ? Math.max(...array.map(i => i.id)) + 1 : 1;
    }
};

const Validators = {
    email: (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),
    phone: (phone) => /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/.test(phone),
    required: (value) => value !== null && value !== undefined && value.trim() !== ''
};

// Authentication System
const Auth = {
    check() {
        const path = window.location.pathname;
        const isLoginPage = path.includes('login.html') || path.endsWith('/login');
        const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';

        if (!isLoggedIn) {
            if (!isLoginPage) {
                window.location.href = 'login.html';
                return false;
            }
        } else {
            // Logged in
            if (isLoginPage) {
                window.location.href = 'index.html';
                return false;
            }
        }

        return true;
    },

    login(email, password) {
        // Demo Credentials
        if ((email === 'admin@hospital.com' || email === 'admin') && password === 'admin123') {
            localStorage.setItem('isLoggedIn', 'true');
            localStorage.setItem('userEmail', email);
            return true;
        }
        return false;
    },

    logout() {
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('userEmail');
        window.location.href = 'login.html';
    }
};

// Toast Notification System
function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    // Icon based on type
    let icon = '✅';
    if (type === 'error') icon = '❌';
    if (type === 'warning') icon = '⚠️';
    if (type === 'info') icon = 'ℹ️';

    toast.innerHTML = `
        <div class="toast-icon">${icon}</div>
        <div class="toast-content">
            <div class="toast-title">${type.charAt(0).toUpperCase() + type.slice(1)}</div>
            <div class="toast-message">${message}</div>
        </div>
    `;

    container.appendChild(toast);

    // Remove toast after 3 seconds
    setTimeout(() => {
        toast.style.animation = 'slideInRight 0.3s cubic-bezier(0.16, 1, 0.3, 1) reverse forwards';
        setTimeout(() => {
            if (toast.parentNode) toast.remove();
        }, 300);
    }, 3000);
}

// Load data from localStorage or initialize with sample data
function loadData() {
    const savedPatients = localStorage.getItem('patients');
    const savedDoctors = localStorage.getItem('doctors');
    const savedAppointments = localStorage.getItem('appointments');

    if (savedPatients) {
        patients = JSON.parse(savedPatients);
    } else {
        // Initialize with sample patients
        patients = [
            { id: 1, name: 'John Doe', age: 45, gender: 'Male', contact: '+1 234-567-8901', email: 'john.doe@email.com', blood: 'A+', address: '123 Main St, City, State' },
            { id: 2, name: 'Jane Smith', age: 32, gender: 'Female', contact: '+1 234-567-8902', email: 'jane.smith@email.com', blood: 'B+', address: '456 Oak Ave, City, State' },
            { id: 3, name: 'Robert Johnson', age: 58, gender: 'Male', contact: '+1 234-567-8903', email: 'robert.j@email.com', blood: 'O+', address: '789 Pine Rd, City, State' },
            { id: 4, name: 'Emily Davis', age: 28, gender: 'Female', contact: '+1 234-567-8904', email: 'emily.d@email.com', blood: 'AB+', address: '321 Elm St, City, State' },
            { id: 5, name: 'Michael Brown', age: 51, gender: 'Male', contact: '+1 234-567-8905', email: 'michael.b@email.com', blood: 'A-', address: '654 Maple Dr, City, State' }
        ];
        saveData();
    }

    if (savedDoctors) {
        doctors = JSON.parse(savedDoctors);
    } else {
        // Initialize with sample doctors
        doctors = [
            { id: 1, name: 'Dr. Sarah Wilson', specialization: 'Cardiology', contact: '+1 234-111-2222', email: 'dr.wilson@hospital.com', experience: 15, qualification: 'MD, Cardiology' },
            { id: 2, name: 'Dr. James Miller', specialization: 'Neurology', contact: '+1 234-111-3333', email: 'dr.miller@hospital.com', experience: 12, qualification: 'MD, Neurology' },
            { id: 3, name: 'Dr. Lisa Anderson', specialization: 'Pediatrics', contact: '+1 234-111-4444', email: 'dr.anderson@hospital.com', experience: 10, qualification: 'MD, Pediatrics' },
            { id: 4, name: 'Dr. David Martinez', specialization: 'Orthopedics', contact: '+1 234-111-5555', email: 'dr.martinez@hospital.com', experience: 18, qualification: 'MD, Orthopedics' },
            { id: 5, name: 'Dr. Jennifer Lee', specialization: 'Dermatology', contact: '+1 234-111-6666', email: 'dr.lee@hospital.com', experience: 8, qualification: 'MD, Dermatology' }
        ];
        saveData();
    }

    if (savedAppointments) {
        appointments = JSON.parse(savedAppointments);
    } else {
        // Initialize with sample appointments
        const today = new Date().toISOString().split('T')[0];
        appointments = [
            { id: 1, patientId: 1, doctorId: 1, date: today, time: '09:00', status: 'Confirmed', notes: 'Regular checkup' },
            { id: 2, patientId: 2, doctorId: 3, date: today, time: '10:30', status: 'Pending', notes: 'Follow-up visit' },
            { id: 3, patientId: 3, doctorId: 2, date: today, time: '14:00', status: 'Confirmed', notes: 'Consultation' },
            { id: 4, patientId: 4, doctorId: 5, date: today, time: '11:15', status: 'Completed', notes: 'Skin treatment' },
            { id: 5, patientId: 5, doctorId: 4, date: today, time: '15:30', status: 'Pending', notes: 'X-ray review' }
        ];
        saveData();
    }

    // Load billing data
    const savedInvoices = localStorage.getItem('invoices');
    const savedExpenses = localStorage.getItem('expenses');
    const savedPayments = localStorage.getItem('payments');

    const today = new Date();
    const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, today.getDate()).toISOString().split('T')[0];
    const currentMonth = today.toISOString().split('T')[0];

    if (savedInvoices && JSON.parse(savedInvoices).length > 0) {
        invoices = JSON.parse(savedInvoices);
    } else {
        invoices = [
            { id: 1, patientId: 1, service: 'Cardiology Consultation', amount: 250.00, date: lastMonth, status: 'Paid' },
            { id: 2, patientId: 2, service: 'Pediatric Checkup', amount: 150.00, date: currentMonth, status: 'Pending' },
            { id: 3, patientId: 3, service: 'Neurology Treatment', amount: 400.00, date: currentMonth, status: 'Paid' },
            { id: 4, patientId: 4, service: 'General Surgery', amount: 1200.00, date: currentMonth, status: 'Paid' },
            { id: 5, patientId: 5, service: 'Laboratory Tests', amount: 180.00, date: currentMonth, status: 'Pending' }
        ];
        saveData();
    }

    if (savedExpenses && JSON.parse(savedExpenses).length > 0) {
        expenses = JSON.parse(savedExpenses);
    } else {
        expenses = [
            { id: 1, category: 'Medical Supplies', description: 'Surgical equipment', amount: 500.00, date: lastMonth },
            { id: 2, category: 'Utilities', description: 'Monthly electricity bill', amount: 120.00, date: currentMonth },
            { id: 3, category: 'Salaries', description: 'Staff salaries', amount: 1500.00, date: currentMonth },
            { id: 4, category: 'Maintenance', description: 'Facility cleaning', amount: 300.00, date: currentMonth }
        ];
        saveData();
    }

    if (savedPayments && JSON.parse(savedPayments).length > 0) {
        payments = JSON.parse(savedPayments);
    } else {
        payments = [
            { id: 1, invoiceId: 1, patientId: 1, amount: 250.00, method: 'Credit Card', date: lastMonth, status: 'Completed' },
            { id: 2, invoiceId: 3, patientId: 3, amount: 400.00, method: 'Cash', date: currentMonth, status: 'Completed' },
            { id: 3, invoiceId: 4, patientId: 4, amount: 1200.00, date: currentMonth, status: 'Completed' }
        ];
        saveData();
    }
}

// Save data to localStorage
function saveData() {
    localStorage.setItem('patients', JSON.stringify(patients));
    localStorage.setItem('doctors', JSON.stringify(doctors));
    localStorage.setItem('appointments', JSON.stringify(appointments));
    localStorage.setItem('invoices', JSON.stringify(invoices));
    localStorage.setItem('expenses', JSON.stringify(expenses));
    localStorage.setItem('payments', JSON.stringify(payments));
}

// Initialize app
function initializeApp() {
    renderPatientsTable();
    renderDoctorsGrid();
    renderAppointmentsTable();
    renderCharts();
    renderInvoicesTable();
    renderExpensesTable();
    renderPaymentsTable();
    updateBillingStats();
}

// Setup event listeners
function setupEventListeners() {
    // Navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', function () {
            const page = this.dataset.page;
            navigateTo(page);
        });
    });

    // Sidebar Toggle (Sliding Functionality)
    const sidebarToggle = document.getElementById('sidebar-toggle');
    const sidebar = document.querySelector('.sidebar');
    const mainContent = document.querySelector('.main-content');

    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', () => {
            if (window.innerWidth <= 768) {
                sidebar.classList.toggle('active');
            } else {
                sidebar.classList.toggle('collapsed');
                mainContent.classList.toggle('expanded');
            }
        });
    }

    // Close sidebar on mobile when a nav item is clicked
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', () => {
            if (window.innerWidth <= 768) {
                sidebar.classList.remove('active');
            }
        });
    });

    // Logout
    const logoutBtn = document.getElementById('sidebar-logout');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            if (confirm('Are you sure you want to logout?')) {
                Auth.logout();
            }
        });
    }

    // User profile navigation
    document.getElementById('user-profile-btn').addEventListener('click', () => {
        navigateTo('profile');
    });

    // Notification button
    document.querySelector('.btn-notification').addEventListener('click', () => {
        const pendingAppts = appointments.filter(a => a.status === 'Pending').length;
        const pendingInvoices = invoices.filter(i => i.status === 'Pending').length;

        if (pendingAppts > 0 || pendingInvoices > 0) {
            showToast(`You have ${pendingAppts} pending appointments and ${pendingInvoices} unpaid invoices.`, 'info');
        } else {
            showToast('No new notifications.', 'info');
        }
    });

    // Patient modal
    document.getElementById('add-patient-btn').addEventListener('click', () => openPatientModal());
    document.querySelector('#patient-modal .modal-close').addEventListener('click', () => closeModal('patient-modal'));
    document.querySelector('#patient-modal .modal-cancel').addEventListener('click', () => closeModal('patient-modal'));
    document.getElementById('patient-form').addEventListener('submit', handlePatientSubmit);

    // Appointment modal
    document.getElementById('add-appointment-btn').addEventListener('click', () => openAppointmentModal());
    document.querySelector('#appointment-modal .modal-close').addEventListener('click', () => closeModal('appointment-modal'));
    document.querySelector('#appointment-modal .modal-cancel').addEventListener('click', () => closeModal('appointment-modal'));
    document.getElementById('appointment-form').addEventListener('submit', handleAppointmentSubmit);

    // Doctor modal
    document.getElementById('add-doctor-btn').addEventListener('click', () => openDoctorModal());
    document.querySelector('#doctor-modal .modal-close').addEventListener('click', () => closeModal('doctor-modal'));
    document.querySelector('#doctor-modal .modal-cancel').addEventListener('click', () => closeModal('doctor-modal'));
    document.getElementById('doctor-form').addEventListener('submit', handleDoctorSubmit);

    // Settings
    document.getElementById('save-settings-btn').addEventListener('click', saveSettings);
    document.getElementById('export-data-btn').addEventListener('click', exportData);
    document.getElementById('reset-data-btn').addEventListener('click', resetData);

    // Profile
    document.getElementById('save-profile-btn').addEventListener('click', saveProfile);
    document.getElementById('change-password-btn').addEventListener('click', changePassword);

    // Reports
    document.getElementById('generate-report-btn').addEventListener('click', generateReport);
    document.getElementById('download-pdf-btn').addEventListener('click', downloadPDF);

    // Billing
    document.querySelectorAll('.billing-tab').forEach(tab => {
        tab.addEventListener('click', function () {
            switchBillingTab(this.dataset.tab);
        });
    });
    document.getElementById('add-invoice-btn').addEventListener('click', () => openInvoiceModal());
    document.getElementById('add-expense-btn').addEventListener('click', () => openExpenseModal());
    document.getElementById('download-billing-report-btn').addEventListener('click', downloadBillingReport);
    document.querySelector('#invoice-modal .modal-close').addEventListener('click', () => closeModal('invoice-modal'));
    document.querySelector('#invoice-modal .modal-cancel').addEventListener('click', () => closeModal('invoice-modal'));
    document.querySelector('#expense-modal .modal-close').addEventListener('click', () => closeModal('expense-modal'));
    document.querySelector('#expense-modal .modal-cancel').addEventListener('click', () => closeModal('expense-modal'));
    document.getElementById('invoice-form').addEventListener('submit', handleInvoiceSubmit);
    document.getElementById('expense-form').addEventListener('submit', handleExpenseSubmit);




    // Search Functionality
    document.getElementById('patient-search').addEventListener('input', (e) => renderPatientsTable(e.target.value));
    document.getElementById('doctor-search').addEventListener('input', (e) => renderDoctorsGrid(e.target.value));
    document.getElementById('appointment-search').addEventListener('input', (e) => renderAppointmentsTable(e.target.value));
    document.getElementById('invoice-search').addEventListener('input', (e) => renderInvoicesTable(e.target.value));

    // Close modal on outside click
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', function (e) {
            if (e.target === this) {
                this.classList.remove('active');
            }
        });
    });
}

// Navigation
function navigateTo(page) {
    // Update nav items
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
        if (item.dataset.page === page) {
            item.classList.add('active');
        }
    });

    // Update pages
    document.querySelectorAll('.page').forEach(p => {
        p.classList.remove('active');
    });
    document.getElementById(`${page}-page`).classList.add('active');

    // Update data based on page
    if (page === 'dashboard') {
        updateDashboard();
    } else if (page === 'analytics') {
        renderAnalyticsCharts();
    }
}

// Dashboard functions
function updateDashboard() {
    // Update statistics
    document.getElementById('total-patients').textContent = patients.length;
    document.getElementById('total-doctors').textContent = doctors.length;

    const today = new Date().toISOString().split('T')[0];
    const todayAppointments = appointments.filter(apt => apt.date === today);
    document.getElementById('today-appointments').textContent = todayAppointments.length;

    const pendingAppointments = appointments.filter(apt => apt.status === 'Pending');
    document.getElementById('pending-appointments').textContent = pendingAppointments.length;

    // Render recent appointments
    renderRecentAppointments();

    // Refresh charts on dashboard
    renderCharts();
}

function renderRecentAppointments() {
    const container = document.getElementById('recent-appointments');
    const recentAppts = appointments.slice(-5).reverse();

    container.innerHTML = recentAppts.map(apt => {
        const patient = patients.find(p => p.id === apt.patientId);
        const doctor = doctors.find(d => d.id === apt.doctorId);

        return `
            <div class="appointment-item">
                <div class="appointment-info">
                    <h4>${patient ? patient.name : 'Unknown'}</h4>
                    <p>Dr. ${doctor ? doctor.name : 'Unknown'} - ${apt.date} at ${apt.time}</p>
                </div>
                <span class="status-badge status-${apt.status.toLowerCase()}">${apt.status}</span>
            </div>
        `;
    }).join('');
}

// Patients functions
function renderPatientsTable(searchTerm = '') {
    const tbody = document.querySelector('#patients-table tbody');
    const filteredPatients = patients.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.contact.includes(searchTerm) ||
        p.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (filteredPatients.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center">No patients found</td></tr>';
        return;
    }

    tbody.innerHTML = filteredPatients.map(patient => `
        <tr>
            <td data-label="ID">${patient.id}</td>
            <td data-label="Name">${patient.name}</td>
            <td data-label="Age">${patient.age}</td>
            <td data-label="Gender">${patient.gender}</td>
            <td data-label="Contact">${patient.contact}</td>
            <td data-label="Blood Group">${patient.blood}</td>
            <td data-label="Actions">
                <button class="btn-small btn-secondary" onclick="viewPatientHistory(${patient.id})" title="View History">📜</button>
                <button class="btn-small btn-edit" onclick="editPatient(${patient.id})">Edit</button>
                <button class="btn-small btn-delete" onclick="deletePatient(${patient.id})">Delete</button>
            </td>
        </tr>
    `).join('');
}

// Patient History Function
window.viewPatientHistory = function (patientId) {
    const patient = patients.find(p => p.id === patientId);
    if (!patient) return;

    const modal = document.getElementById('history-modal');
    const infoContainer = document.getElementById('history-patient-info');
    const timelineContainer = document.getElementById('history-timeline');
    const modalTitle = document.getElementById('history-modal-title');

    modalTitle.textContent = `Patient History: ${patient.name}`;

    // Populate Info
    infoContainer.innerHTML = `
        <div class="info-group">
            <label>Name</label>
            <p>${patient.name}</p>
        </div>
            <div class="info-group">
            <label>ID</label>
            <p>#${patient.id}</p>
        </div>
        <div class="info-group">
            <label>Age/Gender</label>
            <p>${patient.age} / ${patient.gender}</p>
        </div>
        <div class="info-group">
            <label>Blood Type</label>
            <p>${patient.blood}</p>
        </div>
        <div class="info-group">
            <label>Contact</label>
            <p>${patient.contact}</p>
        </div>
    `;

    // Populate Timeline
    const patientAppts = appointments.filter(a => a.patientId === patientId).sort((a, b) => new Date(b.date) - new Date(a.date));

    if (patientAppts.length === 0) {
        timelineContainer.innerHTML = '<p class="text-center text-muted">No appointment history found.</p>';
    } else {
        timelineContainer.innerHTML = patientAppts.map(apt => {
            const doctor = doctors.find(d => d.id === apt.doctorId);
            const prescriptionHtml = apt.prescription ? `
                <div class="prescription-box">
                    <h6>💊 Rx Prescription</h6>
                    <p>${apt.prescription}</p>
                </div>
            ` : '';

            return `
            <div class="timeline-item">
                <div class="timeline-date">${new Date(apt.date).toLocaleDateString()} - ${apt.time}</div>
                <div class="timeline-content">
                    <h5>Dr. ${doctor ? doctor.name : 'Unknown'} <span class="status-badge status-${apt.status.toLowerCase()}">${apt.status}</span></h5>
                    <p><strong>Notes:</strong> ${apt.notes || 'No notes'}</p>
                    ${prescriptionHtml}
                </div>
            </div>
            `;
        }).join('');
    }

    modal.classList.add('active');
};

// Close History Modal Logic (Initialize once)
document.addEventListener('DOMContentLoaded', () => {
    const historyModal = document.getElementById('history-modal');
    if (historyModal) {
        const closeBtns = historyModal.querySelectorAll('.modal-close, .modal-close-btn');
        closeBtns.forEach(el => {
            el.addEventListener('click', () => historyModal.classList.remove('active'));
        });
        historyModal.addEventListener('click', (e) => {
            if (e.target === historyModal) historyModal.classList.remove('active');
        });
    }
});

function openPatientModal(patientId = null) {
    const modal = document.getElementById('patient-modal');
    const form = document.getElementById('patient-form');
    const title = document.getElementById('patient-modal-title');

    form.reset();

    if (patientId) {
        const patient = patients.find(p => p.id === patientId);
        if (patient) {
            title.textContent = 'Edit Patient';
            document.getElementById('patient-id').value = patient.id;
            document.getElementById('patient-name').value = patient.name;
            document.getElementById('patient-age').value = patient.age;
            document.getElementById('patient-gender').value = patient.gender;
            document.getElementById('patient-blood').value = patient.blood;
            document.getElementById('patient-contact').value = patient.contact;
            document.getElementById('patient-email').value = patient.email;
            document.getElementById('patient-address').value = patient.address;
        }
    } else {
        title.textContent = 'Add Patient';
        document.getElementById('patient-id').value = '';
    }

    modal.classList.add('active');
}

async function handlePatientSubmit(e) {
    e.preventDefault();
    const btn = e.target.querySelector('button[type="submit"]'); // Use type="submit" for broader compatibility if class missing
    Utils.setLoading(btn, true);

    // Simulate network delay for realistic feel
    await new Promise(r => setTimeout(r, 600));

    const patientId = document.getElementById('patient-id').value;
    const email = document.getElementById('patient-email').value;
    const contact = document.getElementById('patient-contact').value;

    // Professional Validation
    if (!Validators.email(email)) {
        showToast('Please enter a valid email address.', 'error');
        Utils.setLoading(btn, false);
        return;
    }
    // Basic phone length check as fallback if regex is too strict for international
    if (contact.length < 10) {
        showToast('Please enter a valid phone number.', 'error');
        Utils.setLoading(btn, false);
        return;
    }

    const patientData = {
        name: document.getElementById('patient-name').value,
        age: parseInt(document.getElementById('patient-age').value),
        gender: document.getElementById('patient-gender').value,
        blood: document.getElementById('patient-blood').value,
        contact: contact,
        email: email,
        address: document.getElementById('patient-address').value
    };

    try {
        if (patientId) {
            const index = patients.findIndex(p => p.id === parseInt(patientId));
            if (index !== -1) patients[index] = { ...patients[index], ...patientData };
        } else {
            patients.push({ id: Utils.generateId(patients), ...patientData });
        }

        saveData();
        renderPatientsTable();
        closeModal('patient-modal');
        updateDashboard();
        showToast('Patient record saved successfully.', 'success');
    } catch (error) {
        console.error(error);
        showToast('An error occurred while saving.', 'error');
    } finally {
        Utils.setLoading(btn, false);
    }
}

function editPatient(id) {
    openPatientModal(id);
}

function deletePatient(id) {
    if (confirm('Are you sure you want to delete this patient?')) {
        patients = patients.filter(p => p.id !== id);
        saveData();
        renderPatientsTable();
        updateDashboard();
        showToast('Patient deleted successfully', 'success');
    }
}

// Doctors functions
function renderDoctorsGrid(searchTerm = '') {
    const grid = document.getElementById('doctors-grid');
    const filteredDoctors = doctors.filter(d =>
        d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.specialization.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.qualification.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (filteredDoctors.length === 0) {
        grid.innerHTML = '<p class="text-center" style="grid-column: 1/-1; padding: 2rem;">No doctors found matching your search.</p>';
        return;
    }

    grid.innerHTML = filteredDoctors.map(doctor => `
        <div class="doctor-card">
            <div class="doctor-avatar">👨‍⚕️</div>
            <h3>${doctor.name}</h3>
            <p class="specialization">${doctor.specialization}</p>
            <div class="info-item">📞 ${doctor.contact}</div>
            <div class="info-item">✉️ ${doctor.email}</div>
            <div class="info-item">🎓 ${doctor.qualification}</div>
            <div class="info-item">⏱️ ${doctor.experience} years experience</div>
            <div class="actions">
                <button class="btn-small btn-edit" onclick="editDoctor(${doctor.id})">Edit</button>
                <button class="btn-small btn-delete" onclick="deleteDoctor(${doctor.id})">Delete</button>
            </div>
        </div>
    `).join('');
}

function openDoctorModal(doctorId = null) {
    const modal = document.getElementById('doctor-modal');
    const form = document.getElementById('doctor-form');
    const title = document.getElementById('doctor-modal-title');

    form.reset();

    if (doctorId) {
        const doctor = doctors.find(d => d.id === doctorId);
        if (doctor) {
            title.textContent = 'Edit Doctor';
            document.getElementById('doctor-id').value = doctor.id;
            document.getElementById('doctor-name').value = doctor.name;
            document.getElementById('doctor-specialization').value = doctor.specialization;
            document.getElementById('doctor-contact').value = doctor.contact;
            document.getElementById('doctor-email').value = doctor.email;
            document.getElementById('doctor-experience').value = doctor.experience;
            document.getElementById('doctor-qualification').value = doctor.qualification;
        }
    } else {
        title.textContent = 'Add Doctor';
        document.getElementById('doctor-id').value = '';
    }

    modal.classList.add('active');
}

async function handleDoctorSubmit(e) {
    e.preventDefault();
    const btn = e.target.querySelector('button[type="submit"]');
    Utils.setLoading(btn, true);

    await new Promise(r => setTimeout(r, 600));

    const doctorId = document.getElementById('doctor-id').value;
    const email = document.getElementById('doctor-email').value;
    const contact = document.getElementById('doctor-contact').value;

    if (!Validators.email(email)) {
        showToast('Please enter a valid email address.', 'error');
        Utils.setLoading(btn, false);
        return;
    }

    const doctorData = {
        name: document.getElementById('doctor-name').value,
        specialization: document.getElementById('doctor-specialization').value,
        contact: contact,
        email: email,
        experience: parseInt(document.getElementById('doctor-experience').value),
        qualification: document.getElementById('doctor-qualification').value
    };

    try {
        if (doctorId) {
            const index = doctors.findIndex(d => d.id === parseInt(doctorId));
            if (index !== -1) doctors[index] = { ...doctors[index], ...doctorData };
        } else {
            doctors.push({ id: Utils.generateId(doctors), ...doctorData });
        }

        saveData();
        renderDoctorsGrid();
        closeModal('doctor-modal');
        updateDashboard();
        showToast('Doctor record saved successfully.', 'success');
    } catch (error) {
        showToast('An error occurred.', 'error');
    } finally {
        Utils.setLoading(btn, false);
    }
}

function editDoctor(id) {
    openDoctorModal(id);
}

function deleteDoctor(id) {
    if (confirm('Are you sure you want to delete this doctor?')) {
        doctors = doctors.filter(d => d.id !== id);
        saveData();
        renderDoctorsGrid();
        updateDashboard();
        showToast('Doctor deleted successfully', 'success');
    }
}

// Appointments functions
function renderAppointmentsTable(searchTerm = '') {
    const tbody = document.querySelector('#appointments-table tbody');

    const filteredAppointments = appointments.filter(apt => {
        const patient = patients.find(p => p.id === apt.patientId);
        const doctor = doctors.find(d => d.id === apt.doctorId);
        const patientName = patient ? patient.name.toLowerCase() : '';
        const doctorName = doctor ? doctor.name.toLowerCase() : '';
        const term = searchTerm.toLowerCase();

        return patientName.includes(term) || doctorName.includes(term) || apt.status.toLowerCase().includes(term);
    });

    if (filteredAppointments.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center">No appointments found</td></tr>';
        return;
    }

    tbody.innerHTML = filteredAppointments.map(apt => {
        const patient = patients.find(p => p.id === apt.patientId);
        const doctor = doctors.find(d => d.id === apt.doctorId);

        return `
            <tr>
                <td data-label="ID">${apt.id}</td>
                <td data-label="Patient">${patient ? patient.name : 'Unknown'}</td>
                <td data-label="Doctor">${doctor ? doctor.name : 'Unknown'}</td>
                <td data-label="Date">${apt.date}</td>
                <td data-label="Time">${apt.time}</td>
                <td data-label="Status"><span class="status-badge status-${apt.status.toLowerCase()}">${apt.status}</span></td>
                <td data-label="Actions">
                    <button class="btn-small btn-edit" onclick="editAppointment(${apt.id})">Edit</button>
                    <button class="btn-small btn-delete" onclick="deleteAppointment(${apt.id})">Delete</button>
                </td>
            </tr>
        `;
    }).join('');
}

function openAppointmentModal(appointmentId = null) {
    const modal = document.getElementById('appointment-modal');
    const form = document.getElementById('appointment-form');
    const title = document.getElementById('appointment-modal-title');

    form.reset();

    // Populate patient dropdown
    const patientSelect = document.getElementById('appointment-patient');
    patientSelect.innerHTML = '<option value="">Select Patient</option>' +
        patients.map(p => `<option value="${p.id}">${p.name}</option>`).join('');

    // Populate doctor dropdown
    const doctorSelect = document.getElementById('appointment-doctor');
    doctorSelect.innerHTML = '<option value="">Select Doctor</option>' +
        doctors.map(d => `<option value="${d.id}">${d.name} - ${d.specialization}</option>`).join('');

    if (appointmentId) {
        const apt = appointments.find(a => a.id === appointmentId);
        if (apt) {
            title.textContent = 'Edit Appointment';
            document.getElementById('appointment-id').value = apt.id;
            document.getElementById('appointment-patient').value = apt.patientId;
            document.getElementById('appointment-doctor').value = apt.doctorId;
            document.getElementById('appointment-date').value = apt.date;
            document.getElementById('appointment-time').value = apt.time;
            document.getElementById('appointment-status').value = apt.status;
            document.getElementById('appointment-notes').value = apt.notes;
            document.getElementById('appointment-prescription').value = apt.prescription || '';
        }
    } else {
        title.textContent = 'Book Appointment';
        document.getElementById('appointment-id').value = '';
        // Set default date to today
        document.getElementById('appointment-date').value = new Date().toISOString().split('T')[0];
        document.getElementById('appointment-prescription').value = '';
    }

    modal.classList.add('active');
}

async function handleAppointmentSubmit(e) {
    e.preventDefault();
    const btn = e.target.querySelector('button[type="submit"]');
    Utils.setLoading(btn, true);

    await new Promise(r => setTimeout(r, 600));

    const appointmentId = document.getElementById('appointment-id').value;
    const doctorId = parseInt(document.getElementById('appointment-doctor').value);
    const date = document.getElementById('appointment-date').value;
    const time = document.getElementById('appointment-time').value;

    // Professional Conflict Detection
    // Check if doctor already has an appointment at this date & time (excluding current appointment being edited)
    const conflict = appointments.find(a =>
        a.doctorId === doctorId &&
        a.date === date &&
        a.time === time &&
        a.status !== 'Cancelled' &&
        a.id !== parseInt(appointmentId || -1)
    );

    if (conflict) {
        showToast('Conflict Detected: Doctor is unavailable at this time.', 'error');
        Utils.setLoading(btn, false);
        return;
    }

    const appointmentData = {
        patientId: parseInt(document.getElementById('appointment-patient').value),
        doctorId: doctorId,
        date: date,
        time: time,
        status: document.getElementById('appointment-status').value,
        notes: document.getElementById('appointment-notes').value,
        prescription: document.getElementById('appointment-prescription').value
    };

    try {
        if (appointmentId) {
            const index = appointments.findIndex(a => a.id === parseInt(appointmentId));
            if (index !== -1) appointments[index] = { ...appointments[index], ...appointmentData };
        } else {
            appointments.push({ id: Utils.generateId(appointments), ...appointmentData });
        }

        saveData();
        renderAppointmentsTable();
        closeModal('appointment-modal');
        updateDashboard();
        showToast('Appointment scheduled successfully.', 'success');
    } catch (error) {
        showToast('Failed to schedule appointment.', 'error');
    } finally {
        Utils.setLoading(btn, false);
    }
}

function editAppointment(id) {
    openAppointmentModal(id);
}

function deleteAppointment(id) {
    if (confirm('Are you sure you want to delete this appointment?')) {
        appointments = appointments.filter(a => a.id !== id);
        saveData();
        renderAppointmentsTable();
        updateDashboard();
        showToast('Appointment deleted successfully', 'success');
    }
}

// Modal functions
function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

// Charts
let patientChart, monthlyChart, departmentChart;

function renderCharts() {
    renderPatientChart();
    renderMonthlyChart();
    renderDepartmentChart();
}


function renderPatientChart() {
    const ctx = document.getElementById('patientChart');
    if (!ctx) return;

    if (patientChart) {
        patientChart.destroy();
    }

    // Generate data for last 7 days
    const labels = [];
    const data = [];

    // Get last 7 days including today
    for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const dateStr = d.toISOString().split('T')[0];
        const displayStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

        labels.push(displayStr);

        // Count appointments for this day
        const count = appointments.filter(a => a.date === dateStr).length;
        data.push(count);
    }

    patientChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Appointments',
                data: data,
                borderColor: '#9083D5',
                backgroundColor: 'rgba(144, 131, 213, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: function (context) {
                            return `Appointments: ${context.parsed.y}`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1
                    }
                }
            }
        }
    });
}

function renderAnalyticsCharts() {
    renderMonthlyChart();
    renderDepartmentChart();
}

function renderMonthlyChart() {
    const ctx = document.getElementById('monthlyChart');
    if (!ctx) return;

    if (monthlyChart) {
        monthlyChart.destroy();
    }

    const months = [];
    const data = [];
    const now = new Date();

    for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const monthName = d.toLocaleString('en-US', { month: 'short' });
        const monthNum = d.getMonth();
        const yearNum = d.getFullYear();

        months.push(monthName);

        // Count appointments for this specific month/year
        const count = appointments.filter(a => {
            const ad = new Date(a.date);
            return ad.getMonth() === monthNum && ad.getFullYear() === yearNum;
        }).length;

        data.push(count);
    }

    monthlyChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: months,
            datasets: [{
                label: 'Appointments',
                data: data,
                backgroundColor: '#9083D5'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: false
                }
            }
        }
    });
}

function renderDepartmentChart() {
    const ctx = document.getElementById('departmentChart');
    if (!ctx) return;

    if (departmentChart) {
        departmentChart.destroy();
    }

    const departments = doctors.reduce((acc, doctor) => {
        acc[doctor.specialization] = (acc[doctor.specialization] || 0) + 1;
        return acc;
    }, {});

    departmentChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: Object.keys(departments),
            datasets: [{
                data: Object.values(departments),
                backgroundColor: [
                    '#9083D5',
                    '#3B72FF',
                    '#0FB800',
                    '#FFA800',
                    '#FF3B3B'
                ]
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true
        }
    });
}

// Settings functions
function saveSettings() {
    showToast('Settings saved successfully!', 'success');
}

function exportData() {
    const data = {
        patients: patients,
        doctors: doctors,
        appointments: appointments,
        exportDate: new Date().toISOString()
    };

    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'hospital-data-export.json';
    link.click();

    showToast('Data exported successfully!', 'success');
}

function resetData() {
    if (confirm('Are you sure you want to reset all data? This action cannot be undone.')) {
        localStorage.clear();
        patients = [];
        doctors = [];
        appointments = [];
        loadData();
        initializeApp();
        updateDashboard();
        showToast('All data has been reset to default values.', 'info');
    }
}

// Profile functions
function saveProfile() {
    const profileData = {
        name: document.getElementById('profile-name').value,
        email: document.getElementById('profile-email').value,
        phone: document.getElementById('profile-phone').value,
        department: document.getElementById('profile-department').value
    };

    localStorage.setItem('userProfile', JSON.stringify(profileData));

    // Update header name
    document.querySelector('.user-name').textContent = profileData.name;

    showToast('Profile updated successfully!', 'success');
}

function changePassword() {
    const currentPassword = document.getElementById('current-password').value;
    const newPassword = document.getElementById('new-password').value;
    const confirmPassword = document.getElementById('confirm-password').value;

    if (!currentPassword || !newPassword || !confirmPassword) {
        showToast('Please fill in all password fields.', 'warning');
        return;
    }

    if (newPassword !== confirmPassword) {
        showToast('New passwords do not match!', 'error');
        return;
    }

    if (newPassword.length < 6) {
        showToast('Password must be at least 6 characters long.', 'warning');
        return;
    }

    // Clear password fields
    document.getElementById('current-password').value = '';
    document.getElementById('new-password').value = '';
    document.getElementById('confirm-password').value = '';

    showToast('Password changed successfully!', 'success');
}

// Reports functions
function generateReport() {
    const reportType = document.getElementById('report-type').value;
    const reportContent = document.getElementById('report-content');

    let html = '';

    switch (reportType) {
        case 'all':
            html = generateCompleteReport();
            break;
        case 'patients':
            html = generatePatientsReport();
            break;
        case 'appointments':
            html = generateAppointmentsReport();
            break;
        case 'doctors':
            html = generateDoctorsReport();
            break;
        case 'summary':
            html = generateSummaryReport();
            break;
    }

    reportContent.innerHTML = html;
}

function generateCompleteReport() {
    return `
        <div class="report-preview">
            <h2 class="report-title">Complete Hospital Report</h2>
            <div class="report-meta">
                <div class="report-meta-item">
                    <span class="report-meta-label">Report Date</span>
                    <span class="report-meta-value">${new Date().toLocaleDateString()}</span>
                </div>
                <div class="report-meta-item">
                    <span class="report-meta-label">Total Patients</span>
                    <span class="report-meta-value">${patients.length}</span>
                </div>
                <div class="report-meta-item">
                    <span class="report-meta-label">Total Doctors</span>
                    <span class="report-meta-value">${doctors.length}</span>
                </div>
                <div class="report-meta-item">
                    <span class="report-meta-label">Total Appointments</span>
                    <span class="report-meta-value">${appointments.length}</span>
                </div>
            </div>
            
            <div class="report-section">
                <h3 class="report-subtitle">📊 Summary Statistics</h3>
                <div class="report-summary-grid">
                    <div class="report-summary-card">
                        <h4>${patients.length}</h4>
                        <p>Total Patients</p>
                    </div>
                    <div class="report-summary-card">
                        <h4>${doctors.length}</h4>
                        <p>Total Doctors</p>
                    </div>
                    <div class="report-summary-card">
                        <h4>${appointments.length}</h4>
                        <p>Total Appointments</p>
                    </div>
                    <div class="report-summary-card">
                        <h4>${appointments.filter(a => a.status === 'Pending').length}</h4>
                        <p>Pending Appointments</p>
                    </div>
                </div>
            </div>
            
            <div class="report-section">
                <h3 class="report-subtitle">👥 Patients List</h3>
                <table class="report-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Name</th>
                            <th>Age</th>
                            <th>Gender</th>
                            <th>Blood Group</th>
                            <th>Contact</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${patients.map(p => `
                            <tr>
                                <td>${p.id}</td>
                                <td>${p.name}</td>
                                <td>${p.age}</td>
                                <td>${p.gender}</td>
                                <td>${p.blood}</td>
                                <td>${p.contact}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
            
            <div class="report-section">
                <h3 class="report-subtitle">👨‍⚕️ Doctors List</h3>
                <table class="report-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Name</th>
                            <th>Specialization</th>
                            <th>Experience</th>
                            <th>Contact</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${doctors.map(d => `
                            <tr>
                                <td>${d.id}</td>
                                <td>${d.name}</td>
                                <td>${d.specialization}</td>
                                <td>${d.experience} years</td>
                                <td>${d.contact}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
            
            <div class="report-section">
                <h3 class="report-subtitle">📅 Appointments List</h3>
                <table class="report-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Patient</th>
                            <th>Doctor</th>
                            <th>Date</th>
                            <th>Time</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${appointments.map(a => {
        const patient = patients.find(p => p.id === a.patientId);
        const doctor = doctors.find(d => d.id === a.doctorId);
        return `
                                <tr>
                                    <td>${a.id}</td>
                                    <td>${patient ? patient.name : 'N/A'}</td>
                                    <td>${doctor ? doctor.name : 'N/A'}</td>
                                    <td>${a.date}</td>
                                    <td>${a.time}</td>
                                    <td>${a.status}</td>
                                </tr>
                            `;
    }).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

function generatePatientsReport() {
    return `
        <div class="report-preview">
            <h2 class="report-title">Patients Report</h2>
            <div class="report-meta">
                <div class="report-meta-item">
                    <span class="report-meta-label">Report Date</span>
                    <span class="report-meta-value">${new Date().toLocaleDateString()}</span>
                </div>
                <div class="report-meta-item">
                    <span class="report-meta-label">Total Patients</span>
                    <span class="report-meta-value">${patients.length}</span>
                </div>
                <div class="report-meta-item">
                    <span class="report-meta-label">Male</span>
                    <span class="report-meta-value">${patients.filter(p => p.gender === 'Male').length}</span>
                </div>
                <div class="report-meta-item">
                    <span class="report-meta-label">Female</span>
                    <span class="report-meta-value">${patients.filter(p => p.gender === 'Female').length}</span>
                </div>
            </div>
            
            <div class="report-section">
                <h3 class="report-subtitle">👥 Complete Patient Details</h3>
                <table class="report-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Name</th>
                            <th>Age</th>
                            <th>Gender</th>
                            <th>Blood Group</th>
                            <th>Contact</th>
                            <th>Email</th>
                            <th>Address</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${patients.map(p => `
                            <tr>
                                <td>${p.id}</td>
                                <td>${p.name}</td>
                                <td>${p.age}</td>
                                <td>${p.gender}</td>
                                <td>${p.blood}</td>
                                <td>${p.contact}</td>
                                <td>${p.email}</td>
                                <td>${p.address}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

function generateAppointmentsReport() {
    const today = new Date().toISOString().split('T')[0];
    const todayAppts = appointments.filter(a => a.date === today);
    const upcomingAppts = appointments.filter(a => a.date > today);

    return `
        <div class="report-preview">
            <h2 class="report-title">Appointments Report</h2>
            <div class="report-meta">
                <div class="report-meta-item">
                    <span class="report-meta-label">Report Date</span>
                    <span class="report-meta-value">${new Date().toLocaleDateString()}</span>
                </div>
                <div class="report-meta-item">
                    <span class="report-meta-label">Total Appointments</span>
                    <span class="report-meta-value">${appointments.length}</span>
                </div>
                <div class="report-meta-item">
                    <span class="report-meta-label">Today's Appointments</span>
                    <span class="report-meta-value">${todayAppts.length}</span>
                </div>
                <div class="report-meta-item">
                    <span class="report-meta-label">Pending</span>
                    <span class="report-meta-value">${appointments.filter(a => a.status === 'Pending').length}</span>
                </div>
            </div>
            
            <div class="report-section">
                <h3 class="report-subtitle">📅 All Appointments</h3>
                <table class="report-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Patient Name</th>
                            <th>Doctor Name</th>
                            <th>Specialization</th>
                            <th>Date</th>
                            <th>Time</th>
                            <th>Status</th>
                            <th>Notes</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${appointments.map(a => {
        const patient = patients.find(p => p.id === a.patientId);
        const doctor = doctors.find(d => d.id === a.doctorId);
        return `
                                <tr>
                                    <td>${a.id}</td>
                                    <td>${patient ? patient.name : 'N/A'}</td>
                                    <td>${doctor ? doctor.name : 'N/A'}</td>
                                    <td>${doctor ? doctor.specialization : 'N/A'}</td>
                                    <td>${a.date}</td>
                                    <td>${a.time}</td>
                                    <td>${a.status}</td>
                                    <td>${a.notes || '-'}</td>
                                </tr>
                            `;
    }).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

function generateDoctorsReport() {
    const specializations = {};
    doctors.forEach(d => {
        specializations[d.specialization] = (specializations[d.specialization] || 0) + 1;
    });

    return `
        <div class="report-preview">
            <h2 class="report-title">Doctors Report</h2>
            <div class="report-meta">
                <div class="report-meta-item">
                    <span class="report-meta-label">Report Date</span>
                    <span class="report-meta-value">${new Date().toLocaleDateString()}</span>
                </div>
                <div class="report-meta-item">
                    <span class="report-meta-label">Total Doctors</span>
                    <span class="report-meta-value">${doctors.length}</span>
                </div>
                <div class="report-meta-item">
                    <span class="report-meta-label">Specializations</span>
                    <span class="report-meta-value">${Object.keys(specializations).length}</span>
                </div>
            </div>
            
            <div class="report-section">
                <h3 class="report-subtitle">👨‍⚕️ Complete Doctor Details</h3>
                <table class="report-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Name</th>
                            <th>Specialization</th>
                            <th>Experience</th>
                            <th>Qualification</th>
                            <th>Contact</th>
                            <th>Email</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${doctors.map(d => `
                            <tr>
                                <td>${d.id}</td>
                                <td>${d.name}</td>
                                <td>${d.specialization}</td>
                                <td>${d.experience} years</td>
                                <td>${d.qualification}</td>
                                <td>${d.contact}</td>
                                <td>${d.email}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
            
            <div class="report-section">
                <h3 class="report-subtitle">📊 Specialization Distribution</h3>
                <table class="report-table">
                    <thead>
                        <tr>
                            <th>Specialization</th>
                            <th>Number of Doctors</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${Object.entries(specializations).map(([spec, count]) => `
                            <tr>
                                <td>${spec}</td>
                                <td>${count}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

function generateSummaryReport() {
    const today = new Date().toISOString().split('T')[0];
    const todayAppts = appointments.filter(a => a.date === today);

    return `
        <div class="report-preview">
            <h2 class="report-title">Hospital Summary Report</h2>
            <div class="report-meta">
                <div class="report-meta-item">
                    <span class="report-meta-label">Report Date</span>
                    <span class="report-meta-value">${new Date().toLocaleDateString()}</span>
                </div>
                <div class="report-meta-item">
                    <span class="report-meta-label">Hospital Name</span>
                    <span class="report-meta-value">General Hospital</span>
                </div>
            </div>
            
            <div class="report-section">
                <h3 class="report-subtitle">📊 Overview Statistics</h3>
                <div class="report-summary-grid">
                    <div class="report-summary-card">
                        <h4>${patients.length}</h4>
                        <p>Total Patients</p>
                    </div>
                    <div class="report-summary-card">
                        <h4>${doctors.length}</h4>
                        <p>Total Doctors</p>
                    </div>
                    <div class="report-summary-card">
                        <h4>${appointments.length}</h4>
                        <p>Total Appointments</p>
                    </div>
                    <div class="report-summary-card">
                        <h4>${todayAppts.length}</h4>
                        <p>Today's Appointments</p>
                    </div>
                </div>
            </div>
            
            <div class="report-section">
                <h3 class="report-subtitle">📈 Appointment Status Breakdown</h3>
                <table class="report-table">
                    <thead>
                        <tr>
                            <th>Status</th>
                            <th>Count</th>
                            <th>Percentage</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${['Pending', 'Confirmed', 'Completed', 'Cancelled'].map(status => {
        const count = appointments.filter(a => a.status === status).length;
        const percentage = appointments.length > 0 ? ((count / appointments.length) * 100).toFixed(1) : 0;
        return `
                                <tr>
                                    <td>${status}</td>
                                    <td>${count}</td>
                                    <td>${percentage}%</td>
                                </tr>
                            `;
    }).join('')}
                    </tbody>
                </table>
            </div>
            
            <div class="report-section">
                <h3 class="report-subtitle">🩺 Department Overview</h3>
                <table class="report-table">
                    <thead>
                        <tr>
                            <th>Department</th>
                            <th>Number of Doctors</th>
                            <th>Appointments</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${doctors.map(d => {
        const deptAppts = appointments.filter(a => a.doctorId === d.id).length;
        return `
                                <tr>
                                    <td>${d.specialization}</td>
                                    <td>1</td>
                                    <td>${deptAppts}</td>
                                </tr>
                            `;
    }).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

function downloadPDF() {
    const reportContent = document.getElementById('report-content').innerHTML;

    if (reportContent.includes('report-placeholder')) {
        showToast('Please generate a report first before downloading.', 'warning');
        return;
    }

    // Prepare print template
    const printBody = document.getElementById('print-body');
    const printDate = document.getElementById('print-date');

    printDate.textContent = new Date().toLocaleString();
    printBody.innerHTML = reportContent;

    // Trigger print dialog
    window.print();
}

// Billing Functions
function switchBillingTab(tabName) {
    document.querySelectorAll('.billing-tab').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.billing-tab-content').forEach(content => content.classList.remove('active'));

    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
    document.getElementById(`${tabName}-tab`).classList.add('active');
}

function updateBillingStats() {
    const totalRevenue = invoices.filter(inv => inv.status === 'Paid').reduce((sum, inv) => sum + inv.amount, 0);
    const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);
    const netProfit = totalRevenue - totalExpenses;
    const pendingCount = invoices.filter(inv => inv.status === 'Pending').length;

    document.getElementById('total-revenue').textContent = `₹${totalRevenue.toFixed(2)}`;
    document.getElementById('total-expenses').textContent = `₹${totalExpenses.toFixed(2)}`;
    document.getElementById('net-profit').textContent = `₹${netProfit.toFixed(2)}`;
    document.getElementById('pending-payments').textContent = pendingCount;
}

function renderInvoicesTable(searchTerm = '') {
    const tbody = document.querySelector('#invoices-table tbody');
    tbody.innerHTML = '';

    const filteredInvoices = invoices.filter(inv => {
        const patient = patients.find(p => p.id === inv.patientId);
        const patientName = patient ? patient.name.toLowerCase() : '';
        const term = searchTerm.toLowerCase();

        return patientName.includes(term) ||
            inv.service.toLowerCase().includes(term) ||
            inv.status.toLowerCase().includes(term) ||
            String(inv.id).includes(term);
    });

    if (filteredInvoices.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center">No invoices found</td></tr>';
        return;
    }

    filteredInvoices.forEach(invoice => {
        const patient = patients.find(p => p.id === invoice.patientId);
        const row = tbody.insertRow();
        row.innerHTML = `
            <td data-label="Invoice ID">INV-${String(invoice.id).padStart(4, '0')}</td>
            <td data-label="Patient">${patient ? patient.name : 'Unknown'}</td>
            <td data-label="Service">${invoice.service}</td>
            <td data-label="Amount">₹${invoice.amount.toFixed(2)}</td>
            <td data-label="Date">${invoice.date}</td>
            <td data-label="Status"><span class="status-badge status-${invoice.status.toLowerCase()}">${invoice.status}</span></td>
            <td data-label="Actions">
                <button class="btn-icon" onclick="editInvoice(${invoice.id})">✏️</button>
                <button class="btn-icon" onclick="deleteInvoice(${invoice.id})">🗑️</button>
            </td>
        `;
    });
}

function renderExpensesTable() {
    const tbody = document.querySelector('#expenses-table tbody');
    tbody.innerHTML = '';

    expenses.forEach(expense => {
        const row = tbody.insertRow();
        row.innerHTML = `
            <td data-label="Expense ID">EXP-${String(expense.id).padStart(4, '0')}</td>
            <td data-label="Category">${expense.category}</td>
            <td data-label="Description">${expense.description}</td>
            <td data-label="Amount">₹${expense.amount.toFixed(2)}</td>
            <td data-label="Date">${expense.date}</td>
            <td data-label="Actions">
                <button class="btn-icon" onclick="editExpense(${expense.id})">✏️</button>
                <button class="btn-icon" onclick="deleteExpense(${expense.id})">🗑️</button>
            </td>
        `;
    });
}

function renderPaymentsTable() {
    const tbody = document.querySelector('#payments-table tbody');
    tbody.innerHTML = '';

    payments.forEach(payment => {
        const patient = patients.find(p => p.id === payment.patientId);
        const row = tbody.insertRow();
        row.innerHTML = `
            <td data-label="Payment ID">PAY-${String(payment.id).padStart(4, '0')}</td>
            <td data-label="Invoice ID">INV-${String(payment.invoiceId).padStart(4, '0')}</td>
            <td data-label="Patient">${patient ? patient.name : 'Unknown'}</td>
            <td data-label="Amount Paid">₹${payment.amount.toFixed(2)}</td>
            <td data-label="Method">${payment.method}</td>
            <td data-label="Date">${payment.date}</td>
            <td data-label="Status"><span class="status-badge status-completed">${payment.status}</span></td>
        `;
    });
}

function openInvoiceModal() {
    const modal = document.getElementById('invoice-modal');
    const form = document.getElementById('invoice-form');
    form.reset();
    document.getElementById('invoice-id').value = '';

    // Populate patient dropdown
    const select = document.getElementById('invoice-patient');
    select.innerHTML = patients.map(p => `<option value="${p.id}">${p.name}</option>`).join('');

    // Set today's date
    document.getElementById('invoice-date').value = new Date().toISOString().split('T')[0];

    modal.classList.add('active');
}

function openExpenseModal() {
    const modal = document.getElementById('expense-modal');
    const form = document.getElementById('expense-form');
    form.reset();
    document.getElementById('expense-id').value = '';

    // Set today's date
    document.getElementById('expense-date').value = new Date().toISOString().split('T')[0];

    modal.classList.add('active');
}

function handleInvoiceSubmit(e) {
    e.preventDefault();

    const id = document.getElementById('invoice-id').value;
    const invoice = {
        patientId: parseInt(document.getElementById('invoice-patient').value),
        service: document.getElementById('invoice-service').value,
        amount: parseFloat(document.getElementById('invoice-amount').value),
        date: document.getElementById('invoice-date').value,
        status: document.getElementById('invoice-status').value
    };

    if (id) {
        const index = invoices.findIndex(inv => inv.id === parseInt(id));
        invoices[index] = { ...invoices[index], ...invoice };
    } else {
        invoice.id = invoices.length > 0 ? Math.max(...invoices.map(inv => inv.id)) + 1 : 1;
        invoices.push(invoice);
    }

    saveData();
    renderInvoicesTable();
    updateBillingStats();
    closeModal('invoice-modal');
}

function handleExpenseSubmit(e) {
    e.preventDefault();

    const id = document.getElementById('expense-id').value;
    const expense = {
        category: document.getElementById('expense-category').value,
        description: document.getElementById('expense-description').value,
        amount: parseFloat(document.getElementById('expense-amount').value),
        date: document.getElementById('expense-date').value
    };

    if (id) {
        const index = expenses.findIndex(exp => exp.id === parseInt(id));
        expenses[index] = { ...expenses[index], ...expense };
    } else {
        expense.id = expenses.length > 0 ? Math.max(...expenses.map(exp => exp.id)) + 1 : 1;
        expenses.push(expense);
    }

    saveData();
    renderExpensesTable();
    updateBillingStats();
    closeModal('expense-modal');
}

function editInvoice(id) {
    const invoice = invoices.find(inv => inv.id === id);
    if (!invoice) return;

    document.getElementById('invoice-id').value = invoice.id;
    document.getElementById('invoice-patient').value = invoice.patientId;
    document.getElementById('invoice-service').value = invoice.service;
    document.getElementById('invoice-amount').value = invoice.amount;
    document.getElementById('invoice-date').value = invoice.date;
    document.getElementById('invoice-status').value = invoice.status;

    document.getElementById('invoice-modal').classList.add('active');
}

function editExpense(id) {
    const expense = expenses.find(exp => exp.id === id);
    if (!expense) return;

    document.getElementById('expense-id').value = expense.id;
    document.getElementById('expense-category').value = expense.category;
    document.getElementById('expense-description').value = expense.description;
    document.getElementById('expense-amount').value = expense.amount;
    document.getElementById('expense-date').value = expense.date;

    document.getElementById('expense-modal').classList.add('active');
}

function deleteInvoice(id) {
    if (confirm('Are you sure you want to delete this invoice?')) {
        invoices = invoices.filter(inv => inv.id !== id);
        saveData();
        renderInvoicesTable();
        updateBillingStats();
        showToast('Invoice deleted successfully', 'success');
    }
}

function deleteExpense(id) {
    if (confirm('Are you sure you want to delete this expense?')) {
        expenses = expenses.filter(exp => exp.id !== id);
        saveData();
        renderExpensesTable();
        updateBillingStats();
        showToast('Expense deleted successfully', 'success');
    }
}

function downloadBillingReport() {
    // Check if we have a print template element
    const printTemplate = document.getElementById('print-template');
    const printBody = document.getElementById('print-body');
    const printDate = document.getElementById('print-date');

    if (!printTemplate || !printBody || !printDate) {
        showToast('Print template not found. Please refresh the page and try again.', 'error');
        return;
    }

    const totalRevenue = invoices.filter(inv => inv.status === 'Paid').reduce((sum, inv) => sum + inv.amount, 0);
    const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);
    const netProfit = totalRevenue - totalExpenses;
    const pendingRevenue = invoices.filter(inv => inv.status === 'Pending').reduce((sum, inv) => sum + inv.amount, 0);
    const totalInvoiced = invoices.reduce((sum, inv) => sum + inv.amount, 0);

    const reportContent = `
        <div class="report-document">
            <div class="report-header">
                <div class="report-logo">
                    <h1>🏥 Hospital Management System</h1>
                    <p class="report-subtitle">Financial & Billing Report</p>
                </div>
                <div class="report-meta">
                    <span class="report-meta-label">Report Date</span>
                    <span class="report-meta-value">${new Date().toLocaleDateString()}</span>
                </div>
                <div class="report-meta">
                    <span class="report-meta-label">Report Time</span>
                    <span class="report-meta-value">${new Date().toLocaleTimeString()}</span>
                </div>
                <div class="report-meta">
                    <span class="report-meta-label">Generated By</span>
                    <span class="report-meta-value">Administrator</span>
                </div>
            </div>
            
            <div class="report-section">
                <h3 class="report-subtitle">💰 Financial Summary</h3>
                <div class="report-summary-grid">
                    <div class="report-summary-card">
                        <h4>₹${totalRevenue.toFixed(2)}</h4>
                        <p>Total Revenue (Paid)</p>
                    </div>
                    <div class="report-summary-card">
                        <h4>₹${totalExpenses.toFixed(2)}</h4>
                        <p>Total Expenses</p>
                    </div>
                    <div class="report-summary-card">
                        <h4>₹${netProfit.toFixed(2)}</h4>
                        <p>Net Profit</p>
                    </div>
                    <div class="report-summary-card">
                        <h4>₹${pendingRevenue.toFixed(2)}</h4>
                        <p>Pending Revenue</p>
                    </div>
                </div>
            </div>
            
            <div class="report-section">
                <h3 class="report-subtitle">📋 Invoice Summary</h3>
                <table class="report-table">
                    <thead>
                        <tr>
                            <th>Invoice ID</th>
                            <th>Patient Name</th>
                            <th>Service</th>
                            <th>Amount</th>
                            <th>Date</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${invoices.map(invoice => {
        const patient = patients.find(p => p.id === invoice.patientId);
        return `
                                <tr>
                                    <td>INV-${String(invoice.id).padStart(4, '0')}</td>
                                    <td>${patient ? patient.name : 'Unknown'}</td>
                                    <td>${invoice.service}</td>
                                    <td>₹${invoice.amount.toFixed(2)}</td>
                                    <td>${invoice.date}</td>
                                    <td>${invoice.status}</td>
                                </tr>
                            `;
    }).join('')}
                        <tr class="report-total-row">
                            <td colspan="3"><strong>Total Invoiced</strong></td>
                            <td colspan="3"><strong>₹${totalInvoiced.toFixed(2)}</strong></td>
                        </tr>
                    </tbody>
                </table>
            </div>
            
            <div class="report-section">
                <h3 class="report-subtitle">💸 Expense Breakdown</h3>
                <table class="report-table">
                    <thead>
                        <tr>
                            <th>Expense ID</th>
                            <th>Category</th>
                            <th>Description</th>
                            <th>Amount</th>
                            <th>Date</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${expenses.map(expense => `
                            <tr>
                                <td>EXP-${String(expense.id).padStart(4, '0')}</td>
                                <td>${expense.category}</td>
                                <td>${expense.description}</td>
                                <td>₹${expense.amount.toFixed(2)}</td>
                                <td>${expense.date}</td>
                            </tr>
                        `).join('')}
                        <tr class="report-total-row">
                            <td colspan="3"><strong>Total Expenses</strong></td>
                            <td colspan="2"><strong>₹${totalExpenses.toFixed(2)}</strong></td>
                        </tr>
                    </tbody>
                </table>
            </div>
            
            <div class="report-section">
                <h3 class="report-subtitle">💳 Payment History</h3>
                <table class="report-table">
                    <thead>
                        <tr>
                            <th>Payment ID</th>
                            <th>Invoice ID</th>
                            <th>Patient Name</th>
                            <th>Amount Paid</th>
                            <th>Payment Method</th>
                            <th>Date</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${payments.map(payment => {
        const patient = patients.find(p => p.id === payment.patientId);
        return `
                                <tr>
                                    <td>PAY-${String(payment.id).padStart(4, '0')}</td>
                                    <td>INV-${String(payment.invoiceId).padStart(4, '0')}</td>
                                    <td>${patient ? patient.name : 'Unknown'}</td>
                                    <td>₹${payment.amount.toFixed(2)}</td>
                                    <td>${payment.method}</td>
                                    <td>${payment.date}</td>
                                </tr>
                            `;
    }).join('')}
                    </tbody>
                </table>
            </div>
            
            <div class="report-section">
                <h3 class="report-subtitle">📊 Revenue by Status</h3>
                <table class="report-table">
                    <thead>
                        <tr>
                            <th>Status</th>
                            <th>Count</th>
                            <th>Amount</th>
                            <th>Percentage</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${['Paid', 'Pending', 'Overdue'].map(status => {
        const filtered = invoices.filter(inv => inv.status === status);
        const count = filtered.length;
        const amount = filtered.reduce((sum, inv) => sum + inv.amount, 0);
        const percentage = totalInvoiced > 0 ? ((amount / totalInvoiced) * 100).toFixed(1) : 0;
        return `
                                <tr>
                                    <td>${status}</td>
                                    <td>${count}</td>
                                    <td>₹${amount.toFixed(2)}</td>
                                    <td>${percentage}%</td>
                                </tr>
                            `;
    }).join('')}
                    </tbody>
                </table>
            </div>
            
            <div class="report-section">
                <h3 class="report-subtitle">📈 Expense by Category</h3>
                <table class="report-table">
                    <thead>
                        <tr>
                            <th>Category</th>
                            <th>Count</th>
                            <th>Amount</th>
                            <th>Percentage</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${Array.from(new Set(expenses.map(e => e.category))).map(category => {
        const filtered = expenses.filter(exp => exp.category === category);
        const count = filtered.length;
        const amount = filtered.reduce((sum, exp) => sum + exp.amount, 0);
        const percentage = totalExpenses > 0 ? ((amount / totalExpenses) * 100).toFixed(1) : 0;
        return `
                                <tr>
                                    <td>${category}</td>
                                    <td>${count}</td>
                                    <td>₹${amount.toFixed(2)}</td>
                                    <td>${percentage}%</td>
                                </tr>
                            `;
    }).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;

    // Populate print template
    printDate.textContent = new Date().toLocaleString();
    printBody.innerHTML = reportContent;

    // Small delay to ensure content is rendered
    setTimeout(() => {
        window.print();
    }, 100);
}
