// Tools data and management
class ToolsManager {
    constructor() {
        this.tools = this.initializeTools();
        this.init();
    }

    initializeTools() {
        return {
            quickTools: [
                {
                    id: 'merge-pdf',
                    name: 'Merge PDF',
                    description: 'Combine multiple PDF files into one document',
                    icon: 'fas fa-object-group',
                    category: 'edit',
                    action: 'merge',
                    supportedInput: ['pdf'],
                    output: 'pdf'
                },
                {
                    id: 'split-pdf',
                    name: 'Split PDF',
                    description: 'Separate one PDF file into multiple documents',
                    icon: 'fas fa-cut',
                    category: 'edit',
                    action: 'split',
                    supportedInput: ['pdf'],
                    output: 'pdf'
                },
                {
                    id: 'compress-pdf',
                    name: 'Compress PDF',
                    description: 'Reduce file size while optimizing quality',
                    icon: 'fas fa-compress-alt',
                    category: 'enhance',
                    action: 'compress',
                    supportedInput: ['pdf'],
                    output: 'pdf'
                },
                {
                    id: 'pdf-to-word',
                    name: 'PDF to Word',
                    description: 'Convert PDF files to editable Word documents',
                    icon: 'fas fa-file-word',
                    category: 'convert-from',
                    action: 'pdf-to-docx',
                    supportedInput: ['pdf'],
                    output: 'docx'
                },
                {
                    id: 'pdf-to-jpg',
                    name: 'PDF to JPG',
                    description: 'Convert PDF pages to high-quality JPG images',
                    icon: 'fas fa-file-image',
                    category: 'convert-from',
                    action: 'pdf-to-jpg',
                    supportedInput: ['pdf'],
                    output: 'jpg'
                },
                {
                    id: 'enhance-pdf',
                    name: 'Enhance PDF',
                    description: 'Improve quality and clarity of PDF documents',
                    icon: 'fas fa-magic',
                    category: 'enhance',
                    action: 'enhance',
                    supportedInput: ['pdf'],
                    output: 'pdf'
                }
            ],

            convertToPdf: [
                { id: 'word-to-pdf', name: 'Word to PDF', icon: 'fas fa-file-word', action: 'word-to-pdf', supportedInput: ['doc', 'docx'] },
                { id: 'excel-to-pdf', name: 'Excel to PDF', icon: 'fas fa-file-excel', action: 'excel-to-pdf', supportedInput: ['xls', 'xlsx'] },
                { id: 'ppt-to-pdf', name: 'PowerPoint to PDF', icon: 'fas fa-file-powerpoint', action: 'ppt-to-pdf', supportedInput: ['ppt', 'pptx'] },
                { id: 'jpg-to-pdf', name: 'JPG to PDF', icon: 'fas fa-file-image', action: 'jpg-to-pdf', supportedInput: ['jpg', 'jpeg'] },
                { id: 'png-to-pdf', name: 'PNG to PDF', icon: 'fas fa-file-image', action: 'png-to-pdf', supportedInput: ['png'] },
                { id: 'txt-to-pdf', name: 'TXT to PDF', icon: 'fas fa-file-alt', action: 'txt-to-pdf', supportedInput: ['txt'] }
            ],

            convertFromPdf: [
                { id: 'pdf-to-word', name: 'PDF to Word', icon: 'fas fa-file-word', action: 'pdf-to-word', supportedInput: ['pdf'] },
                { id: 'pdf-to-excel', name: 'PDF to Excel', icon: 'fas fa-file-excel', action: 'pdf-to-excel', supportedInput: ['pdf'] },
                { id: 'pdf-to-ppt', name: 'PDF to PowerPoint', icon: 'fas fa-file-powerpoint', action: 'pdf-to-ppt', supportedInput: ['pdf'] },
                { id: 'pdf-to-jpg', name: 'PDF to JPG', icon: 'fas fa-file-image', action: 'pdf-to-jpg', supportedInput: ['pdf'] },
                { id: 'pdf-to-png', name: 'PDF to PNG', icon: 'fas fa-file-image', action: 'pdf-to-png', supportedInput: ['pdf'] },
                { id: 'pdf-to-txt', name: 'PDF to Text', icon: 'fas fa-file-alt', action: 'pdf-to-txt', supportedInput: ['pdf'] }
            ],

            editPdf: [
                { id: 'merge-pdf', name: 'Merge PDF', icon: 'fas fa-object-group', action: 'merge', supportedInput: ['pdf'] },
                { id: 'split-pdf', name: 'Split PDF', icon: 'fas fa-cut', action: 'split', supportedInput: ['pdf'] },
                { id: 'rotate-pdf', name: 'Rotate PDF', icon: 'fas fa-redo', action: 'rotate', supportedInput: ['pdf'] },
                { id: 'organize-pdf', name: 'Organize PDF', icon: 'fas fa-sort', action: 'organize', supportedInput: ['pdf'] },
                { id: 'watermark-pdf', name: 'Add Watermark', icon: 'fas fa-tint', action: 'watermark', supportedInput: ['pdf'] },
                { id: 'protect-pdf', name: 'Protect PDF', icon: 'fas fa-lock', action: 'protect', supportedInput: ['pdf'] }
            ],

            enhancePdf: [
                { id: 'compress-pdf', name: 'Compress PDF', icon: 'fas fa-compress-alt', action: 'compress', supportedInput: ['pdf'] },
                { id: 'enhance-pdf', name: 'Enhance Quality', icon: 'fas fa-magic', action: 'enhance', supportedInput: ['pdf'] },
                { id: 'repair-pdf', name: 'Repair PDF', icon: 'fas fa-wrench', action: 'repair', supportedInput: ['pdf'] },
                { id: 'ocr-pdf', name: 'OCR PDF', icon: 'fas fa-eye', action: 'ocr', supportedInput: ['pdf'] },
                { id: 'optimize-pdf', name: 'Optimize PDF', icon: 'fas fa-bolt', action: 'optimize', supportedInput: ['pdf'] },
                { id: 'redact-pdf', name: 'Redact PDF', icon: 'fas fa-marker', action: 'redact', supportedInput: ['pdf'] }
            ]
        };
    }

    init() {
        this.renderQuickTools();
        this.renderAllTools();
        this.setupToolClickHandlers();
    }

    renderQuickTools() {
        const grid = document.getElementById('quick-tools-grid');
        if (!grid) return;

        grid.innerHTML = this.tools.quickTools.map(tool => `
            <div class="tool-card" data-tool-id="${tool.id}" data-action="${tool.action}">
                <div class="tool-icon">
                    <i class="${tool.icon}"></i>
                </div>
                <h3>${tool.name}</h3>
                <p>${tool.description}</p>
                <button class="tool-btn" onclick="toolsManager.selectTool('${tool.id}')">
                    Select
                    <i class="fas fa-arrow-right"></i>
                </button>
            </div>
        `).join('');
    }

    renderAllTools() {
        this.renderToolCategory('convert-category', this.tools.convertToPdf);
        this.renderToolCategory('convert-from-category', this.tools.convertFromPdf);
        this.renderToolCategory('edit-category', this.tools.editPdf);
        this.renderToolCategory('enhance-category', this.tools.enhancePdf);
    }

    renderToolCategory(categoryId, tools) {
        const category = document.getElementById(categoryId);
        if (!category) return;

        const toolsList = category.querySelector('.tools-list');
        if (toolsList) {
            toolsList.innerHTML = tools.map(tool => `
                <div class="tool-item" data-tool-id="${tool.id}" data-action="${tool.action}">
                    <i class="${tool.icon}"></i>
                    <span>${tool.name}</span>
                </div>
            `).join('');
        }
    }

    setupToolClickHandlers() {
        // Delegate tool selection to parent elements for better performance
        document.addEventListener('click', (e) => {
            const toolElement = e.target.closest('.tool-card, .tool-item');
            if (toolElement) {
                const toolId = toolElement.dataset.toolId;
                this.selectTool(toolId);
            }
        });
    }

    selectTool(toolId) {
        // Find tool in all categories
        let selectedTool = null;

        // Search in quick tools
        selectedTool = this.tools.quickTools.find(tool => tool.id === toolId);
        
        // Search in other categories if not found
        if (!selectedTool) {
            for (const category in this.tools) {
                if (category !== 'quickTools') {
                    selectedTool = this.tools[category].find(tool => tool.id === toolId);
                    if (selectedTool) break;
                }
            }
        }

        if (selectedTool) {
            console.log('Selected tool:', selectedTool);
            
            // Show notification
            showNotification(`Selected: ${selectedTool.name}`, 'info');
            
            // Open modal with selected tool
            if (window.pdfElevateApp) {
                window.pdfElevateApp.openToolModal(selectedTool);
            }
            
            // Track tool selection (for analytics)
            this.trackToolUsage(selectedTool);
        } else {
            console.error('Tool not found:', toolId);
            showNotification('Tool not available yet', 'error');
        }
    }

    trackToolUsage(tool) {
        // Simulate analytics tracking
        console.log('Tool usage tracked:', {
            tool: tool.name,
            action: tool.action,
            timestamp: new Date().toISOString()
        });

        // In a real app, you would send this to your analytics service
        // Example: Google Analytics, Mixpanel, etc.
    }

    getToolById(toolId) {
        for (const category in this.tools) {
            const tool = this.tools[category].find(t => t.id === toolId);
            if (tool) return tool;
        }
        return null;
    }

    getToolsByCategory(category) {
        return this.tools[category] || [];
    }

    searchTools(query) {
        const results = [];
        const queryLower = query.toLowerCase();

        for (const category in this.tools) {
            this.tools[category].forEach(tool => {
                if (tool.name.toLowerCase().includes(queryLower) || 
                    (tool.description && tool.description.toLowerCase().includes(queryLower))) {
                    results.push({ ...tool, category });
                }
            });
        }

        return results;
    }
}

// Initialize tools manager
document.addEventListener('DOMContentLoaded', function() {
    window.toolsManager = new ToolsManager();
});