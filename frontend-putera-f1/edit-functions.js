/**
 * EDIT FUNCTIONS FOR CLUBS AND MEMBERS - FIXED VERSION
 * Ferrari F1 Theme by Putera
 */

// Global variables to store clubs for member editing
let allClubs = [];

// ====================================
// CLUB EDIT FUNCTIONS
// ====================================

function openEditClubModal(clubId, clubName, category, description, advisor) {
    document.getElementById('editClubId').value = clubId;
    document.getElementById('editClubName').value = clubName;
    document.getElementById('editClubCategory').value = category;
    document.getElementById('editClubDescription').value = description;
    document.getElementById('editClubAdvisor').value = advisor;
    
    document.getElementById('editClubModal').style.display = 'block';
}

function closeEditClubModal() {
    document.getElementById('editClubModal').style.display = 'none';
}

async function updateClub() {
    const clubId = document.getElementById('editClubId').value;
    const clubData = {
        club_name: document.getElementById('editClubName').value,
        club_category: document.getElementById('editClubCategory').value,  // FIXED: was 'category'
        description: document.getElementById('editClubDescription').value,
        advisor_name: document.getElementById('editClubAdvisor').value
    };

    try {
        const response = await fetch(`http://localhost/api.php/clubs/${clubId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(clubData)
        });

        const data = await response.json();

        if (data.message || data.success) {
            showAlert('✅ TEAM UPDATED SUCCESSFULLY!', 'success');
            closeEditClubModal();
            loadClubs(); // Reload the clubs table
        } else {
            showAlert('❌ ERROR: ' + (data.error || 'Failed to update team'), 'error');
        }
    } catch (error) {
        showAlert('❌ CONNECTION ERROR: Could not update team', 'error');
        console.error('Error:', error);
    }
}

// ====================================
// MEMBER EDIT FUNCTIONS
// ====================================

function openEditMemberModal(memberId, studentId, fullName, email, phone, clubId, membershipType) {
    document.getElementById('editMemberId').value = memberId;
    document.getElementById('editMemberStudentId').value = studentId;
    document.getElementById('editMemberFullName').value = fullName;
    document.getElementById('editMemberEmail').value = email;
    document.getElementById('editMemberPhone').value = phone || '';
    document.getElementById('editMemberType').value = membershipType;
    
    // Populate clubs dropdown
    const clubSelect = document.getElementById('editMemberClub');
    clubSelect.innerHTML = '<option value="">Select Team</option>';
    allClubs.forEach(club => {
        const option = document.createElement('option');
        option.value = club.club_id;
        option.textContent = club.club_name;
        if (club.club_id == clubId) {
            option.selected = true;
        }
        clubSelect.appendChild(option);
    });
    
    document.getElementById('editMemberModal').style.display = 'block';
}

function closeEditMemberModal() {
    document.getElementById('editMemberModal').style.display = 'none';
}

async function updateMember() {
    const memberId = document.getElementById('editMemberId').value;
    const memberData = {
        student_id: document.getElementById('editMemberStudentId').value,
        full_name: document.getElementById('editMemberFullName').value,
        email: document.getElementById('editMemberEmail').value,
        phone_number: document.getElementById('editMemberPhone').value,
        club_id: document.getElementById('editMemberClub').value,
        membership_type: document.getElementById('editMemberType').value
    };

    try {
        const response = await fetch(`http://localhost/api.php/members/${memberId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(memberData)
        });

        const data = await response.json();

        if (data.message || data.success) {
            showAlert('✅ RACER UPDATED SUCCESSFULLY!', 'success');
            closeEditMemberModal();
            loadMembers(); // Reload the members table
        } else {
            showAlert('❌ ERROR: ' + (data.error || 'Failed to update racer'), 'error');
        }
    } catch (error) {
        showAlert('❌ CONNECTION ERROR: Could not update racer', 'error');
        console.error('Error:', error);
    }
}

// ====================================
// LOAD DATA WITH EDIT BUTTONS
// ====================================

async function loadClubs() {
    try {
        const response = await fetch('http://localhost/api.php/clubs');
        const result = await response.json();
        
        // FIXED: Handle {success, data} response format
        const clubs = result.data || result;
        allClubs = clubs; // Store for member editing
        
        const tbody = document.getElementById('clubsTableBody');
        if (clubs.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;">NO TEAMS FOUND</td></tr>';
            return;
        }

        tbody.innerHTML = clubs.map(club => `
            <tr>
                <td>${club.club_name}</td>
                <td>${club.club_category}</td>
                <td>${club.description}</td>
                <td>${club.advisor_name}</td>
                <td class="action-buttons">
                    <button class="btn-edit" onclick="openEditClubModal(
                        ${club.club_id},
                        '${club.club_name.replace(/'/g, "\\'")}',
                        '${club.club_category}',
                        '${club.description.replace(/'/g, "\\'")}',
                        '${club.advisor_name.replace(/'/g, "\\'")}'
                    )">✏️ EDIT</button>
                    <button class="btn-delete" onclick="deleteClub(${club.club_id})">🗑️ DELETE</button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading clubs:', error);
        document.getElementById('clubsTableBody').innerHTML = 
            '<tr><td colspan="5" style="text-align:center;color:#ff0000;">ERROR LOADING TEAMS</td></tr>';
    }
}

async function loadMembers() {
    try {
        const response = await fetch('http://localhost/api.php/members');
        const result = await response.json();
        
        // FIXED: Handle {success, data} response format
        const members = result.data || result;
        
        const tbody = document.getElementById('membersTableBody');
        if (members.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;">NO RACERS FOUND</td></tr>';
            return;
        }

        tbody.innerHTML = members.map(member => `
            <tr>
                <td>${member.student_id}</td>
                <td>${member.full_name}</td>
                <td>${member.email}</td>
                <td>${member.club_name || 'N/A'}</td>
                <td>${member.membership_type}</td>
                <td class="action-buttons">
                    <button class="btn-edit" onclick="openEditMemberModal(
                        ${member.member_id},
                        '${member.student_id}',
                        '${member.full_name.replace(/'/g, "\\'")}',
                        '${member.email}',
                        '${member.phone_number || ''}',
                        ${member.club_id},
                        '${member.membership_type}'
                    )">✏️ EDIT</button>
                    <button class="btn-delete" onclick="deleteMember(${member.member_id})">🗑️ DELETE</button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading members:', error);
        document.getElementById('membersTableBody').innerHTML = 
            '<tr><td colspan="6" style="text-align:center;color:#ff0000;">ERROR LOADING RACERS</td></tr>';
    }
}

// Close modal when clicking outside
window.onclick = function(event) {
    const clubModal = document.getElementById('editClubModal');
    const memberModal = document.getElementById('editMemberModal');
    if (event.target == clubModal) {
        closeEditClubModal();
    }
    if (event.target == memberModal) {
        closeEditMemberModal();
    }
}

// Load data on page load
document.addEventListener('DOMContentLoaded', function() {
    loadClubs();
    loadMembers();
});
