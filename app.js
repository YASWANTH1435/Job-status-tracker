document.addEventListener('DOMContentLoaded', () => {
    // State
    let jobs = JSON.parse(localStorage.getItem('jobTracker_jobs')) || [];

    // DOM Elements
    const addJobBtn = document.getElementById('addJobBtn');
    const jobModal = document.getElementById('jobModal');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const cancelBtn = document.getElementById('cancelBtn');
    const jobForm = document.getElementById('jobForm');
    const jobsContainer = document.getElementById('jobsContainer');
    
    // Filters & Search
    const searchInput = document.getElementById('searchInput');
    const statusFilter = document.getElementById('statusFilter');

    // Stats
    const totalAppliedEl = document.getElementById('totalApplied');
    const totalInterviewingEl = document.getElementById('totalInterviewing');
    const totalOffersEl = document.getElementById('totalOffers');

    // Set default date to today
    document.getElementById('dateApplied').valueAsDate = new Date();

    // Event Listeners
    addJobBtn.addEventListener('click', openModal);
    closeModalBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);
    jobModal.addEventListener('click', (e) => {
        if (e.target === jobModal) closeModal();
    });

    jobForm.addEventListener('submit', handleFormSubmit);
    searchInput.addEventListener('input', renderJobs);
    statusFilter.addEventListener('change', renderJobs);

    // Initial render
    renderJobs();
    updateStats();

    // Functions
    function openModal() {
        jobModal.classList.add('active');
    }

    function closeModal() {
        jobModal.classList.remove('active');
        jobForm.reset();
        document.getElementById('dateApplied').valueAsDate = new Date();
    }

    function handleFormSubmit(e) {
        e.preventDefault();

        const newJob = {
            id: Date.now().toString(),
            company: document.getElementById('companyName').value,
            role: document.getElementById('jobRole').value,
            date: document.getElementById('dateApplied').value,
            status: document.getElementById('status').value,
            notes: document.getElementById('notes').value
        };

        jobs.unshift(newJob);
        saveJobs();
        renderJobs();
        updateStats();
        closeModal();
    }

    function deleteJob(id) {
        if(confirm('Are you sure you want to delete this job application?')) {
            jobs = jobs.filter(job => job.id !== id);
            saveJobs();
            renderJobs();
            updateStats();
        }
    }

    function saveJobs() {
        localStorage.setItem('jobTracker_jobs', JSON.stringify(jobs));
    }

    function updateStats() {
        totalAppliedEl.textContent = jobs.length;
        totalInterviewingEl.textContent = jobs.filter(j => j.status === 'interviewing').length;
        totalOffersEl.textContent = jobs.filter(j => j.status === 'offered').length;
    }

    function renderJobs() {
        const searchTerm = searchInput.value.toLowerCase();
        const filterStatus = statusFilter.value;

        const filteredJobs = jobs.filter(job => {
            const matchesSearch = job.company.toLowerCase().includes(searchTerm) || 
                                  job.role.toLowerCase().includes(searchTerm);
            const matchesStatus = filterStatus === 'all' || job.status === filterStatus;
            
            return matchesSearch && matchesStatus;
        });

        if (filteredJobs.length === 0) {
            jobsContainer.innerHTML = `
                <div class="empty-state">
                    <i class="ri-folder-open-line"></i>
                    <h3>No jobs found</h3>
                    <p>Try adjusting your search or add a new job application.</p>
                </div>
            `;
            return;
        }

        jobsContainer.innerHTML = filteredJobs.map(job => `
            <div class="job-card">
                <div class="job-header">
                    <div>
                        <h3 class="job-company">${escapeHTML(job.company)}</h3>
                        <p class="job-role">${escapeHTML(job.role)}</p>
                    </div>
                    <select class="job-status status-${job.status}" onchange="updateStatusHandler('${job.id}', this.value)">
                        <option value="applied" ${job.status === 'applied' ? 'selected' : ''}>Applied</option>
                        <option value="interviewing" ${job.status === 'interviewing' ? 'selected' : ''}>Interviewing</option>
                        <option value="offered" ${job.status === 'offered' ? 'selected' : ''}>Offered</option>
                        <option value="rejected" ${job.status === 'rejected' ? 'selected' : ''}>Rejected</option>
                    </select>
                </div>
                <div class="job-details">
                    <i class="ri-calendar-line"></i>
                    <span>Applied: ${formatDate(job.date)}</span>
                </div>
                ${job.notes ? `
                <div class="job-notes">
                    ${escapeHTML(job.notes)}
                </div>
                ` : ''}
                <div class="job-actions">
                    <button class="icon-btn delete" onclick="deleteJobHandler('${job.id}')" title="Delete">
                        <i class="ri-delete-bin-line"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }

    function updateStatus(id, newStatus) {
        jobs = jobs.map(job => {
            if (job.id === id) {
                return { ...job, status: newStatus };
            }
            return job;
        });
        saveJobs();
        renderJobs();
        updateStats();
    }

    function formatDate(dateStr) {
        const options = { year: 'numeric', month: 'short', day: 'numeric' };
        return new Date(dateStr).toLocaleDateString(undefined, options);
    }

    function escapeHTML(str) {
        return str.replace(/[&<>'"]/g, 
            tag => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                "'": '&#39;',
                '"': '&quot;'
            }[tag] || tag)
        );
    }

    // Expose handlers to global window object
    window.deleteJobHandler = deleteJob;
    window.updateStatusHandler = updateStatus;
});
