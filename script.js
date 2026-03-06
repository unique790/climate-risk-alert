// API Base URL
const API_BASE_URL = 'http://localhost:5000/api';

// Global variables
let userLocation = null;
let cellTowers = [];

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    // Check which page we're on
    if (window.location.pathname.includes('admin.html')) {
        initializeAdminPage();
    } else {
        initializeRegistrationPage();
    }
});

// Registration Page Functions
function initializeRegistrationPage() {
    detectLocation();
    setupRegistrationForm();
    setupLocationMethodToggle();
}

function detectLocation() {
    const statusElement = document.getElementById('locationStatus');
    if (!statusElement) return;
    
    const statusIcon = statusElement.querySelector('.status-icon');
    const statusText = statusElement.querySelector('.status-text');
    
    // Try GPS first
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            function(position) {
                userLocation = {
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude,
                    accuracy: position.coords.accuracy
                };
                
                statusIcon.textContent = '✅';
                statusText.textContent = `Location detected via GPS (Accuracy: ${Math.round(position.coords.accuracy)}m)`;
                
                // Update radio button
                document.querySelector('input[value="gps"]').checked = true;
            },
            function(error) {
                console.log('GPS error:', error);
                // Fallback to cell tower detection
                detectCellTowerLocation();
            }
        );
    } else {
        detectCellTowerLocation();
    }
}

function detectCellTowerLocation() {
    const statusElement = document.getElementById('locationStatus');
    if (!statusElement) return;
    
    const statusIcon = statusElement.querySelector('.status-icon');
    const statusText = statusElement.querySelector('.status-text');
    
    // Simulate cell tower detection
    // In production, you'd use Navigator.connect or a third-party API
    setTimeout(() => {
        // Simulated cell towers
        cellTowers = [
            { tower_id: 'tower_1', signal_strength: -75 },
            { tower_id: 'tower_2', signal_strength: -82 },
            { tower_id: 'tower_3', signal_strength: -91 }
        ];
        
        statusIcon.textContent = '📡';
        statusText.textContent = 'Location detected via cell tower triangulation';
        
        // Update radio button
        document.querySelector('input[value="cell"]').checked = true;
        document.getElementById('cellTowerInfo').style.display = 'block';
    }, 2000);
}

function setupLocationMethodToggle() {
    const radios = document.querySelectorAll('input[name="locationMethod"]');
    const cellInfo = document.getElementById('cellTowerInfo');
    
    radios.forEach(radio => {
        radio.addEventListener('change', function() {
            if (this.value === 'cell') {
                cellInfo.style.display = 'block';
                if (!cellTowers.length) {
                    detectCellTowerLocation();
                }
            } else {
                cellInfo.style.display = 'none';
            }
        });
    });
}

function setupRegistrationForm() {
    const form = document.getElementById('registrationForm');
    if (!form) return;
    
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const registerBtn = document.getElementById('registerBtn');
        const btnText = registerBtn.querySelector('.btn-text');
        const spinner = registerBtn.querySelector('.loading-spinner');
        
        // Show loading state
        registerBtn.disabled = true;
        btnText.textContent = 'Registering...';
        spinner.style.display = 'inline';
        
        // Get form data
        const formData = {
            name: document.getElementById('name').value,
            phone: document.getElementById('phone').value,
            email: document.getElementById('email').value,
            locationMethod: document.querySelector('input[name="locationMethod"]:checked').value
        };
        
        // Add location data
        if (userLocation) {
            formData.latitude = userLocation.latitude;
            formData.longitude = userLocation.longitude;
        }
        
        if (cellTowers.length) {
            formData.cellTowers = cellTowers;
        }
        
        try {
            const response = await fetch(`${API_BASE_URL}/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });
            
            const data = await response.json();
            
            if (response.ok) {
                alert('✅ Registration successful! You will receive a welcome SMS shortly.');
                form.reset();
            } else {
                alert('❌ Registration failed: ' + data.error);
            }
        } catch (error) {
            console.error('Error:', error);
            alert('❌ Registration failed. Please try again.');
        } finally {
            // Reset button state
            registerBtn.disabled = false;
            btnText.textContent = 'Register for Alerts';
            spinner.style.display = 'none';
        }
    });
}

// Admin Page Functions
function initializeAdminPage() {
    loadAlerts();
    loadUsers();
    setupAlertForm();
    setupAlertPreview();
}

function showTab(tabId) {
    // Hide all tabs
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Remove active class from all buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Show selected tab
    document.getElementById(tabId).classList.add('active');
    
    // Add active class to clicked button
    event.target.classList.add('active');
}

function setupAlertForm() {
    const form = document.getElementById('alertForm');
    if (!form) return;
    
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const sendBtn = document.getElementById('sendAlertBtn');
        const btnText = sendBtn.querySelector('.btn-text');
        const spinner = sendBtn.querySelector('.loading-spinner');
        
        // Show loading state
        sendBtn.disabled = true;
        btnText.textContent = 'Sending...';
        spinner.style.display = 'inline';
        
        const formData = {
            title: document.getElementById('alertTitle').value,
            description: document.getElementById('alertDescription').value,
            severity: document.getElementById('severity').value,
            affectedArea: document.getElementById('affectedArea').value,
            latitude: parseFloat(document.getElementById('latitude').value),
            longitude: parseFloat(document.getElementById('longitude').value),
            radiusKm: parseFloat(document.getElementById('radiusKm').value)
        };
        
        try {
            const response = await fetch(`${API_BASE_URL}/send-alert`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });
            
            const data = await response.json();
            
            if (response.ok) {
                alert(`✅ Alert sent successfully!\nSent to ${data.sent_count} people in affected area.`);
                form.reset();
                loadAlerts(); // Refresh alerts list
            } else {
                alert('❌ Failed to send alert: ' + data.error);
            }
        } catch (error) {
            console.error('Error:', error);
            alert('❌ Failed to send alert. Please try again.');
        } finally {
            // Reset button state
            sendBtn.disabled = false;
            btnText.textContent = '🚨 Send Alert';
            spinner.style.display = 'none';
        }
    });
}

function setupAlertPreview() {
    const titleInput = document.getElementById('alertTitle');
    const descInput = document.getElementById('alertDescription');
    const severitySelect = document.getElementById('severity');
    const areaInput = document.getElementById('affectedArea');
    
    if (titleInput) {
        titleInput.addEventListener('input', updatePreview);
    }
    if (descInput) {
        descInput.addEventListener('input', updatePreview);
    }
    if (severitySelect) {
        severitySelect.addEventListener('change', updatePreview);
    }
    if (areaInput) {
        areaInput.addEventListener('input', updatePreview);
    }
}

function updatePreview() {
    const severity = document.getElementById('severity').value;
    const severityMap = {
        'critical': '🔴 CRITICAL',
        'high': '🟠 HIGH',
        'medium': '🟡 MEDIUM',
        'low': '🟢 LOW'
    };
    
    document.getElementById('previewSeverity').textContent = severityMap[severity] || '🔴 CRITICAL';
    document.getElementById('previewTitle').textContent = document.getElementById('alertTitle').value || 'Alert Title';
    document.getElementById('previewDescription').textContent = document.getElementById('alertDescription').value || 'Alert description...';
    document.getElementById('previewArea').textContent = `Affected Area: ${document.getElementById('affectedArea').value || 'Not specified'}`;
}

function useCurrentLocation() {
    const checkbox = document.getElementById('useCurrentLocation');
    if (checkbox.checked && navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            function(position) {
                document.getElementById('latitude').value = position.coords.latitude;
                document.getElementById('longitude').value = position.coords.longitude;
            },
            function(error) {
                alert('Could not get current location: ' + error.message);
                checkbox.checked = false;
            }
        );
    }
}

async function loadAlerts() {
    const alertsList = document.getElementById('alertsList');
    if (!alertsList) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/alerts`);
        const alerts = await response.json();
        
        if (alerts.length === 0) {
            alertsList.innerHTML = '<p class="no-data">No alerts sent yet.</p>';
            return;
        }
        
        alertsList.innerHTML = alerts.map(alert => `
            <div class="alert-item">
                <div class="alert-info">
                    <h4>${alert.title}</h4>
                    <p>${alert.description}</p>
                    <div class="alert-meta">
                        <span class="severity-badge severity-${alert.severity}">${alert.severity.toUpperCase()}</span>
                        <span>📍 ${alert.affected_area}</span>
                        <span>📅 ${alert.created_at}</span>
                        <span>📱 Sent to ${alert.sent_to_count} people</span>
                    </div>
                </div>
            </div>
        `).join('');
        
    } catch (error) {
        console.error('Error loading alerts:', error);
        alertsList.innerHTML = '<p class="error">Failed to load alerts.</p>';
    }
}

async function loadUsers() {
    const usersList = document.getElementById('usersList');
    const totalUsersEl = document.getElementById('totalUsers');
    const gpsUsersEl = document.getElementById('gpsUsers');
    const cellUsersEl = document.getElementById('cellUsers');
    
    if (!usersList) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/users`);
        const users = await response.json();
        
        // Update stats
        totalUsersEl.textContent = users.length;
        gpsUsersEl.textContent = users.filter(u => u.location_method === 'gps').length;
        cellUsersEl.textContent = users.filter(u => u.location_method === 'cell_tower').length;
        
        if (users.length === 0) {
            usersList.innerHTML = '<p class="no-data">No users registered yet.</p>';
            return;
        }
        
        usersList.innerHTML = users.map(user => `
            <div class="user-item">
                <div class="user-info">
                    <h4>${user.name}</h4>
                    <p>📱 ${user.phone}</p>
                    <p>📧 ${user.email || 'Not provided'}</p>
                    <div class="user-meta">
                        <span class="location-badge">${user.location_method === 'gps' ? '📍 GPS' : '📡 Cell Tower'}</span>
                        <span>📍 ${user.latitude ? user.latitude.toFixed(4) : 'N/A'}, ${user.longitude ? user.longitude.toFixed(4) : 'N/A'}</span>
                        <span>📅 Registered: ${user.registered_at}</span>
                        <span>🚨 Alerts received: ${user.alerts_received}</span>
                    </div>
                </div>
            </div>
        `).join('');
        
    } catch (error) {
        console.error('Error loading users:', error);
        usersList.innerHTML = '<p class="error">Failed to load users.</p>';
    }
}

// Auto-refresh data every 30 seconds on admin page
if (window.location.pathname.includes('admin.html')) {
    setInterval(() => {
        loadAlerts();
        loadUsers();
    }, 30000);
}