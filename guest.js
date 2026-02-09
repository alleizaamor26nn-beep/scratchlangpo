document.addEventListener('DOMContentLoaded', () => {
    // --- SAMPLE DATA ---
    const events = [
        { id: 1, title: "Web Dev Quiz 1", date: new Date(2026, 1, 10), type: "course", category: "7days" },
        { id: 2, title: "Guest Lecture: AI Ethics", date: new Date(2026, 1, 15), type: "site", category: "30days" },
        { id: 3, title: "Final Project Submission", date: new Date(2026, 1, 5), type: "course", category: "overdue" },
        { id: 4, title: "UX Design Workshop", date: new Date(2026, 1, 20), type: "category", category: "30days" },
        { id: 5, title: "Python Basics Exam", date: new Date(2026, 2, 5), type: "user", category: "next_month" }
    ];

    let currentMonth = new Date().getMonth();
    let currentYear = new Date().getFullYear();

    // Visibility per event type
    let visibleTypes = {
        site: true,
        category: true,
        course: true,
        group: true,
        user: true
    };

    // --- DOM ELEMENTS ---
    const timelineContent = document.getElementById('timeline-content');
    const tabBtns = document.querySelectorAll('.tab-btn');
    const timelineSearch = document.getElementById('timeline-search');

    const calendarSection = document.getElementById('calendar-section');
    const calRenderArea = document.getElementById('calendar-render-area');
    const monthYearText = document.getElementById('calendar-month-year');

    const dashboardMain = document.getElementById('dashboard-main-content');
    const fullCalBtn = document.getElementById('full-calendar-btn');
    const backBtn = document.getElementById('back-to-dashboard');
    const calSorting = document.getElementById('calendar-sorting');
    const sidebarDash = document.getElementById('sidebar-dashboard-view');
    const sidebarCal = document.getElementById('sidebar-calendar-view');

    const drawer = document.getElementById('right-drawer');
    const overlay = document.getElementById('overlay');

    // --- DRAWER ---
    document.getElementById('drawer-toggle').onclick = () => {
        drawer.classList.add('open');
        overlay.classList.add('show');
    };

    const closeDrawer = () => {
        drawer.classList.remove('open');
        overlay.classList.remove('show');
    };

    document.getElementById('drawer-close').onclick = closeDrawer;
    overlay.onclick = closeDrawer;

    // --- TIMELINE ---
    function renderTimeline(filter = 'all', search = '') {
        const filtered = events.filter(e => {
            const matchesTab = filter === 'all' || e.category === filter;
            const matchesSearch = e.title.toLowerCase().includes(search.toLowerCase());
            const isVisible = visibleTypes[e.type];
            return matchesTab && matchesSearch && isVisible;
        });

        if (!filtered.length) {
            timelineContent.innerHTML = `<div class="empty-state">No activities found</div>`;
            return;
        }

        timelineContent.innerHTML = filtered.map(e => `
            <div class="timeline-item" style="border-left-color: var(--${e.type})">
                <div>
                    <strong>${e.title}</strong>
                    <small class="text-muted">${e.date.toDateString()}</small>
                </div>
                <span class="badge-guest">${e.type}</span>
            </div>
        `).join('');
    }

    tabBtns.forEach(btn => {
        btn.onclick = () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderTimeline(btn.dataset.filter, timelineSearch.value);
        };
    });

    timelineSearch.oninput = e => {
        const activeTab = document.querySelector('.tab-btn.active')?.dataset.filter || 'all';
        renderTimeline(activeTab, e.target.value);
    };

    // --- CALENDAR ---
    function renderCalendar() {
        const isFullView = calendarSection.classList.contains('full-view');

        calRenderArea.innerHTML = `
            <div class="calendar-grid-header">
                <div>Sun</div><div>Mon</div><div>Tue</div>
                <div>Wed</div><div>Thu</div><div>Fri</div><div>Sat</div>
            </div>
            <div id="calendar-days" class="calendar-grid"></div>
        `;

        const daysContainer = document.getElementById('calendar-days');
        const firstDay = new Date(currentYear, currentMonth, 1).getDay();
        const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

        monthYearText.textContent = new Intl.DateTimeFormat('en-US', {
            month: 'long',
            year: 'numeric'
        }).format(new Date(currentYear, currentMonth));

        for (let i = 0; i < firstDay; i++) {
            daysContainer.innerHTML += `<div class="calendar-day empty"></div>`;
        }

        for (let day = 1; day <= daysInMonth; day++) {
            const dateStr = new Date(currentYear, currentMonth, day).toDateString();
            const isToday = new Date().toDateString() === dateStr ? 'today' : '';

            const dayEvents = events.filter(e =>
                e.date.toDateString() === dateStr && visibleTypes[e.type]
            );

            let eventContent = '';

            if (isFullView) {
                // FULL CALENDAR: labels
                eventContent = dayEvents.map(e => `
                    <div class="calendar-event-label" style="background-color: var(--${e.type})">
                        ${e.title}
                    </div>
                `).join('');
            } else {
                // DASHBOARD CALENDAR: MULTI-COLORED DOTS
                eventContent = dayEvents.map(e => `
                    <span class="event-dot" style="background-color: var(--${e.type})"></span>
                `).join('');
            }

            daysContainer.innerHTML += `
                <div class="calendar-day ${isToday}">
                    <span class="day-num">${day}</span>
                    <div class="day-events-container">
                        ${eventContent}
                    </div>
                </div>
            `;
        }
    }

    // --- FULL CALENDAR VIEW ---
    fullCalBtn.onclick = () => {
        dashboardMain.classList.add('hidden');
        calendarSection.classList.add('full-view');
        fullCalBtn.classList.add('hidden');
        backBtn.classList.remove('hidden');
        calSorting.classList.remove('hidden');
        sidebarDash.classList.add('hidden');
        sidebarCal.classList.remove('hidden');
        renderCalendar();
    };

    backBtn.onclick = () => {
        dashboardMain.classList.remove('hidden');
        calendarSection.classList.remove('full-view');
        fullCalBtn.classList.remove('hidden');
        backBtn.classList.add('hidden');
        calSorting.classList.add('hidden');
        sidebarDash.classList.remove('hidden');
        sidebarCal.classList.add('hidden');

        document.querySelectorAll('.cal-sort-btn').forEach(b => b.classList.remove('active'));
        document.querySelector('[data-view="month"]')?.classList.add('active');

        renderCalendar();
    };

    // --- SORTING ---
    document.querySelectorAll('.cal-sort-btn').forEach(btn => {
        btn.onclick = () => {
            document.querySelectorAll('.cal-sort-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            if (btn.dataset.view === 'day') renderDayView();
            else if (btn.dataset.view === 'upcoming') renderUpcomingView();
            else renderCalendar();
        };
    });

    function renderDayView() {
        const todayStr = new Date().toDateString();
        const todayEvents = events.filter(e =>
            e.date.toDateString() === todayStr && visibleTypes[e.type]
        );

        calRenderArea.innerHTML = `
            <div class="upcoming-events-list">
                <h3>Events for Today</h3>
                ${todayEvents.length
                    ? todayEvents.map(e => `
                        <div class="timeline-item" style="border-left-color: var(--${e.type})">
                            <strong>${e.title}</strong>
                        </div>
                    `).join('')
                    : '<p class="text-muted">No events today.</p>'}
            </div>
        `;
    }

    function renderUpcomingView() {
        const upcoming = events
            .filter(e => visibleTypes[e.type])
            .sort((a, b) => a.date - b.date);

        calRenderArea.innerHTML = `
            <div class="upcoming-events-list">
                <h3>Upcoming Activities</h3>
                ${upcoming.length
                    ? upcoming.map(e => `
                        <div class="timeline-item" style="border-left-color: var(--${e.type})">
                            <strong>${e.title}</strong>
                            <small>${e.date.toDateString()}</small>
                        </div>
                    `).join('')
                    : '<p class="text-muted">No upcoming activities.</p>'}
            </div>
        `;
    }

    // --- MONTH NAVIGATION ---
    document.getElementById('prev-month').onclick = () => {
        currentMonth--;
        if (currentMonth < 0) { currentMonth = 11; currentYear--; }
        renderCalendar();
    };

    document.getElementById('next-month').onclick = () => {
        currentMonth++;
        if (currentMonth > 11) { currentMonth = 0; currentYear++; }
        renderCalendar();
    };

    // --- EYE TOGGLE ---
    document.querySelectorAll('.eye-toggle').forEach(eye => {
        eye.onclick = () => {
            const type = eye.dataset.type;
            visibleTypes[type] = !visibleTypes[type];
            eye.style.opacity = visibleTypes[type] ? '1' : '0.5';

            renderCalendar();
            renderTimeline(
                document.querySelector('.tab-btn.active')?.dataset.filter || 'all',
                timelineSearch.value
            );
        };
    });

    // --- INIT ---
    renderTimeline();
    renderCalendar();
});
