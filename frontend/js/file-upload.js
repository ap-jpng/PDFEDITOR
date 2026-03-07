// File upload and processing functionality
class FileUploadManager {
    constructor() {
        this.uploadedFiles = [];
        this.currentProcessing = null;
        this.sessionId = 'session_' + Date.now();
        this.processedResult = null;
        this.init();
    }

    init() {
        this.setupFileInput();
        this.setupDragAndDrop();
        this.setupUploadActions();
        this.setupDownloadHandlers();
        this.testBackendConnection();
    }

    async testBackendConnection() {
        try {
            const response = await fetch('/api/test');
            const data = await response.json();
            console.log('✅ Backend connection:', data.message);
            showNotification('Connected to server successfully!', 'success');
        } catch (error) {
            console.log('❌ Backend connection failed');
            showNotification('Server connection failed. Some features may not work.', 'error');
        }
    }

    setupFileInput() {
        const fileInput = document.getElementById('fileInput');
        const selectFilesBtn = document.getElementById('selectFilesBtn');

        selectFilesBtn.addEventListener('click', () => {
            fileInput.click();
        });

        fileInput.addEventListener('change', (e) => {
            this.handleFileSelection(e.target.files);
        });
    }

    setupDragAndDrop() {
        const uploadZone = document.getElementById('uploadZone');
        
        // Prevent default drag behaviors
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            uploadZone.addEventListener(eventName, this.preventDefaults, false);
            document.body.addEventListener(eventName, this.preventDefaults, false);
        });

        // Highlight drop area when item is dragged over it
        ['dragenter', 'dragover'].forEach(eventName => {
            uploadZone.addEventListener(eventName, () => {
                uploadZone.classList.add('dragover');
            }, false);
        });

        ['dragleave', 'drop'].forEach(eventName => {
            uploadZone.addEventListener(eventName, () => {
                uploadZone.classList.remove('dragover');
            }, false);
        });

        // Handle dropped files
        uploadZone.addEventListener('drop', (e) => {
            const dt = e.dataTransfer;
            const files = dt.files;
            this.handleFileSelection(files);
        }, false);
    }

    preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    setupUploadActions() {
        const addMoreFilesBtn = document.getElementById('addMoreFiles');
        const processFilesBtn = document.getElementById('processFiles');

        addMoreFilesBtn.addEventListener('click', () => {
            document.getElementById('fileInput').click();
        });

        processFilesBtn.addEventListener('click', () => {
            this.processFiles();
        });
    }

    setupDownloadHandlers() {
        const downloadBtn = document.getElementById('downloadBtn');
        const saveToDriveBtn = document.getElementById('saveToDrive');
        const newOperationBtn = document.getElementById('newOperation');

        downloadBtn.addEventListener('click', () => {
            this.downloadProcessedFile();
        });

        saveToDriveBtn.addEventListener('click', () => {
            this.saveToGoogleDrive();
        });

        newOperationBtn.addEventListener('click', () => {
            this.startNewOperation();
        });
    }

    handleFileSelection(files) {
        if (files.length === 0) return;

        const currentTool = window.pdfElevateApp?.currentTool;
        if (currentTool) {
            const validFiles = Array.from(files).filter(file => 
                this.validateFileType(file, currentTool.supportedInput)
            );

            if (validFiles.length === 0) {
                showNotification('Please select valid file types for this tool', 'error');
                return;
            }

            if (validFiles.length < files.length) {
                showNotification('Some files were skipped due to invalid format', 'warning');
            }

            this.addFilesToSelection(validFiles);
        } else {
            this.addFilesToSelection(Array.from(files));
        }
    }

    validateFileType(file, supportedTypes) {
        if (!supportedTypes) return true;

        const extension = file.name.split('.').pop().toLowerCase();
        return supportedTypes.includes(extension);
    }

    async addFilesToSelection(files) {
        for (const file of files) {
            try {
                await this.uploadFileToServer(file);
            } catch (error) {
                console.error('Upload failed:', error);
                showNotification(`Failed to upload ${file.name}`, 'error');
            }
        }
    }

    async uploadFileToServer(file) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('sessionId', this.sessionId);
        
        const currentTool = window.pdfElevateApp?.currentTool;
        if (currentTool) {
            formData.append('operation', currentTool.action);
        }

        try {
            const response = await fetch('/api/files/upload', {
                method: 'POST',
                body: formData
            });

            const result = await response.json();

            if (result.success) {
                const fileInfo = {
                    id: result.data.fileId,
                    file: file,
                    name: file.name,
                    size: file.size,
                    type: file.type,
                    serverData: result.data
                };

                this.uploadedFiles.push(fileInfo);
                this.renderFileItem(fileInfo);
                this.updateUploadUI();
                
                showNotification(`${file.name} uploaded successfully!`, 'success');
            } else {
                throw new Error(result.message);
            }
        } catch (error) {
            throw new Error(`Upload failed: ${error.message}`);
        }
    }

    renderFileItem(fileInfo) {
        const fileList = document.getElementById('fileList');
        const fileItem = document.createElement('div');
        fileItem.className = 'file-item';
        fileItem.innerHTML = `
            <div class="file-info">
                <i class="${window.pdfElevateApp.getFileIcon(fileInfo.name)} file-icon"></i>
                <div class="file-details">
                    <h5>${fileInfo.name}</h5>
                    <span>${window.pdfElevateApp.formatFileSize(fileInfo.size)}</span>
                </div>
            </div>
            <button class="file-remove" onclick="fileUploadManager.removeFile('${fileInfo.id}')">
                <i class="fas fa-times"></i>
            </button>
        `;
        fileList.appendChild(fileItem);
    }

    async removeFile(fileId) {
        try {
            const response = await fetch(`/api/files/${fileId}`, {
                method: 'DELETE'
            });
            
            const result = await response.json();
            
            if (result.success) {
                this.uploadedFiles = this.uploadedFiles.filter(file => file.id !== fileId);
                this.updateUploadUI();
                showNotification('File removed successfully', 'success');
            }
        } catch (error) {
            console.error('Remove failed:', error);
            this.uploadedFiles = this.uploadedFiles.filter(file => file.id !== fileId);
            this.updateUploadUI();
        }
    }

    updateUploadUI() {
        const uploadZone = document.getElementById('uploadZone');
        const selectedFiles = document.getElementById('selectedFiles');

        if (this.uploadedFiles.length > 0) {
            uploadZone.style.display = 'none';
            selectedFiles.style.display = 'block';
        } else {
            uploadZone.style.display = 'block';
            selectedFiles.style.display = 'none';
        }
    }

    async processFiles() {
        if (this.uploadedFiles.length === 0) {
            showNotification('Please select files to process', 'error');
            return;
        }

        const currentTool = window.pdfElevateApp?.currentTool;
        if (!currentTool) {
            showNotification('No tool selected', 'error');
            return;
        }

        if (!this.validateFileRequirements(currentTool, this.uploadedFiles)) {
            showNotification('Invalid number of files for this operation', 'error');
            return;
        }

        document.getElementById('selectedFiles').style.display = 'none';
        document.getElementById('processingSection').style.display = 'block';

        try {
            await this.processWithBackend(currentTool);
            
            document.getElementById('processingSection').style.display = 'none';
            document.getElementById('downloadSection').style.display = 'block';

            showNotification('Files processed successfully!', 'success');

        } catch (error) {
            console.error('Processing error:', error);
            showNotification('Error processing files: ' + error.message, 'error');
            this.resetToUpload();
        }
    }

    async processWithBackend(tool) {
        console.log('🔍 DEBUG - processWithBackend STARTED');
        console.log('🔍 Tool action:', tool.action);
        console.log('🔍 Tool name:', tool.name);
        
        const progressFill = document.getElementById('progressFill');
        
        // Initial progress
        for (let i = 0; i <= 20; i++) {
            progressFill.style.width = i + '%';
            await this.delay(50);
        }

        let response;
        const formData = new FormData();
        formData.append('sessionId', this.sessionId);

        try {
            console.log('🔍 DEBUG - Processing tool action:', tool.action);
            
            switch (tool.action) {
                case 'merge':
                    console.log('🔍 DEBUG - Processing MERGE');
                    if (this.uploadedFiles.length < 2) {
                        throw new Error('Merge requires at least 2 files');
                    }
                    this.uploadedFiles.forEach(file => {
                        formData.append('files', file.file);
                    });
                    response = await fetch('/api/pdf/merge', {
                        method: 'POST',
                        body: formData
                    });
                    break;
                    
                case 'compress':
                    console.log('🔍 DEBUG - Processing COMPRESS');
                    formData.append('file', this.uploadedFiles[0].file);
                    response = await fetch('/api/pdf/compress', {
                        method: 'POST',
                        body: formData
                    });
                    break;
                    
                case 'split':
                    console.log('🔍 DEBUG - Processing SPLIT');
                    formData.append('file', this.uploadedFiles[0].file);
                    response = await fetch('/api/pdf/split', {
                        method: 'POST',
                        body: formData
                    });
                    break;
                    
                case 'enhance':
                    console.log('🔍 DEBUG - Processing ENHANCE');
                    console.log('🔍 Uploaded files:', this.uploadedFiles.length);
                    if (this.uploadedFiles[0]) {
                        console.log('🔍 File to enhance:', this.uploadedFiles[0].name);
                    }
                    
                    formData.append('file', this.uploadedFiles[0].file);
                    console.log('🔍 Making API call to /api/pdf/enhance');
                    
                    response = await fetch('/api/pdf/enhance', {
                        method: 'POST',
                        body: formData
                    });
                    console.log('🔍 Enhance API call completed');
                    break;
                    
                default:
                    console.error('🔍 DEBUG - UNKNOWN TOOL ACTION:', tool.action);
                    throw new Error(`This tool is not yet implemented`);
            }

            // Processing progress
            for (let i = 20; i <= 70; i++) {
                progressFill.style.width = i + '%';
                await this.delay(100);
            }

            console.log('🔍 DEBUG - Waiting for API response...');
            const result = await response.json();
            console.log('🔍 DEBUG - API Response:', result);
            
            if (result.success) {
                this.processedResult = result.data;
                console.log('🔍 DEBUG - Processing successful!');
                
                // Final progress
                for (let i = 70; i <= 100; i++) {
                    progressFill.style.width = i + '%';
                    await this.delay(30);
                }
            } else {
                throw new Error(result.message);
            }
            
        } catch (error) {
            console.error('🔍 DEBUG - CATCH BLOCK ERROR:', error);
            throw new Error(`Backend processing failed: ${error.message}`);
        }
    }

    async downloadProcessedFile() {
        if (!this.processedResult) {
            showNotification('No processed file available', 'error');
            return;
        }

        try {
            const currentTool = window.pdfElevateApp?.currentTool;
            let downloadUrl;

            if (this.processedResult.downloadUrl) {
                // Single file download
                downloadUrl = this.processedResult.downloadUrl;
            } else if (this.processedResult.downloads && this.processedResult.downloads.length > 0) {
                // Multiple files (like split)
                downloadUrl = this.processedResult.downloads[0].downloadUrl;
            } else {
                throw new Error('No download URL available');
            }

            // Create download link
            const a = document.createElement('a');
            a.href = downloadUrl;
            a.download = `processed_${currentTool.name.toLowerCase().replace(' ', '_')}_${Date.now()}.pdf`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);

            showNotification('Download started!', 'success');

        } catch (error) {
            console.error('Download error:', error);
            showNotification('Download failed: ' + error.message, 'error');
        }
    }

    saveToGoogleDrive() {
        showNotification('Google Drive integration coming soon!', 'info');
    }

    startNewOperation() {
        this.uploadedFiles = [];
        this.sessionId = 'session_' + Date.now();
        this.processedResult = null;
        window.pdfElevateApp.resetModalState();
        showNotification('Ready for new operation!', 'info');
    }

    resetToUpload() {
        document.getElementById('processingSection').style.display = 'none';
        document.getElementById('selectedFiles').style.display = 'block';
        document.getElementById('progressFill').style.width = '0%';
    }

    validateFileRequirements(tool, files) {
        switch (tool.action) {
            case 'merge':
                return files.length >= 2;
            case 'split':
                return files.length === 1;
            case 'compress':
                return files.length === 1;
            case 'enhance':
                return files.length === 1;
            default:
                return files.length >= 1;
        }
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    // Utility to get file upload progress (for future enhancement)
    getUploadProgress() {
        return this.uploadedFiles.length > 0 ? 100 : 0;
    }

    // Utility to get total file size
    getTotalFileSize() {
        return this.uploadedFiles.reduce((total, file) => total + file.size, 0);
    }

    // Utility to get file count
    getFileCount() {
        return this.uploadedFiles.length;
    }

    // Test method for debugging
    testEnhance() {
        console.log('🧪 TESTING ENHANCE MANUALLY');
        if (this.uploadedFiles.length === 0) {
            console.log('❌ No files uploaded for test');
            return;
        }
        const testTool = {
            action: 'enhance',
            name: 'Enhance PDF'
        };
        this.processWithBackend(testTool);
    }
}

// Initialize file upload manager when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    window.fileUploadManager = new FileUploadManager();
});

// Export for testing (if needed)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { FileUploadManager };
}