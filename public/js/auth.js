/**
 * Authentication Logic
 * Handles student/teacher login and redirects.
 */

document.addEventListener('DOMContentLoaded', () => {
    // Role tab switching
    const roleTabs = document.querySelectorAll('.role-tab');
    const studentForm = document.getElementById('student-form');
    const teacherForm = document.getElementById('teacher-form');
    const errorMsg = document.getElementById('login-error');

    roleTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            roleTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            if (tab.dataset.role === 'student') {
                studentForm.classList.add('active');
                teacherForm.classList.remove('active');
            } else {
                teacherForm.classList.add('active');
                studentForm.classList.remove('active');
            }
            errorMsg.classList.add('hidden');
        });
    });

    // Student login
    studentForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('student-name').value.trim();
        const classCode = document.getElementById('class-code').value.trim();

        if (!name || !classCode) {
            showError('Please fill in all fields.');
            return;
        }

        try {
            // In local mode, just store name and redirect
            sessionStorage.setItem('playerName', name);
            sessionStorage.setItem('classCode', classCode);
            sessionStorage.setItem('role', 'student');

            // Try to load class settings
            const classSettings = await FirebaseService.getClassSettings(classCode);
            if (classSettings) {
                sessionStorage.setItem('classSettings', JSON.stringify(classSettings));
            }

            window.location.href = 'index.html';
        } catch (err) {
            showError('Login failed. Please check your class code.');
        }
    });

    // Teacher login
    teacherForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('teacher-email').value.trim();
        const password = document.getElementById('teacher-password').value.trim();

        if (!email || !password) {
            showError('Please fill in all fields.');
            return;
        }

        try {
            await FirebaseService.signIn(email, password);
            sessionStorage.setItem('role', 'teacher');
            sessionStorage.setItem('teacherEmail', email);
            window.location.href = 'dashboard.html';
        } catch (err) {
            showError('Invalid email or password.');
        }
    });

    function showError(msg) {
        errorMsg.textContent = msg;
        errorMsg.classList.remove('hidden');
    }
});
