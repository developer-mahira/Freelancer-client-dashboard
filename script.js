// Console debugging - check if JavaScript is running
console.log("Dashboard script loaded");

// Wait for DOM to be fully loaded before initializing
document.addEventListener('DOMContentLoaded', function () {
    console.log("DOM Content Loaded - initializing dashboard");

    // Application State
    let clients = [];
    let currentFilter = 'all';
    let searchQuery = '';
    let editingClientId = null;
    let deletingClientId = null;

    // DOM Elements - NOW SELECTED AFTER DOM IS LOADED
    const clientsGrid = document.getElementById('clientsGrid');
    const searchInput = document.getElementById('searchInput');
    const filterTabs = document.querySelectorAll('.filter-tab');
    const addClientBtn = document.getElementById('addClientBtn');
    const clientModal = document.getElementById('clientModal');
    const viewModal = document.getElementById('viewModal');
    const deleteModal = document.getElementById('deleteModal');
    const clientForm = document.getElementById('clientForm');
    const modalTitle = document.getElementById('modalTitle');
    const progressInput = document.getElementById('projectProgress');
    const progressValue = document.getElementById('progressValue');
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const navLinks = document.getElementById('navLinks');

    // Demo Projects Data
    const demoClients = [
        {
            id: 'demo_1',
            clientName: 'Sarah Williams',
            projectTitle: 'E-commerce Website Redesign',
            description: 'Redesign of an online fashion store to improve user experience and mobile responsiveness.',
            deadline: '2026-04-20',
            budget: 1200,
            status: 'Active',
            paymentStatus: 'Pending',
            progress: 60,
            createdAt: new Date().toISOString()
        },
        {
            id: 'demo_2',
            clientName: 'Ahmed Khan',
            projectTitle: 'Restaurant Landing Page',
            description: 'Modern responsive landing page for a local restaurant including menu showcase and booking section.',
            deadline: '2026-04-10',
            budget: 500,
            status: 'Pending',
            paymentStatus: 'Pending',
            progress: 20,
            createdAt: new Date().toISOString()
        },
        {
            id: 'demo_3',
            clientName: 'Daniel Cooper',
            projectTitle: 'Portfolio Website Development',
            description: 'Portfolio website for a designer with project gallery, testimonials, and contact form.',
            deadline: '2026-03-28',
            budget: 800,
            status: 'Active',
            paymentStatus: 'Paid',
            progress: 75,
            createdAt: new Date().toISOString()
        },
        {
            id: 'demo_4',
            clientName: 'Maria Lopez',
            projectTitle: 'SaaS Dashboard UI Design',
            description: 'UI design for a startup analytics dashboard with multiple widgets and data visualization.',
            deadline: '2026-05-15',
            budget: 1500,
            status: 'Pending',
            paymentStatus: 'Pending',
            progress: 10,
            createdAt: new Date().toISOString()
        },
        {
            id: 'demo_5',
            clientName: 'James Walker',
            projectTitle: 'Blog Website Setup',
            description: 'Setup and customization of a blog website including CMS configuration and theme styling.',
            deadline: '2026-03-05',
            budget: 400,
            status: 'Completed',
            paymentStatus: 'Paid',
            progress: 100,
            createdAt: new Date().toISOString()
        },
        {
            id: 'demo_6',
            clientName: 'Fatima Noor',
            projectTitle: 'Fitness App Landing Page',
            description: 'Responsive landing page for a fitness startup promoting their mobile application.',
            deadline: '2026-04-30',
            budget: 650,
            status: 'Active',
            paymentStatus: 'Overdue',
            progress: 45,
            createdAt: new Date().toISOString()
        }
    ];

    // LocalStorage Functions
    function loadClients() {
        // Check for both possible storage keys
        const stored = localStorage.getItem('freelancer_clients') || localStorage.getItem('clients');
        if (stored) {
            clients = JSON.parse(stored);
            // If only 1 or fewer clients exist, merge in demo clients
            if (clients.length <= 1) {
                const existingIds = clients.map(c => c.id);
                const newDemos = demoClients.filter(d => !existingIds.includes(d.id));
                clients = [...clients, ...newDemos];
                saveClients();
            }
        } else {
            clients = [...demoClients];
            saveClients();
        }
        // Debug: Log client data to verify
        console.log("Clients data:", clients);
    }

    function saveClients() {
        // Save to both keys for compatibility
        localStorage.setItem('freelancer_clients', JSON.stringify(clients));
        localStorage.setItem('clients', JSON.stringify(clients));
    }

    function generateId() {
        return 'client_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    // Event Listeners Setup
    function setupEventListeners() {
        // Mobile menu
        if (mobileMenuBtn && navLinks) {
            mobileMenuBtn.addEventListener('click', () => {
                navLinks.classList.toggle('active');
            });
        }

        // Search
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                searchQuery = e.target.value.toLowerCase();
                renderClients();
            });
        }

        // Filter tabs
        if (filterTabs.length > 0) {
            filterTabs.forEach(tab => {
                tab.addEventListener('click', () => {
                    filterTabs.forEach(t => t.classList.remove('active'));
                    tab.classList.add('active');
                    currentFilter = tab.dataset.filter;
                    renderClients();
                });
            });
        }

        // Add client button
        if (addClientBtn) {
            addClientBtn.addEventListener('click', () => {
                openAddModal();
            });
        }

        // Modal controls
        const closeModalBtn = document.getElementById('closeModal');
        const cancelBtn = document.getElementById('cancelBtn');

        if (closeModalBtn) {
            closeModalBtn.addEventListener('click', closeModal);
        }
        if (cancelBtn) {
            cancelBtn.addEventListener('click', closeModal);
        }
        if (clientModal) {
            clientModal.addEventListener('click', (e) => {
                if (e.target === clientModal) closeModal();
            });
        }

        // View modal controls
        const closeViewModalBtn = document.getElementById('closeViewModal');
        const closeViewBtn = document.getElementById('closeViewBtn');

        if (closeViewModalBtn) {
            closeViewModalBtn.addEventListener('click', closeViewModal);
        }
        if (closeViewBtn) {
            closeViewBtn.addEventListener('click', closeViewModal);
        }
        if (viewModal) {
            viewModal.addEventListener('click', (e) => {
                if (e.target === viewModal) closeViewModal();
            });
        }

        // Delete modal controls
        const cancelDeleteBtn = document.getElementById('cancelDelete');
        const confirmDeleteBtn = document.getElementById('confirmDelete');

        if (cancelDeleteBtn) {
            cancelDeleteBtn.addEventListener('click', closeDeleteModal);
        }
        if (deleteModal) {
            deleteModal.addEventListener('click', (e) => {
                if (e.target === deleteModal) closeDeleteModal();
            });
        }
        if (confirmDeleteBtn) {
            confirmDeleteBtn.addEventListener('click', confirmDelete);
        }

        // Form submission
        if (clientForm) {
            clientForm.addEventListener('submit', handleFormSubmit);
        }

        // Progress slider
        if (progressInput && progressValue) {
            progressInput.addEventListener('input', (e) => {
                progressValue.textContent = e.target.value + '%';
            });
        }
    }

    // Render Functions
    function renderClients() {
        if (!clientsGrid) return;

        const filteredClients = filterClients();

        if (filteredClients.length === 0) {
            clientsGrid.innerHTML = renderEmptyState();
            return;
        }

        clientsGrid.innerHTML = filteredClients.map(client => renderClientCard(client)).join('');
    }

    function filterClients() {
        return clients.filter(client => {
            const matchesFilter = currentFilter === 'all' || client.status === currentFilter;
            const matchesSearch = client.clientName.toLowerCase().includes(searchQuery) ||
                client.projectTitle.toLowerCase().includes(searchQuery);
            return matchesFilter && matchesSearch;
        });
    }

    function renderClientCard(client) {
        const deadline = new Date(client.deadline).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });

        const budget = parseFloat(client.budget).toLocaleString('en-US', {
            style: 'currency',
            currency: 'USD'
        });

        return `
            <div class="client-card">
                <div class="client-header">
                    <div>
                        <div class="client-name">${escapeHtml(client.clientName)}</div>
                        <div class="project-title">${escapeHtml(client.projectTitle)}</div>
                    </div>
                </div>
                <div class="badges">
                    <span class="badge ${client.status.toLowerCase()}">${client.status}</span>
                    <span class="badge ${client.paymentStatus.toLowerCase()}">${client.paymentStatus}</span>
                </div>
                ${client.description ? `<p class="client-description">${escapeHtml(client.description)}</p>` : ''}
                <div class="client-details">
                    <div class="detail-item">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
                        </svg>
                        <span>${deadline}</span>
                    </div>
                    <div class="detail-item">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span>${budget}</span>
                    </div>
                </div>
                <div class="progress-section">
                    <div class="progress-label">
                        <span>Project Progress</span>
                        <span>${client.progress}%</span>
                    </div>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${client.progress}%"></div>
                    </div>
                </div>
                <div class="card-actions">
                    <button class="btn-action" onclick="viewClient('${client.id}')">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                            <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        View
                    </button>
                    <button class="btn-action" onclick="editClient('${client.id}')">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                        </svg>
                        Edit
                    </button>
                    <button class="btn-action delete" onclick="deleteClient('${client.id}')">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a2.25 2.25 0 00-2.244-2.077L4.772 5.79m-14.456 0l-1.298 1.298a2.25 2.25 0 000 3.178m0 0a2.25 2.25 0 013.178 0l1.298-1.298m-1.298 0a2.25 2.25 0 01-3.178 0l1.298 1.298" />
                        </svg>
                        Delete
                    </button>
                </div>
            </div>
        `;
    }

    function renderEmptyState() {
        const hasFilters = searchQuery || currentFilter !== 'all';
        return `
            <div class="empty-state">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5m8.25 3v6.75m0 0l-3-3m3 3l3-3M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />
                </svg>
                <h3>${hasFilters ? 'No clients found' : 'No clients yet'}</h3>
                <p>${hasFilters ? 'Try adjusting your search or filters' : 'Start by adding your first client to track projects'}</p>
                ${!hasFilters ? `<button class="btn-primary" onclick="openAddModal()">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                    </svg>
                    Add Your First Client
                </button>` : ''}
            </div>
        `;
    }

    function updateStats() {
        const totalClientsEl = document.getElementById('totalClients');
        const activeProjectsEl = document.getElementById('activeProjects');
        const pendingPaymentsEl = document.getElementById('pendingPayments');
        const completedProjectsEl = document.getElementById('completedProjects');

        if (totalClientsEl) totalClientsEl.textContent = clients.length;
        if (activeProjectsEl) activeProjectsEl.textContent = clients.filter(c => c.status === 'Active').length;
        if (pendingPaymentsEl) pendingPaymentsEl.textContent = clients.filter(c => c.paymentStatus === 'Pending').length;
        if (completedProjectsEl) completedProjectsEl.textContent = clients.filter(c => c.status === 'Completed').length;
    }

    // Modal Functions
    function openAddModal() {
        editingClientId = null;
        if (modalTitle) modalTitle.textContent = 'Add New Client';
        if (clientForm) clientForm.reset();
        if (progressValue) progressValue.textContent = '0%';
        clearErrors();
        if (clientModal) clientModal.classList.add('active');
    }

    function openEditModal(client) {
        editingClientId = client.id;
        if (modalTitle) modalTitle.textContent = 'Edit Client';

        const clientNameEl = document.getElementById('clientName');
        const projectTitleEl = document.getElementById('projectTitle');
        const projectDescriptionEl = document.getElementById('projectDescription');
        const projectDeadlineEl = document.getElementById('projectDeadline');
        const projectBudgetEl = document.getElementById('projectBudget');
        const projectStatusEl = document.getElementById('projectStatus');
        const paymentStatusEl = document.getElementById('paymentStatus');

        if (clientNameEl) clientNameEl.value = client.clientName;
        if (projectTitleEl) projectTitleEl.value = client.projectTitle;
        if (projectDescriptionEl) projectDescriptionEl.value = client.description || '';
        if (projectDeadlineEl) projectDeadlineEl.value = client.deadline;
        if (projectBudgetEl) projectBudgetEl.value = client.budget;
        if (projectStatusEl) projectStatusEl.value = client.status;
        if (paymentStatusEl) paymentStatusEl.value = client.paymentStatus;
        if (progressInput) progressInput.value = client.progress;
        if (progressValue) progressValue.textContent = client.progress + '%';

        clearErrors();
        if (clientModal) clientModal.classList.add('active');
    }

    function closeModal() {
        if (clientModal) clientModal.classList.remove('active');
        editingClientId = null;
    }

    function openViewModal(client) {
        const deadline = new Date(client.deadline).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });

        const budget = parseFloat(client.budget).toLocaleString('en-US', {
            style: 'currency',
            currency: 'USD'
        });

        const viewContentEl = document.getElementById('viewContent');
        if (viewContentEl) {
            viewContentEl.innerHTML = `
                <div class="view-details">
                    <div class="view-row">
                        <label>Client Name</label>
                        <span>${escapeHtml(client.clientName)}</span>
                    </div>
                    <div class="view-row">
                        <label>Project Title</label>
                        <span>${escapeHtml(client.projectTitle)}</span>
                    </div>
                    <div class="view-row">
                        <label>Project Description</label>
                        <span>${client.description ? escapeHtml(client.description) : 'No description provided'}</span>
                    </div>
                    <div class="view-row">
                        <label>Project Deadline</label>
                        <span>${deadline}</span>
                    </div>
                    <div class="view-row">
                        <label>Project Budget</label>
                        <span>${budget}</span>
                    </div>
                    <div class="view-row">
                        <label>Project Status</label>
                        <span class="badge ${client.status.toLowerCase()}">${client.status}</span>
                    </div>
                    <div class="view-row">
                        <label>Payment Status</label>
                        <span class="badge ${client.paymentStatus.toLowerCase()}">${client.paymentStatus}</span>
                    </div>
                    <div class="view-row">
                        <label>Project Progress</label>
                        <div style="display: flex; align-items: center; gap: 12px; margin-top: 8px;">
                            <div style="flex: 1; height: 8px; background: var(--border); border-radius: 4px; overflow: hidden;">
                                <div style="width: ${client.progress}%; height: 100%; background: var(--primary); border-radius: 4px;"></div>
                            </div>
                            <span style="font-weight: 600;">${client.progress}%</span>
                        </div>
                    </div>
                </div>
            `;
        }
        if (viewModal) viewModal.classList.add('active');
    }

    function closeViewModal() {
        if (viewModal) viewModal.classList.remove('active');
    }

    function openDeleteModal(clientId) {
        deletingClientId = clientId;
        if (deleteModal) deleteModal.classList.add('active');
    }

    function closeDeleteModal() {
        if (deleteModal) deleteModal.classList.remove('active');
        deletingClientId = null;
    }

    // Client Actions
    window.viewClient = function (clientId) {
        const client = clients.find(c => c.id === clientId);
        if (client) {
            openViewModal(client);
        }
    };

    window.editClient = function (clientId) {
        const client = clients.find(c => c.id === clientId);
        if (client) {
            openEditModal(client);
        }
    };

    window.deleteClient = function (clientId) {
        openDeleteModal(clientId);
    };

    window.openAddModal = function () {
        openAddModal();
    };

    function confirmDelete() {
        if (deletingClientId) {
            clients = clients.filter(c => c.id !== deletingClientId);
            saveClients();
            renderClients();
            updateStats();
            closeDeleteModal();
            showToast('Client deleted successfully', 'success');
        }
    }

    // Form Handling
    function handleFormSubmit(e) {
        e.preventDefault();
        clearErrors();

        const clientName = document.getElementById('clientName').value.trim();
        const projectTitle = document.getElementById('projectTitle').value.trim();
        const description = document.getElementById('projectDescription').value.trim();
        const deadline = document.getElementById('projectDeadline').value;
        const budget = document.getElementById('projectBudget').value;
        const status = document.getElementById('projectStatus').value;
        const paymentStatus = document.getElementById('paymentStatus').value;
        const progress = parseInt(document.getElementById('projectProgress').value);

        // Validation
        let hasErrors = false;

        if (!clientName) {
            showError('clientName', 'Client name is required');
            hasErrors = true;
        }

        if (!projectTitle) {
            showError('projectTitle', 'Project title is required');
            hasErrors = true;
        }

        if (!deadline) {
            showError('projectDeadline', 'Deadline is required');
            hasErrors = true;
        }

        if (!budget || isNaN(budget) || parseFloat(budget) < 0) {
            showError('projectBudget', 'Please enter a valid budget');
            hasErrors = true;
        }

        if (hasErrors) return;

        const clientData = {
            id: editingClientId || generateId(),
            clientName,
            projectTitle,
            description,
            deadline,
            budget: parseFloat(budget),
            status,
            paymentStatus,
            progress,
            createdAt: editingClientId ? clients.find(c => c.id === editingClientId)?.createdAt : new Date().toISOString()
        };

        if (editingClientId) {
            const index = clients.findIndex(c => c.id === editingClientId);
            if (index !== -1) {
                clients[index] = clientData;
            }
            showToast('Client updated successfully', 'success');
        } else {
            clients.unshift(clientData);
            showToast('Client added successfully', 'success');
        }

        saveClients();
        renderClients();
        updateStats();
        closeModal();
    }

    function showError(fieldId, message) {
        const input = document.getElementById(fieldId);
        const errorSpan = document.getElementById(fieldId + 'Error');
        if (input) input.classList.add('error');
        if (errorSpan) errorSpan.textContent = message;
    }

    function clearErrors() {
        document.querySelectorAll('.form-group input, .form-group select, .form-group textarea').forEach(input => {
            input.classList.remove('error');
        });
        document.querySelectorAll('.error-message').forEach(span => {
            span.textContent = '';
        });
    }

    // Toast Notifications
    function showToast(message, type = 'info') {
        const toastContainer = document.getElementById('toastContainer');
        if (!toastContainer) return;

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;

        let icon = '';
        if (type === 'success') {
            icon = '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>';
        } else if (type === 'error') {
            icon = '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" /></svg>';
        } else {
            icon = '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" /></svg>';
        }

        toast.innerHTML = `${icon}<span>${message}</span>`;
        toastContainer.appendChild(toast);

        setTimeout(() => {
            toast.classList.add('show');
        }, 10);

        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => {
                toast.remove();
            }, 300);
        }, 3000);
    }

    // Utility Functions
    function escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Initialize the application
    loadClients();
    renderClients();
    updateStats();
    setupEventListeners();
    console.log("Dashboard initialized with " + clients.length + " clients");
});

