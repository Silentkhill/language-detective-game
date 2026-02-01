/**
 * Teacher Dashboard Logic
 * Manages class settings, student overview, concerns, and stats.
 * In local mode, shows demo data.
 */

document.addEventListener('DOMContentLoaded', () => {
    // Check auth
    const role = sessionStorage.getItem('role');
    if (role !== 'teacher') {
        // Allow access for demo purposes
        console.log('Dashboard accessed in demo mode');
    }

    const teacherName = sessionStorage.getItem('teacherEmail') || 'Demo Teacher';
    document.getElementById('teacher-name').textContent = teacherName;

    // Logout
    document.getElementById('logout-btn').addEventListener('click', () => {
        sessionStorage.clear();
        window.location.href = 'login.html';
    });

    // Settings: accuracy slider
    const accuracySlider = document.getElementById('setting-accuracy');
    const accuracyValue = document.getElementById('accuracy-value');
    accuracySlider.addEventListener('input', () => {
        accuracyValue.textContent = `${accuracySlider.value}%`;
    });

    // Save settings
    document.getElementById('save-settings-btn').addEventListener('click', () => {
        const settings = {
            targetLanguages: [document.getElementById('setting-language').value],
            accuracyThreshold: parseInt(accuracySlider.value),
            phraseComplexity: document.getElementById('setting-complexity').value,
            allowPracticeMode: document.getElementById('setting-practice').checked,
            timerMultiplier: parseFloat(document.getElementById('setting-timer').value)
        };

        // Save to Firebase or local
        if (FIREBASE_ENABLED) {
            // FirebaseService.saveClassSettings(classId, settings)
        }

        // Store locally for the game to read
        sessionStorage.setItem('classSettings', JSON.stringify({ settings }));
        alert('Settings saved!');
    });

    // Load demo data
    loadDemoData();
});

/**
 * Load demo student data for the dashboard
 * In production, this would fetch from Firestore
 */
function loadDemoData() {
    const demoStudents = [
        {
            name: 'Alice Chen',
            cefrLevel: 'A2',
            casesCompleted: 5,
            avgAccuracy: 72,
            lastActive: '2 hours ago',
            concerns: []
        },
        {
            name: 'Bob Martinez',
            cefrLevel: 'A1',
            casesCompleted: 3,
            avgAccuracy: 54,
            lastActive: '1 day ago',
            concerns: [
                { type: 'accuracy_drop', detail: 'Recent accuracy (42%) is below average (54%)' }
            ]
        },
        {
            name: 'Charlie Kim',
            cefrLevel: 'B1',
            casesCompleted: 8,
            avgAccuracy: 81,
            lastActive: '30 min ago',
            concerns: []
        },
        {
            name: 'Diana Patel',
            cefrLevel: 'Pre-A1',
            casesCompleted: 1,
            avgAccuracy: 35,
            lastActive: '3 days ago',
            concerns: [
                { type: 'low_accuracy', detail: 'Overall accuracy is very low (35%)' },
                { type: 'low_engagement', detail: 'Only 1 case completed, last active 3 days ago' }
            ]
        },
        {
            name: 'Ethan Wright',
            cefrLevel: 'A1',
            casesCompleted: 4,
            avgAccuracy: 58,
            lastActive: '5 hours ago',
            concerns: [
                { type: 'practice_reliance', detail: 'Student is using practice mode for most attempts' }
            ]
        }
    ];

    renderStudents(demoStudents);
    renderConcerns(demoStudents);
    renderStats(demoStudents);
    document.getElementById('student-count').textContent = demoStudents.length;
}

function renderStudents(students) {
    const tbody = document.getElementById('students-body');
    tbody.innerHTML = '';

    students.forEach(student => {
        const cefrClass = `cefr-${student.cefrLevel.toLowerCase().replace('-', '')}`;
        const concernBadge = student.concerns.length > 0
            ? `<span style="color: var(--secondary); font-weight: bold;">${student.concerns.length}</span>`
            : '<span style="color: var(--success);">None</span>';

        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${student.name}</td>
            <td><span class="${cefrClass}" style="font-weight: bold;">${student.cefrLevel}</span></td>
            <td>${student.casesCompleted}</td>
            <td>${student.avgAccuracy}%</td>
            <td>${student.lastActive}</td>
            <td>${concernBadge}</td>
        `;
        tbody.appendChild(row);
    });
}

function renderConcerns(students) {
    const container = document.getElementById('concerns-list');
    const allConcerns = [];

    students.forEach(student => {
        student.concerns.forEach(concern => {
            allConcerns.push({ student: student.name, ...concern });
        });
    });

    document.getElementById('concern-count').textContent = allConcerns.length;

    if (allConcerns.length === 0) {
        container.innerHTML = '<p class="empty-state">No concerns detected. All students are progressing well.</p>';
        return;
    }

    container.innerHTML = '';
    allConcerns.forEach(concern => {
        const typeLabels = {
            accuracy_drop: 'Accuracy Dropping',
            low_accuracy: 'Low Accuracy',
            practice_reliance: 'Practice Mode Reliance',
            no_progression: 'No CEFR Progression',
            low_engagement: 'Low Engagement',
            stuck: 'Stuck on Case'
        };

        const div = document.createElement('div');
        div.className = 'concern-item';
        div.innerHTML = `
            <span class="concern-student">${concern.student}</span>
            <span class="concern-type">${typeLabels[concern.type] || concern.type}</span>
            <div class="concern-detail">${concern.detail}</div>
        `;
        container.appendChild(div);
    });
}

function renderStats(students) {
    // Average CEFR
    const cefrOrder = ['Pre-A1', 'A1', 'A2', 'B1', 'B2'];
    const cefrScores = students.map(s => cefrOrder.indexOf(s.cefrLevel));
    const avgCefrIndex = Math.round(cefrScores.reduce((a, b) => a + b, 0) / cefrScores.length);
    document.getElementById('stat-avg-cefr').textContent = cefrOrder[avgCefrIndex] || '—';

    // Total cases
    const totalCases = students.reduce((sum, s) => sum + s.casesCompleted, 0);
    document.getElementById('stat-total-cases').textContent = totalCases;

    // Avg accuracy
    const avgAcc = Math.round(students.reduce((sum, s) => sum + s.avgAccuracy, 0) / students.length);
    document.getElementById('stat-avg-accuracy').textContent = `${avgAcc}%`;

    // Win rate (demo: estimate from accuracy)
    const estWinRate = Math.round(avgAcc * 0.8);
    document.getElementById('stat-win-rate').textContent = `${estWinRate}%`;
}
