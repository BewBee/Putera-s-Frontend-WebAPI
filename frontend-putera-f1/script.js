// DEBUGGING VERSION - Shows console messages to help find problems
const API_URL = 'http://localhost/api.php';

console.log('=== SCRIPT LOADED ===');
console.log('API URL:', API_URL);

async function loadStatistics() {
    console.log('Attempting to load statistics...');
    try {
        console.log('Fetching from:', API_URL + '/statistics');
        const response = await fetch(API_URL + '/statistics');
        console.log('Response status:', response.status);
        console.log('Response OK:', response.ok);
        
        const result = await response.json();
        console.log('Statistics result:', result);
        
        if (result.success) {
            console.log('SUCCESS! Updating DOM elements...');
            document.getElementById('totalClubs').textContent = result.data.totalClubs;
            document.getElementById('totalMembers').textContent = result.data.totalMembers;
            const activeClubs = result.data.membersByClub.filter(club => club.member_count > 0).length;
            document.getElementById('activeClubs').textContent = activeClubs;
            console.log('Statistics loaded successfully!');
        } else {
            console.error('Result success is false');
        }
    } catch (error) {
        console.error('ERROR loading statistics:', error);
        console.error('Error details:', error.message);
        alert('Cannot connect to backend!\n\nCheck:\n1. Is XAMPP running?\n2. Is api.php in htdocs?\n3. Did you import database?\n\nPress F12 and check Console for details.');
    }
}

async function loadClubs() {
    console.log('Attempting to load clubs...');
    try {
        console.log('Fetching from:', API_URL + '/clubs');
        const response = await fetch(API_URL + '/clubs');
        console.log('Response status:', response.status);
        
        const result = await response.json();
        console.log('Clubs result:', result);
        console.log('Number of clubs:', result.data ? result.data.length : 0);
        
        const container = document.getElementById('clubsContainer');
        if (result.success && result.data.length > 0) {
            console.log('Rendering', result.data.length, 'clubs...');
            container.innerHTML = result.data.map(club => `
                <div class="club-card">
                    <h3>${club.club_name}</h3>
                    <span class="club-category">${club.club_category}</span>
                    <p>${club.description || 'No description'}</p>
                    <p class="club-advisor">Advisor: ${club.advisor_name || 'Not assigned'}</p>
                </div>
            `).join('');
            console.log('Clubs loaded successfully!');
        } else {
            console.log('No clubs found');
            container.innerHTML = '<p>No clubs available</p>';
        }
    } catch (error) {
        console.error('ERROR loading clubs:', error);
        console.error('Error details:', error.message);
    }
}

async function registerClub(event) {
    event.preventDefault();
    console.log('Attempting to register club...');
    
    const formData = {
        club_name: document.getElementById('clubName').value,
        club_category: document.getElementById('clubCategory').value,
        description: document.getElementById('description').value,
        advisor_name: document.getElementById('advisorName').value
    };
    
    console.log('Form data:', formData);
    
    try {
        const response = await fetch(API_URL + '/clubs', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        });
        
        console.log('Response status:', response.status);
        const result = await response.json();
        console.log('Result:', result);
        
        if (result.success) {
            showAlert('Club registered successfully', 'success');
            document.getElementById('clubForm').reset();
            setTimeout(() => window.location.href = 'view-report.html', 1500);
        } else {
            showAlert('Failed: ' + (result.error || 'Unknown error'), 'error');
        }
    } catch (error) {
        console.error('ERROR:', error);
        showAlert('Failed to register club', 'error');
    }
}

async function registerMember(event) {
    event.preventDefault();
    console.log('Attempting to register member...');
    
    const formData = {
        student_id: document.getElementById('studentId').value,
        full_name: document.getElementById('fullName').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        club_id: document.getElementById('clubSelect').value,
        membership_type: document.getElementById('membershipType').value
    };
    
    console.log('Form data:', formData);
    
    try {
        const response = await fetch(API_URL + '/members', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        });
        
        console.log('Response status:', response.status);
        const result = await response.json();
        console.log('Result:', result);
        
        if (result.success) {
            showAlert('Member registered successfully', 'success');
            document.getElementById('memberForm').reset();
            setTimeout(() => window.location.href = 'view-report.html', 1500);
        } else {
            showAlert('Failed: ' + (result.error || 'Unknown error'), 'error');
        }
    } catch (error) {
        console.error('ERROR:', error);
        showAlert('Failed to register member', 'error');
    }
}

async function loadClubsForSelect() {
    console.log('Loading clubs for select dropdown...');
    try {
        const response = await fetch(API_URL + '/clubs');
        const result = await response.json();
        console.log('Clubs for select:', result);
        
        const select = document.getElementById('clubSelect');
        if (result.success && result.data.length > 0) {
            select.innerHTML = '<option value="">Select a Club</option>' +
                result.data.map(club => `<option value="${club.club_id}">${club.club_name}</option>`).join('');
            console.log('Dropdown populated with', result.data.length, 'clubs');
        } else {
            console.log('No clubs to populate dropdown');
        }
    } catch (error) {
        console.error('ERROR:', error);
    }
}

async function loadClubsReport() {
    console.log('Loading clubs report...');
    try {
        const response = await fetch(API_URL + '/clubs');
        const result = await response.json();
        console.log('Clubs report:', result);
        
        const tbody = document.getElementById('clubsTableBody');
        if (result.success && result.data.length > 0) {
            tbody.innerHTML = result.data.map(club => `
                <tr>
                    <td>${club.club_name}</td>
                    <td>${club.club_category}</td>
                    <td>${club.description || 'N/A'}</td>
                    <td>${club.advisor_name || 'N/A'}</td>
                    <td>
                        <button class="btn-delete" onclick="deleteClub(${club.club_id})">Delete</button>
                    </td>
                </tr>
            `).join('');
            console.log('Table populated with', result.data.length, 'clubs');
        } else {
            tbody.innerHTML = '<tr><td colspan="5">No clubs found</td></tr>';
        }
    } catch (error) {
        console.error('ERROR:', error);
    }
}

async function loadMembersReport() {
    console.log('Loading members report...');
    try {
        const response = await fetch(API_URL + '/members');
        const result = await response.json();
        console.log('Members report:', result);
        
        const tbody = document.getElementById('membersTableBody');
        if (result.success && result.data.length > 0) {
            tbody.innerHTML = result.data.map(member => `
                <tr>
                    <td>${member.student_id}</td>
                    <td>${member.full_name}</td>
                    <td>${member.email}</td>
                    <td>${member.club_name || 'N/A'}</td>
                    <td>${member.membership_type}</td>
                    <td>
                        <button class="btn-delete" onclick="deleteMember(${member.member_id})">Delete</button>
                    </td>
                </tr>
            `).join('');
            console.log('Table populated with', result.data.length, 'members');
        } else {
            tbody.innerHTML = '<tr><td colspan="6">No members found</td></tr>';
        }
    } catch (error) {
        console.error('ERROR:', error);
    }
}

async function deleteClub(id) {
    if (!confirm('Delete this club?')) return;
    console.log('Deleting club:', id);
    try {
        const response = await fetch(API_URL + '/clubs/' + id, { method: 'DELETE' });
        const result = await response.json();
        console.log('Delete result:', result);
        loadClubsReport();
    } catch (error) {
        console.error('ERROR:', error);
    }
}

async function deleteMember(id) {
    if (!confirm('Delete this member?')) return;
    console.log('Deleting member:', id);
    try {
        const response = await fetch(API_URL + '/members/' + id, { method: 'DELETE' });
        const result = await response.json();
        console.log('Delete result:', result);
        loadMembersReport();
    } catch (error) {
        console.error('ERROR:', error);
    }
}

function showAlert(message, type) {
    const alert = document.getElementById('alert');
    if (alert) {
        alert.textContent = message;
        alert.className = `alert alert-${type} show`;
        setTimeout(() => alert.classList.remove('show'), 3000);
    }
}

document.addEventListener('DOMContentLoaded', function() {
    console.log('=== PAGE LOADED ===');
    console.log('Current page:', window.location.pathname);
    console.log('API URL configured as:', API_URL);
    
    const page = window.location.pathname.split('/').pop();
    console.log('Page name:', page);
    
    if (page === 'index.html' || page === '') {
        console.log('Loading home page data...');
        loadStatistics();
        loadClubs();
    } else if (page === 'member-registration.html') {
        console.log('Loading member registration page...');
        loadClubsForSelect();
    } else if (page === 'view-report.html') {
        console.log('Loading reports page...');
        loadClubsReport();
        loadMembersReport();
    }
});

console.log('=== SCRIPT SETUP COMPLETE ===');
