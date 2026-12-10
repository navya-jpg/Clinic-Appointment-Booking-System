// script.js - CityCare Clinic

// ===== DOCTORS DATA =====
const doctors = [
    {
        id: 1,
        name: "Dr. Sidharth Menon",
        specialty: "Cardiologist",
        education: "MBBS, MD (General Medicine), DM (Cardiology)",
        image: "assets/jjjj.png"
    },
    {
        id: 2,
        name: "Dr. Karnan K",
        specialty: "Pediatrician",
        education: "MBBS, MD (Pediatrics)",
        image: "assets/Gemini_Generated_Image_ld84mwld84mwld84.png"
    },
    {
        id: 3,
        name: "Dr. Mariyam Hussain",
        specialty: "Dermatologist",
        education: "MBBS, MD (Dermatology)",
        image: "assets/Gemini_Generated_Image_kw71bwkw71bwkw71.png"
    },
    {
        id: 4,
        name: "Dr. John C Mathew",
        specialty: "Neurologist",
        education: "MBBS, MD (Neurology), DM (Neurology)",
        image: "assets/ppppp.png"
    },
    {
        id: 5,
        name: "Dr. Angela Sunny",
        specialty: "General Physician",
        education: "MBBS, MD (General Medicine)",
        image: "assets/Gemini_Generated_Image_clazjmclazjmclaz.png"
    },
    {
        id: 6,
        name: "Dr. Nirmala Sedhu",
        specialty: "Gynaecologist",
        education: "MBBS, MD (Gynaecology)",
        image: "assets/Gemini_Generated_Image_axciakaxciakaxci.png"
    }
];

// ===== LOCALSTORAGE FUNCTIONS =====

// Save appointment
function saveAppointment(appointment) {
    let appointments = JSON.parse(localStorage.getItem('citycare_appointments')) || [];
    appointment.id = Date.now();
    appointments.push(appointment);
    localStorage.setItem('citycare_appointments', JSON.stringify(appointments));
    return appointment;
}

// Get all appointments
function getAppointments() {
    return JSON.parse(localStorage.getItem('citycare_appointments')) || [];
}

// Delete appointment
function deleteAppointment(id) {
    let appointments = getAppointments();
    appointments = appointments.filter(app => app.id != id);
    localStorage.setItem('citycare_appointments', JSON.stringify(appointments));
}

// ===== PAGE FUNCTIONS =====

// Load doctors on doctors.html
function loadDoctors() {
    const container = document.getElementById('doctorsContainer');
    if (!container) return;
    
    let html = '';
    doctors.forEach(doctor => {
        html += `
            <div class="doctor-card">
                <div class="doctor-image">
                    <img src="${doctor.image}" alt="${doctor.name}" 
                         onerror="this.src='https://via.placeholder.com/300x200?text=Doctor'">
                </div>
                <div class="doctor-info">
                    <h3>${doctor.name}</h3>
                    <p class="doctor-specialty">${doctor.specialty}</p>
                    <p class="doctor-education"><i class="fas fa-graduation-cap"></i> ${doctor.education}</p>
                    <a href="book.html?doctor=${doctor.id}" class="book-btn">Book Appointment</a>
                </div>
            </div>
        `;
    });
    container.innerHTML = html;
}

// Load doctor options in booking form
function loadDoctorOptions() {
    const select = document.getElementById('doctor');
    if (!select) return;
    
    const urlParams = new URLSearchParams(window.location.search);
    const selectedDoctor = urlParams.get('doctor');
    
    doctors.forEach(doctor => {
        const option = document.createElement('option');
        option.value = doctor.id;
        option.textContent = `${doctor.name} - ${doctor.specialty}`;
        if (selectedDoctor && doctor.id == selectedDoctor) {
            option.selected = true;
        }
        select.appendChild(option);
    });
}

// Set minimum date to today
function setMinDate() {
    const dateInput = document.getElementById('date');
    if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.min = today;
        dateInput.value = today;
    }
}

// Handle booking form
function setupBookingForm() {
    const form = document.getElementById('bookingForm');
    if (!form) return;
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const doctorSelect = document.getElementById('doctor');
        const selectedDoctorText = doctorSelect.selectedOptions[0].text;
        
        const appointment = {
            patientName: document.getElementById('patientName').value,
            phone: document.getElementById('phone').value,
            doctorId: doctorSelect.value,
            doctorName: selectedDoctorText,
            date: document.getElementById('date').value,
            time: document.getElementById('time').value,
            reason: document.getElementById('reason').value,
            bookedAt: new Date().toLocaleString()
        };
        
        saveAppointment(appointment);
        
        document.getElementById('successModal').classList.add('show');
        form.reset();
        setMinDate();
    });
}

// Load bookings on my-bookings.html
function loadBookings() {
    const bookingsList = document.getElementById('bookingsList');
    const noBookings = document.getElementById('noBookings');
    if (!bookingsList) return;
    
    const appointments = getAppointments();
    
    if (appointments.length === 0) {
        bookingsList.style.display = 'none';
        noBookings.style.display = 'block';
        return;
    }
    
    bookingsList.style.display = 'block';
    noBookings.style.display = 'none';
    
    appointments.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    let html = '';
    appointments.forEach(app => {
        html += `
            <div class="booking-card" data-id="${app.id}">
                <div class="booking-info">
                    <h3>${app.patientName}</h3>
                    <p><i class="fas fa-user-md"></i> ${app.doctorName}</p>
                    <p><i class="fas fa-calendar"></i> ${formatDate(app.date)} at ${app.time}</p>
                    <p><i class="fas fa-phone"></i> ${app.phone}</p>
                    ${app.reason ? `<p><i class="fas fa-notes-medical"></i> ${app.reason}</p>` : ''}
                    <p><small>Booked on: ${app.bookedAt}</small></p>
                </div>
                <button onclick="showCancelModal(${app.id})" class="cancel-btn">
                    <i class="fas fa-times"></i> Cancel
                </button>
            </div>
        `;
    });
    
    bookingsList.innerHTML = html;
}

// Format date
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
}

// ===== MODAL FUNCTIONS =====
let appointmentToCancel = null;

function showCancelModal(id) {
    appointmentToCancel = id;
    document.getElementById('cancelModal').classList.add('show');
}

function closeModal() {
    document.getElementById('successModal')?.classList.remove('show');
    document.getElementById('cancelModal')?.classList.remove('show');
    appointmentToCancel = null;
}

function confirmCancel() {
    if (appointmentToCancel) {
        deleteAppointment(appointmentToCancel);
        loadBookings();
        closeModal();
    }
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        if (event.target === modal) {
            modal.classList.remove('show');
        }
    });
}

// ===== INITIALIZE =====
document.addEventListener('DOMContentLoaded', function() {
    loadDoctors();
    loadDoctorOptions();
    setMinDate();
    setupBookingForm();
    loadBookings();
    
    // Highlight current page
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const navLinks = document.querySelectorAll('.nav-links a');
    navLinks.forEach(link => {
        if (link.getAttribute('href') === currentPage) {
            link.classList.add('active');
        }
    });
});