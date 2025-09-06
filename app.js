// Attendance Management System JavaScript

// Application data - initialized from provided JSON
let appData = {
    employees: [
        {"id": "EMP001", "name": "John Smith", "department": "IT", "role": "Developer", "status": "present", "checkIn": "09:15", "checkOut": "", "workHours": "7.5"},
        {"id": "EMP002", "name": "Sarah Johnson", "department": "HR", "role": "Manager", "status": "present", "checkIn": "08:45", "checkOut": "", "workHours": "8.0"},
        {"id": "EMP003", "name": "Mike Chen", "department": "Finance", "role": "Analyst", "status": "on-leave", "checkIn": "", "checkOut": "", "workHours": "0"},
        {"id": "EMP004", "name": "Emily Davis", "department": "Marketing", "role": "Specialist", "status": "absent", "checkIn": "", "checkOut": "", "workHours": "0"},
        {"id": "EMP005", "name": "David Wilson", "department": "IT", "role": "Lead", "status": "present", "checkIn": "09:00", "checkOut": "", "workHours": "7.75"}
    ],
    attendanceStats: {"totalEmployees": 5, "presentToday": 3, "absentToday": 1, "onLeave": 1, "avgWorkHours": 7.6, "punctualityRate": "85%"},
    leaveRequests: [
        {"id": "LR001", "employeeId": "EMP003", "employeeName": "Mike Chen", "leaveType": "Sick Leave", "startDate": "2025-09-06", "endDate": "2025-09-06", "status": "approved", "reason": "Medical appointment"},
        {"id": "LR002", "employeeId": "EMP004", "employeeName": "Emily Davis", "leaveType": "Personal Leave", "startDate": "2025-09-06", "endDate": "2025-09-07", "status": "pending", "reason": "Personal work"}
    ],
    departments: ["IT", "HR", "Finance", "Marketing", "Operations"],
    leaveTypes: ["Sick Leave", "Personal Leave", "Vacation", "Emergency Leave", "Maternity/Paternity"]
};

// Global variables
let currentUser = null;
let attendanceChart = null;
let departmentChart = null;

// Initialize application
document.addEventListener('DOMContentLoaded', function() {
    console.log('Initializing Attendance Management System...');
    
    // Wait a bit for DOM to be fully ready
    setTimeout(() => {
        initializeNavigation();
        initializeDashboard();
        initializeCheckInOut();
        initializeLeaveManagement();
        initializeReports();
        initializeEmployees();
        initializeSettings();
        updateCurrentTime();
        simulateLocation();
        
        console.log('Application initialized successfully');
    }, 100);
    
    // Update time every second
    setInterval(updateCurrentTime, 1000);
});

// Navigation functionality
function initializeNavigation() {
    console.log('Initializing navigation...');
    
    const navBtns = document.querySelectorAll('.nav-btn');
    const sections = document.querySelectorAll('.section');
    
    console.log('Found', navBtns.length, 'navigation buttons');
    console.log('Found', sections.length, 'sections');
    
    navBtns.forEach((btn, index) => {
        console.log(`Setting up button ${index}:`, btn.dataset.section);
        
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            console.log('Navigation button clicked:', btn.dataset.section);
            
            const targetSection = btn.dataset.section;
            
            // Update navigation buttons
            navBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // Update sections
            sections.forEach(section => {
                section.classList.remove('active');
            });
            
            const targetSectionElement = document.getElementById(targetSection);
            if (targetSectionElement) {
                targetSectionElement.classList.add('active');
                console.log('Navigated to section:', targetSection);
            } else {
                console.error('Section not found:', targetSection);
            }
            
            // Load section-specific data
            loadSectionData(targetSection);
        });
    });
}

function loadSectionData(section) {
    console.log('Loading data for section:', section);
    
    switch(section) {
        case 'dashboard':
            updateDashboardStats();
            break;
        case 'checkin':
            updateCheckInOutStatus();
            break;
        case 'leave':
            updateLeaveRequests();
            break;
        case 'reports':
            updateReports();
            break;
        case 'employees':
            updateEmployeeGrid();
            break;
        case 'settings':
            loadSettings();
            break;
    }
}

// Dashboard functionality
function initializeDashboard() {
    console.log('Initializing dashboard...');
    updateDashboardStats();
    
    // Initialize charts after a short delay to ensure canvas elements are ready
    setTimeout(() => {
        initializeCharts();
    }, 200);
    
    updateRecentActivities();
}

function updateDashboardStats() {
    const stats = appData.attendanceStats;
    
    const elements = {
        totalEmployees: document.getElementById('totalEmployees'),
        presentToday: document.getElementById('presentToday'),
        absentToday: document.getElementById('absentToday'),
        onLeave: document.getElementById('onLeave')
    };
    
    if (elements.totalEmployees) elements.totalEmployees.textContent = stats.totalEmployees;
    if (elements.presentToday) elements.presentToday.textContent = stats.presentToday;
    if (elements.absentToday) elements.absentToday.textContent = stats.absentToday;
    if (elements.onLeave) elements.onLeave.textContent = stats.onLeave;
}

function initializeCharts() {
    console.log('Initializing charts...');
    
    // Attendance Overview Chart
    const attendanceCanvas = document.getElementById('attendanceChart');
    if (attendanceCanvas) {
        const attendanceCtx = attendanceCanvas.getContext('2d');
        attendanceChart = new Chart(attendanceCtx, {
            type: 'doughnut',
            data: {
                labels: ['Present', 'Absent', 'On Leave'],
                datasets: [{
                    data: [appData.attendanceStats.presentToday, appData.attendanceStats.absentToday, appData.attendanceStats.onLeave],
                    backgroundColor: ['#1FB8CD', '#B4413C', '#FFC185']
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 20,
                            usePointStyle: true
                        }
                    }
                }
            }
        });
    }

    // Department Chart
    const departmentCanvas = document.getElementById('departmentChart');
    if (departmentCanvas) {
        const departmentCtx = departmentCanvas.getContext('2d');
        const departmentData = getDepartmentAttendanceData();
        
        departmentChart = new Chart(departmentCtx, {
            type: 'bar',
            data: {
                labels: departmentData.labels,
                datasets: [{
                    label: 'Present',
                    data: departmentData.present,
                    backgroundColor: '#1FB8CD'
                }, {
                    label: 'Absent',
                    data: departmentData.absent,
                    backgroundColor: '#B4413C'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        stepSize: 1
                    }
                },
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }
}

function getDepartmentAttendanceData() {
    const deptData = {};
    appData.departments.forEach(dept => {
        deptData[dept] = { present: 0, absent: 0 };
    });
    
    appData.employees.forEach(emp => {
        if (emp.status === 'present') {
            deptData[emp.department].present++;
        } else {
            deptData[emp.department].absent++;
        }
    });
    
    return {
        labels: Object.keys(deptData),
        present: Object.values(deptData).map(d => d.present),
        absent: Object.values(deptData).map(d => d.absent)
    };
}

function updateRecentActivities() {
    const activities = [
        { icon: '✅', text: 'John Smith checked in', time: '09:15 AM', type: 'checkin' },
        { icon: '✅', text: 'Sarah Johnson checked in', time: '08:45 AM', type: 'checkin' },
        { icon: '🏖️', text: 'Mike Chen applied for sick leave', time: '08:30 AM', type: 'leave' },
        { icon: '✅', text: 'David Wilson checked in', time: '09:00 AM', type: 'checkin' }
    ];
    
    const container = document.getElementById('recentActivities');
    if (container) {
        container.innerHTML = activities.map(activity => `
            <div class="activity-item">
                <div class="activity-icon" style="background-color: var(--color-bg-${activity.type === 'checkin' ? '3' : '2'})">
                    ${activity.icon}
                </div>
                <div class="activity-content">
                    <div class="activity-text">${activity.text}</div>
                    <div class="activity-time">${activity.time}</div>
                </div>
            </div>
        `).join('');
    }
}

// Check In/Out functionality
function initializeCheckInOut() {
    console.log('Initializing check in/out...');
    populateEmployeeSelects();
    
    const checkInBtn = document.getElementById('checkInBtn');
    const checkOutBtn = document.getElementById('checkOutBtn');
    const captureBtn = document.getElementById('capturePhoto');
    const employeeSelect = document.getElementById('employeeSelect');
    
    if (checkInBtn) checkInBtn.addEventListener('click', handleCheckIn);
    if (checkOutBtn) checkOutBtn.addEventListener('click', handleCheckOut);
    if (captureBtn) captureBtn.addEventListener('click', handlePhotoCapture);
    if (employeeSelect) employeeSelect.addEventListener('change', updateCheckInOutStatus);
    
    updateCheckInOutStatus();
}

function populateEmployeeSelects() {
    const selects = ['employeeSelect', 'leaveEmployeeSelect'];
    
    selects.forEach(selectId => {
        const select = document.getElementById(selectId);
        if (select) {
            select.innerHTML = '<option value="">Select Employee</option>';
            
            appData.employees.forEach(emp => {
                const option = document.createElement('option');
                option.value = emp.id;
                option.textContent = `${emp.name} (${emp.id})`;
                select.appendChild(option);
            });
        }
    });
}

function updateCheckInOutStatus() {
    const employeeSelect = document.getElementById('employeeSelect');
    const statusContainer = document.getElementById('todayStatus');
    
    if (!employeeSelect || !statusContainer) return;
    
    const selectedEmpId = employeeSelect.value;
    
    if (!selectedEmpId) {
        statusContainer.innerHTML = '<p class="text-secondary">Please select an employee to view status</p>';
        return;
    }
    
    const employee = appData.employees.find(emp => emp.id === selectedEmpId);
    if (!employee) return;
    
    let statusHtml = `
        <div class="status-item">
            <span>Status:</span>
            <span class="status status--${employee.status === 'present' ? 'success' : employee.status === 'absent' ? 'error' : 'warning'}">${employee.status}</span>
        </div>
    `;
    
    if (employee.checkIn) {
        statusHtml += `
            <div class="status-item">
                <span>Check In:</span>
                <span>${employee.checkIn}</span>
            </div>
        `;
    }
    
    if (employee.checkOut) {
        statusHtml += `
            <div class="status-item">
                <span>Check Out:</span>
                <span>${employee.checkOut}</span>
            </div>
        `;
    }
    
    if (employee.workHours !== '0') {
        statusHtml += `
            <div class="status-item">
                <span>Work Hours:</span>
                <span>${employee.workHours} hrs</span>
            </div>
        `;
    }
    
    statusContainer.innerHTML = statusHtml;
}

function handleCheckIn() {
    const employeeSelect = document.getElementById('employeeSelect');
    if (!employeeSelect) return;
    
    const selectedEmpId = employeeSelect.value;
    if (!selectedEmpId) {
        showNotification('Please select an employee', 'error');
        return;
    }
    
    const employee = appData.employees.find(emp => emp.id === selectedEmpId);
    if (employee.status === 'present') {
        showNotification('Employee is already checked in', 'warning');
        return;
    }
    
    const now = new Date();
    const timeString = now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' });
    
    employee.status = 'present';
    employee.checkIn = timeString;
    employee.checkOut = '';
    
    updateAttendanceStats();
    updateCheckInOutStatus();
    showNotification(`${employee.name} checked in successfully at ${timeString}`, 'success');
    
    if (attendanceChart) {
        updateCharts();
    }
}

function handleCheckOut() {
    const employeeSelect = document.getElementById('employeeSelect');
    if (!employeeSelect) return;
    
    const selectedEmpId = employeeSelect.value;
    if (!selectedEmpId) {
        showNotification('Please select an employee', 'error');
        return;
    }
    
    const employee = appData.employees.find(emp => emp.id === selectedEmpId);
    if (employee.status !== 'present' || !employee.checkIn) {
        showNotification('Employee must be checked in first', 'warning');
        return;
    }
    
    const now = new Date();
    const timeString = now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' });
    
    employee.checkOut = timeString;
    
    // Calculate work hours
    const checkInTime = new Date(`2025-09-06 ${employee.checkIn}`);
    const checkOutTime = new Date(`2025-09-06 ${timeString}`);
    const workHours = ((checkOutTime - checkInTime) / (1000 * 60 * 60)).toFixed(1);
    employee.workHours = workHours;
    
    updateCheckInOutStatus();
    showNotification(`${employee.name} checked out successfully at ${timeString}`, 'success');
}

function handlePhotoCapture() {
    const photoPreview = document.getElementById('photoPreview');
    if (photoPreview) {
        photoPreview.classList.remove('hidden');
        showNotification('Photo captured successfully', 'success');
    }
}

function updateAttendanceStats() {
    const present = appData.employees.filter(emp => emp.status === 'present').length;
    const absent = appData.employees.filter(emp => emp.status === 'absent').length;
    const onLeave = appData.employees.filter(emp => emp.status === 'on-leave').length;
    
    appData.attendanceStats.presentToday = present;
    appData.attendanceStats.absentToday = absent;
    appData.attendanceStats.onLeave = onLeave;
    
    updateDashboardStats();
}

function updateCharts() {
    if (attendanceChart) {
        attendanceChart.data.datasets[0].data = [
            appData.attendanceStats.presentToday,
            appData.attendanceStats.absentToday,
            appData.attendanceStats.onLeave
        ];
        attendanceChart.update();
    }
    
    if (departmentChart) {
        const departmentData = getDepartmentAttendanceData();
        departmentChart.data.datasets[0].data = departmentData.present;
        departmentChart.data.datasets[1].data = departmentData.absent;
        departmentChart.update();
    }
}

// Leave Management functionality
function initializeLeaveManagement() {
    console.log('Initializing leave management...');
    populateLeaveTypes();
    
    const leaveForm = document.getElementById('leaveForm');
    if (leaveForm) {
        leaveForm.addEventListener('submit', handleLeaveSubmission);
    }
    
    updateLeaveRequests();
}

function populateLeaveTypes() {
    const select = document.getElementById('leaveType');
    if (select) {
        select.innerHTML = '<option value="">Select Leave Type</option>';
        
        appData.leaveTypes.forEach(type => {
            const option = document.createElement('option');
            option.value = type;
            option.textContent = type;
            select.appendChild(option);
        });
    }
}

function handleLeaveSubmission(e) {
    e.preventDefault();
    
    const formData = {
        employeeId: document.getElementById('leaveEmployeeSelect').value,
        leaveType: document.getElementById('leaveType').value,
        startDate: document.getElementById('startDate').value,
        endDate: document.getElementById('endDate').value,
        reason: document.getElementById('leaveReason').value
    };
    
    if (!formData.employeeId) {
        showNotification('Please select an employee', 'error');
        return;
    }
    
    const employee = appData.employees.find(emp => emp.id === formData.employeeId);
    const newRequest = {
        id: 'LR' + String(appData.leaveRequests.length + 1).padStart(3, '0'),
        employeeId: formData.employeeId,
        employeeName: employee.name,
        leaveType: formData.leaveType,
        startDate: formData.startDate,
        endDate: formData.endDate,
        status: 'pending',
        reason: formData.reason
    };
    
    appData.leaveRequests.push(newRequest);
    updateLeaveRequests();
    
    // Reset form
    document.getElementById('leaveForm').reset();
    
    showNotification('Leave request submitted successfully', 'success');
}

function updateLeaveRequests() {
    const container = document.getElementById('leaveRequestsList');
    if (!container) return;
    
    if (appData.leaveRequests.length === 0) {
        container.innerHTML = '<p class="text-secondary">No leave requests found</p>';
        return;
    }
    
    container.innerHTML = appData.leaveRequests.map(request => `
        <div class="leave-request-item">
            <div class="leave-info">
                <h4>${request.employeeName}</h4>
                <div class="leave-details">
                    <div>${request.leaveType} • ${request.startDate} to ${request.endDate}</div>
                    <div>Reason: ${request.reason}</div>
                </div>
            </div>
            <div class="leave-actions">
                <span class="status status--${request.status === 'approved' ? 'success' : request.status === 'pending' ? 'warning' : 'error'}">
                    ${request.status}
                </span>
                ${request.status === 'pending' ? `
                    <button class="btn btn--sm btn--primary" onclick="approveLeave('${request.id}')">Approve</button>
                    <button class="btn btn--sm btn--outline" onclick="rejectLeave('${request.id}')">Reject</button>
                ` : ''}
            </div>
        </div>
    `).join('');
}

function approveLeave(requestId) {
    const request = appData.leaveRequests.find(req => req.id === requestId);
    if (request) {
        request.status = 'approved';
        
        // Update employee status if leave is for today
        const today = new Date().toISOString().split('T')[0];
        if (request.startDate <= today && request.endDate >= today) {
            const employee = appData.employees.find(emp => emp.id === request.employeeId);
            if (employee) {
                employee.status = 'on-leave';
                updateAttendanceStats();
                updateCharts();
            }
        }
        
        updateLeaveRequests();
        showNotification('Leave request approved', 'success');
    }
}

function rejectLeave(requestId) {
    const request = appData.leaveRequests.find(req => req.id === requestId);
    if (request) {
        request.status = 'rejected';
        updateLeaveRequests();
        showNotification('Leave request rejected', 'warning');
    }
}

// Reports functionality
function initializeReports() {
    console.log('Initializing reports...');
    populateReportFilters();
    
    const generateBtn = document.getElementById('generateReport');
    const exportBtn = document.getElementById('exportReport');
    
    if (generateBtn) generateBtn.addEventListener('click', generateReport);
    if (exportBtn) exportBtn.addEventListener('click', exportReport);
}

function populateReportFilters() {
    const deptSelect = document.getElementById('reportDepartment');
    if (deptSelect) {
        deptSelect.innerHTML = '<option value="">All Departments</option>';
        
        appData.departments.forEach(dept => {
            const option = document.createElement('option');
            option.value = dept;
            option.textContent = dept;
            deptSelect.appendChild(option);
        });
    }
    
    // Set default month to current month
    const reportMonth = document.getElementById('reportMonth');
    if (reportMonth) {
        const today = new Date();
        const currentMonth = today.toISOString().slice(0, 7);
        reportMonth.value = currentMonth;
    }
}

function generateReport() {
    const departmentSelect = document.getElementById('reportDepartment');
    const monthSelect = document.getElementById('reportMonth');
    
    const department = departmentSelect ? departmentSelect.value : '';
    const month = monthSelect ? monthSelect.value : '';
    
    let filteredEmployees = appData.employees;
    
    if (department) {
        filteredEmployees = filteredEmployees.filter(emp => emp.department === department);
    }
    
    updateReports(filteredEmployees);
    showNotification('Report generated successfully', 'success');
}

function updateReports(employees = appData.employees) {
    const container = document.getElementById('reportResults');
    if (!container) return;
    
    const tableHtml = `
        <table>
            <thead>
                <tr>
                    <th>Employee ID</th>
                    <th>Name</th>
                    <th>Department</th>
                    <th>Status</th>
                    <th>Check In</th>
                    <th>Check Out</th>
                    <th>Work Hours</th>
                </tr>
            </thead>
            <tbody>
                ${employees.map(emp => `
                    <tr>
                        <td>${emp.id}</td>
                        <td>${emp.name}</td>
                        <td>${emp.department}</td>
                        <td><span class="status status--${emp.status === 'present' ? 'success' : emp.status === 'absent' ? 'error' : 'warning'}">${emp.status}</span></td>
                        <td>${emp.checkIn || '-'}</td>
                        <td>${emp.checkOut || '-'}</td>
                        <td>${emp.workHours} hrs</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
    
    container.innerHTML = tableHtml;
}

function exportReport() {
    const data = appData.employees.map(emp => ({
        'Employee ID': emp.id,
        'Name': emp.name,
        'Department': emp.department,
        'Status': emp.status,
        'Check In': emp.checkIn || '',
        'Check Out': emp.checkOut || '',
        'Work Hours': emp.workHours
    }));
    
    const csvContent = convertToCSV(data);
    downloadCSV(csvContent, 'attendance_report.csv');
    showNotification('Report exported successfully', 'success');
}

function convertToCSV(data) {
    const headers = Object.keys(data[0]).join(',');
    const rows = data.map(row => Object.values(row).join(',')).join('\n');
    return headers + '\n' + rows;
}

function downloadCSV(csvContent, fileName) {
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
}

// Employees functionality
function initializeEmployees() {
    console.log('Initializing employees...');
    populateDepartmentFilter();
    
    const searchInput = document.getElementById('employeeSearch');
    const deptFilter = document.getElementById('departmentFilter');
    
    if (searchInput) searchInput.addEventListener('input', filterEmployees);
    if (deptFilter) deptFilter.addEventListener('change', filterEmployees);
    
    updateEmployeeGrid();
}

function populateDepartmentFilter() {
    const select = document.getElementById('departmentFilter');
    if (select) {
        select.innerHTML = '<option value="">All Departments</option>';
        
        appData.departments.forEach(dept => {
            const option = document.createElement('option');
            option.value = dept;
            option.textContent = dept;
            select.appendChild(option);
        });
    }
}

function filterEmployees() {
    const searchInput = document.getElementById('employeeSearch');
    const deptFilter = document.getElementById('departmentFilter');
    
    const searchTerm = searchInput ? searchInput.value.toLowerCase() : '';
    const departmentFilter = deptFilter ? deptFilter.value : '';
    
    let filtered = appData.employees.filter(emp => {
        const matchesSearch = emp.name.toLowerCase().includes(searchTerm) || 
                            emp.id.toLowerCase().includes(searchTerm) ||
                            emp.role.toLowerCase().includes(searchTerm);
        const matchesDepartment = !departmentFilter || emp.department === departmentFilter;
        
        return matchesSearch && matchesDepartment;
    });
    
    updateEmployeeGrid(filtered);
}

function updateEmployeeGrid(employees = appData.employees) {
    const container = document.getElementById('employeeGrid');
    if (!container) return;
    
    container.innerHTML = employees.map(emp => `
        <div class="employee-card">
            <div class="employee-header">
                <div class="employee-avatar">${emp.name.charAt(0)}</div>
                <div>
                    <div class="employee-name">${emp.name}</div>
                    <div class="employee-role">${emp.role} • ${emp.department}</div>
                </div>
            </div>
            <div class="employee-details">
                <div class="employee-detail">
                    <span>Employee ID:</span>
                    <span>${emp.id}</span>
                </div>
                <div class="employee-detail">
                    <span>Status:</span>
                    <span class="employee-status ${emp.status}">${emp.status}</span>
                </div>
                <div class="employee-detail">
                    <span>Check In:</span>
                    <span>${emp.checkIn || '-'}</span>
                </div>
                <div class="employee-detail">
                    <span>Work Hours:</span>
                    <span>${emp.workHours} hrs</span>
                </div>
            </div>
        </div>
    `).join('');
}

// Settings functionality
function initializeSettings() {
    console.log('Initializing settings...');
    loadSettings();
    
    const settings = ['workingHours', 'gracePeriod', 'autoCheckout', 'enableNotifications'];
    settings.forEach(setting => {
        const element = document.getElementById(setting);
        if (element) {
            element.addEventListener('change', saveSettings);
        }
    });
}

function loadSettings() {
    // Load default settings or from storage
    const totalRecords = document.getElementById('totalRecords');
    if (totalRecords) {
        totalRecords.textContent = appData.employees.length * 30; // Simulate monthly records
    }
}

function saveSettings() {
    showNotification('Settings saved successfully', 'success');
}

// Utility functions
function updateCurrentTime() {
    const now = new Date();
    const timeString = now.toLocaleTimeString('en-US', { 
        hour12: true, 
        hour: '2-digit', 
        minute: '2-digit',
        second: '2-digit'
    });
    const dateString = now.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    
    const timeElement = document.getElementById('currentTime');
    if (timeElement) {
        timeElement.textContent = `${dateString} • ${timeString}`;
    }
}

function simulateLocation() {
    const locations = [
        'Office Building, Floor 5',
        'Conference Room A',
        'Lobby - Main Entrance',
        'Cafeteria Area'
    ];
    
    const randomLocation = locations[Math.floor(Math.random() * locations.length)];
    const locationElement = document.getElementById('currentLocation');
    if (locationElement) {
        locationElement.textContent = randomLocation;
    }
}

function showNotification(message, type = 'success') {
    const notification = document.getElementById('notification');
    const messageElement = document.getElementById('notificationMessage');
    
    if (notification && messageElement) {
        messageElement.textContent = message;
        notification.className = `notification ${type} show`;
        
        // Auto hide after 4 seconds
        setTimeout(() => {
            hideNotification();
        }, 4000);
    }
}

function hideNotification() {
    const notification = document.getElementById('notification');
    if (notification) {
        notification.classList.remove('show');
    }
}

// Add window resize handler for charts
window.addEventListener('resize', function() {
    if (attendanceChart) attendanceChart.resize();
    if (departmentChart) departmentChart.resize();
});