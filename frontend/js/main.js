// Main application initialization
class PDFElevateApp {
    constructor() {
        this.currentTool = null;
        this.selectedFiles = [];
        this.init();
    }

    init() {
        this.loadToolsData();
        this.setupEventListeners();
        this.setupMobileMenu();
        this.setupToolSearch();
        console.log('PDFElevate App Initialized');
    }

    setupEventListeners() {
        // Navigation smooth scrolling
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                e.preventDefault();
                const target = document.querySelector(anchor.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth' });
                }
            });
        });

        // Header scroll effect
        window.addEventListener('scroll', this.handleHeaderScroll.bind(this));

        // Modal close functionality
        document.querySelector('.close-modal').addEventListener('click', () => {
            this.closeModal();
        });

        // Click outside modal to close
        document.getElementById('uploadModal').addEventListener('click', (e) => {
            if (e.target.id === 'uploadModal') {
                this.closeModal();
            }
        });

        // Escape key to close modal
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeModal();
            }
        });
    }

    setupMobileMenu() {
        const hamburger = document.querySelector('.hamburger');
        const navMenu = document.querySelector('.nav-menu');
        const navActions = document.querySelector('.nav-actions');

        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
            navActions.classList.toggle('active');
        });

        // Close mobile menu when clicking on links
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
                navActions.classList.remove('active');
            });
        });
    }

    setupToolSearch() {
        const searchInput = document.getElementById('toolSearch');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.filterTools(e.target.value);
            });

            searchInput.addEventListener('focus', () => {
                document.querySelector('.search-box').style.boxShadow = '0 8px 30px rgba(0, 0, 0, 0.2)';
            });

            searchInput.addEventListener('blur', () => {
                document.querySelector('.search-box').style.boxShadow = '0 5px 20px rgba(0, 0, 0, 0.1)';
            });
        }
    }

    filterTools(searchTerm) {
        const allTools = document.querySelectorAll('.tool-card, .tool-item');
        const searchLower = searchTerm.toLowerCase();

        allTools.forEach(tool => {
            const toolText = tool.textContent.toLowerCase();
            if (toolText.includes(searchLower)) {
                tool.style.display = 'flex';
                tool.style.opacity = '1';
                tool.style.transform = 'scale(1)';
            } else {
                tool.style.opacity = '0.3';
                tool.style.transform = 'scale(0.95)';
            }
        });
    }

    handleHeaderScroll() {
        const header = document.querySelector('.header');
        if (window.scrollY > 100) {
            header.style.background = 'rgba(255, 255, 255, 0.95)';
            header.style.backdropFilter = 'blur(10px)';
        } else {
            header.style.background = 'var(--bg-white)';
            header.style.backdropFilter = 'none';
        }
    }

    loadToolsData() {
        // This will be populated by tools.js
        console.log('Tools data loading...');
    }

    openToolModal(tool) {
        this.currentTool = tool;
        document.getElementById('modalToolTitle').textContent = tool.name;
        document.getElementById('uploadModal').style.display = 'block';
        document.body.style.overflow = 'hidden';

        // Reset modal state
        this.resetModalState();
    }

    closeModal() {
        document.getElementById('uploadModal').style.display = 'none';
        document.body.style.overflow = 'auto';
        this.currentTool = null;
        this.selectedFiles = [];
    }

    resetModalState() {
        document.getElementById('uploadZone').style.display = 'block';
        document.getElementById('selectedFiles').style.display = 'none';
        document.getElementById('processingSection').style.display = 'none';
        document.getElementById('downloadSection').style.display = 'none';
        document.getElementById('fileList').innerHTML = '';
        document.getElementById('progressFill').style.width = '0%';
    }

    // Utility function to format file size
    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    // Utility function to get file icon based on type
    getFileIcon(filename) {
        const ext = filename.split('.').pop().toLowerCase();
        const iconMap = {
            'pdf': 'fas fa-file-pdf',
            'doc': 'fas fa-file-word',
            'docx': 'fas fa-file-word',
            'jpg': 'fas fa-file-image',
            'jpeg': 'fas fa-file-image',
            'png': 'fas fa-file-image',
            'txt': 'fas fa-file-alt',
            'xls': 'fas fa-file-excel',
            'xlsx': 'fas fa-file-excel',
            'ppt': 'fas fa-file-powerpoint',
            'pptx': 'fas fa-file-powerpoint'
        };
        return iconMap[ext] || 'fas fa-file';
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    window.pdfElevateApp = new PDFElevateApp();
});

// Additional utility functions
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        </div>
    `;

    // Add styles if not already added
    if (!document.querySelector('#notification-styles')) {
        const styles = document.createElement('style');
        styles.id = 'notification-styles';
        styles.textContent = `
            .notification {
                position: fixed;
                top: 100px;
                right: 20px;
                background: white;
                padding: 1rem 1.5rem;
                border-radius: 8px;
                box-shadow: 0 5px 20px rgba(0,0,0,0.15);
                border-left: 4px solid var(--primary-color);
                z-index: 3000;
                transform: translateX(400px);
                transition: transform 0.3s ease;
                max-width: 400px;
            }
            .notification.success { border-left-color: #28a745; }
            .notification.error { border-left-color: #dc3545; }
            .notification.info { border-left-color: var(--primary-color); }
            .notification.show { transform: translateX(0); }
            .notification-content {
                display: flex;
                align-items: center;
                gap: 0.8rem;
            }
            .notification-content i {
                font-size: 1.2rem;
            }
            .notification.success i { color: #28a745; }
            .notification.error i { color: #dc3545; }
            .notification.info i { color: var(--primary-color); }
        `;
        document.head.appendChild(styles);
    }

    document.body.appendChild(notification);

    // Animate in
    setTimeout(() => notification.classList.add('show'), 100);

    // Auto remove after 5 seconds
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 5000);
}
const API = "https://pdfeditor-backend.onrender.com";
async function uploadPDF(file) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${API}/api/pdf/upload`, {
    method: "POST",
    body: formData
  });

  const data = await response.json();
  console.log(data);
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { PDFElevateApp, showNotification };
}