// Cronus Zen GPC Script Manager - Main JavaScript

class ScriptManager {
    constructor() {
        this.scripts = [];
        this.currentScript = null;
        this.config = {
            executionDelay: 100,
            loopCount: 1,
            enableLogging: false
        };
        this.init();
    }

    init() {
        this.loadConfiguration();
        this.loadScripts();
        this.setupEventListeners();
        this.loadSampleScript();
    }

    setupEventListeners() {
        // File input change handler
        document.getElementById('fileInput').addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                this.handleFileUpload(file);
            }
        });

        // Configuration change handlers
        document.getElementById('executionDelay').addEventListener('change', (e) => {
            this.config.executionDelay = parseInt(e.target.value);
        });

        document.getElementById('loopCount').addEventListener('change', (e) => {
            this.config.loopCount = parseInt(e.target.value);
        });

        document.getElementById('enableLogging').addEventListener('change', (e) => {
            this.config.enableLogging = e.target.checked;
        });

        // Auto-save script content on changes
        document.getElementById('scriptEditor').addEventListener('input', () => {
            if (this.currentScript) {
                this.currentScript.content = document.getElementById('scriptEditor').value;
                this.saveScripts();
            }
        });

        // Script name changes
        document.getElementById('scriptName').addEventListener('input', (e) => {
            if (this.currentScript) {
                this.currentScript.name = e.target.value;
                this.updateScriptList();
                this.saveScripts();
            }
        });
    }

    loadConfiguration() {
        const savedConfig = localStorage.getItem('scriptManagerConfig');
        if (savedConfig) {
            this.config = { ...this.config, ...JSON.parse(savedConfig) };
            this.updateConfigUI();
        }
    }

    saveConfiguration() {
        localStorage.setItem('scriptManagerConfig', JSON.stringify(this.config));
        this.showNotification('Configuration saved successfully!', 'success');
    }

    updateConfigUI() {
        document.getElementById('executionDelay').value = this.config.executionDelay;
        document.getElementById('loopCount').value = this.config.loopCount;
        document.getElementById('enableLogging').checked = this.config.enableLogging;
    }

    loadScripts() {
        const savedScripts = localStorage.getItem('userScripts');
        if (savedScripts) {
            this.scripts = JSON.parse(savedScripts);
            this.updateScriptList();
        }
    }

    saveScripts() {
        localStorage.setItem('userScripts', JSON.stringify(this.scripts));
    }

    loadSampleScript() {
        if (this.scripts.length === 0) {
            const sampleScript = {
                id: Date.now(),
                name: 'PS5 Aim Assist - Advanced',
                content: `// Advanced Aim Assist for PS5 Games
// Compatible with Call of Duty, Apex Legends, and other FPS games

#define AIM_SPEED 15
#define AIM_RADIUS 8
#define ANTI_RECOIL_STRENGTH 25
#define RAPID_FIRE_SPEED 60

int aim_step = 0;
int recoil_counter = 0;

main {
    // Aim Assist when aiming down sights
    if(get_val(PS4_L2) > 50) {
        if(get_val(PS4_R2) > 50) {
            // Both ADS and firing - apply recoil control + aim assist
            combo_run(AIM_ASSIST_FIRE);
            combo_run(ANTI_RECOIL);
            combo_run(RAPID_FIRE);
        } else {
            // Just ADS - gentle aim assist
            combo_run(AIM_ASSIST_ADS);
        }
    }
}

// Aim assist when firing
combo AIM_ASSIST_FIRE {
    if(aim_step == 0) {
        set_val(PS4_RX, AIM_RADIUS);
        set_val(PS4_RY, 0);
    }
    if(aim_step == 1) {
        set_val(PS4_RX, 0);
        set_val(PS4_RY, AIM_RADIUS);
    }
    if(aim_step == 2) {
        set_val(PS4_RX, -AIM_RADIUS);
        set_val(PS4_RY, 0);
    }
    if(aim_step == 3) {
        set_val(PS4_RX, 0);
        set_val(PS4_RY, -AIM_RADIUS);
        aim_step = -1;
    }
    aim_step++;
    wait(AIM_SPEED);
}

// Gentler aim assist for ADS only
combo AIM_ASSIST_ADS {
    set_val(PS4_RX, (AIM_RADIUS/2) * sin(aim_step * 10));
    set_val(PS4_RY, (AIM_RADIUS/2) * cos(aim_step * 10));
    aim_step++;
    wait(AIM_SPEED + 10);
}

// Anti-recoil control
combo ANTI_RECOIL {
    set_val(PS4_RY, get_val(PS4_RY) + ANTI_RECOIL_STRENGTH);
    wait(20);
}

// Rapid fire
combo RAPID_FIRE {
    set_val(PS4_R2, 100);
    wait(RAPID_FIRE_SPEED);
    set_val(PS4_R2, 0);
    wait(RAPID_FIRE_SPEED);
}`,
                category: 'aim-assist',
                tags: ['ps5', 'aim-assist', 'anti-recoil', 'cod'],
                created: new Date().toISOString(),
                modified: new Date().toISOString()
            };

            this.scripts.push(sampleScript);
            this.saveScripts();
            this.updateScriptList();
            this.selectScript(sampleScript.id);
        }
    }

    updateScriptList() {
        const listContainer = document.getElementById('scriptList');
        listContainer.innerHTML = '';

        if (this.scripts.length === 0) {
            listContainer.innerHTML = '<div class="text-muted p-2">No scripts available</div>';
            return;
        }

        this.scripts.forEach(script => {
            const item = document.createElement('div');
            item.className = `list-group-item script-item ${this.currentScript?.id === script.id ? 'active' : ''}`;
            item.onclick = () => this.selectScript(script.id);
            
            const tagsHtml = script.tags ? script.tags.map(tag => 
                `<span class="script-tag">${tag}</span>`
            ).join('') : '';
            
            item.innerHTML = `
                <div class="d-flex justify-content-between align-items-start">
                    <div class="flex-grow-1">
                        <h6 class="mb-1">${script.name}</h6>
                        <div class="script-meta">
                            <i class="fas fa-folder me-1"></i>${script.category || 'general'}
                            <br>
                            <i class="fas fa-clock me-1"></i>${new Date(script.modified).toLocaleDateString()}
                        </div>
                        ${tagsHtml ? `<div class="script-tags mt-2">${tagsHtml}</div>` : ''}
                    </div>
                    <div class="dropdown">
                        <button class="btn btn-sm btn-outline-secondary" type="button" data-bs-toggle="dropdown">
                            <i class="fas fa-ellipsis-v"></i>
                        </button>
                        <ul class="dropdown-menu">
                            <li><a class="dropdown-item" href="#" onclick="scriptManager.duplicateScript(${script.id})">
                                <i class="fas fa-copy me-2"></i>Duplicate
                            </a></li>
                            <li><a class="dropdown-item" href="#" onclick="scriptManager.exportScript(${script.id})">
                                <i class="fas fa-download me-2"></i>Export
                            </a></li>
                            <li><hr class="dropdown-divider"></li>
                            <li><a class="dropdown-item text-danger" href="#" onclick="scriptManager.deleteScript(${script.id})">
                                <i class="fas fa-trash me-2"></i>Delete
                            </a></li>
                        </ul>
                    </div>
                </div>
            `;
            
            listContainer.appendChild(item);
        });
    }

    selectScript(id) {
        this.currentScript = this.scripts.find(script => script.id === id);
        if (this.currentScript) {
            document.getElementById('scriptName').value = this.currentScript.name;
            document.getElementById('scriptEditor').value = this.currentScript.content;
            document.getElementById('scriptCategory').value = this.currentScript.category || 'aim-assist';
            document.getElementById('scriptTags').value = this.currentScript.tags ? this.currentScript.tags.join(', ') : '';
            
            this.updateScriptList();
            this.clearConsole();
        }
    }

    createNewScript() {
        const newScript = {
            id: Date.now(),
            name: 'New GPC Script',
            content: `// New GPC Script for Cronus Zen
// Enter your GPC code here

#define BUTTON_THRESHOLD 50

main {
    // Main loop - runs continuously on Cronus Zen
    
    // Example: Basic button detection
    if(get_val(PS4_L2) > BUTTON_THRESHOLD) {
        // Left trigger pressed - add your logic here
        combo_run(MY_COMBO);
    }
    
    if(get_val(PS4_R2) > BUTTON_THRESHOLD) {
        // Right trigger pressed - add your logic here
    }
}

// Example combo sequence
combo MY_COMBO {
    // Add your combo steps here
    set_val(PS4_RX, 10);  // Move right stick
    wait(50);             // Wait 50ms
    set_val(PS4_RX, 0);   // Reset stick
    wait(50);
}`,
            category: 'aim-assist',
            tags: ['new'],
            created: new Date().toISOString(),
            modified: new Date().toISOString()
        };

        this.scripts.push(newScript);
        this.saveScripts();
        this.updateScriptList();
        this.selectScript(newScript.id);
        this.showNotification('New script created!', 'success');
    }

    saveCurrentScript() {
        if (!this.currentScript) {
            this.showNotification('No script selected to save', 'warning');
            return;
        }

        this.currentScript.name = document.getElementById('scriptName').value;
        this.currentScript.content = document.getElementById('scriptEditor').value;
        this.currentScript.category = document.getElementById('scriptCategory').value;
        this.currentScript.tags = document.getElementById('scriptTags').value.split(',').map(tag => tag.trim()).filter(tag => tag);
        this.currentScript.modified = new Date().toISOString();

        this.saveScripts();
        this.updateScriptList();
        this.showNotification('Script saved successfully!', 'success');
    }

    testScript() {
        if (!this.currentScript) {
            this.showNotification('No script selected to test', 'warning');
            return;
        }

        this.clearConsole();
        this.updateExecutionStatus('running', 'Testing script...');

        const originalConsoleLog = console.log;
        const originalConsoleError = console.error;
        const originalConsoleWarn = console.warn;

        // Override console methods to capture output
        console.log = (...args) => this.addToConsole(args.join(' '), 'info');
        console.error = (...args) => this.addToConsole(args.join(' '), 'error');
        console.warn = (...args) => this.addToConsole(args.join(' '), 'warning');

        try {
            this.addToConsole('Starting script execution...', 'info');
            
            // Create a safe execution context
            const scriptFunction = new Function(this.currentScript.content);
            const startTime = Date.now();
            
            // Execute with loop count
            for (let i = 0; i < this.config.loopCount; i++) {
                if (this.config.loopCount > 1) {
                    this.addToConsole(`--- Loop ${i + 1}/${this.config.loopCount} ---`, 'info');
                }
                
                scriptFunction();
                
                // Add delay between loops if configured
                if (i < this.config.loopCount - 1 && this.config.executionDelay > 0) {
                    const delayStart = Date.now();
                    while (Date.now() - delayStart < this.config.executionDelay) {
                        // Simple delay implementation
                    }
                }
            }

            const executionTime = Date.now() - startTime;
            this.addToConsole(`Script completed successfully in ${executionTime}ms`, 'success');
            this.updateExecutionStatus('success', `Completed in ${executionTime}ms`);

        } catch (error) {
            this.addToConsole(`Error: ${error.message}`, 'error');
            this.updateExecutionStatus('error', `Error: ${error.message}`);
        } finally {
            // Restore original console methods
            console.log = originalConsoleLog;
            console.error = originalConsoleError;
            console.warn = originalConsoleWarn;
        }
    }

    addToConsole(message, type = 'info') {
        const consoleOutput = document.getElementById('consoleOutput');
        const entry = document.createElement('div');
        entry.className = `log-entry log-${type}`;
        entry.textContent = `[${new Date().toLocaleTimeString()}] ${message}`;
        consoleOutput.appendChild(entry);
        consoleOutput.scrollTop = consoleOutput.scrollHeight;
    }

    clearConsole() {
        document.getElementById('consoleOutput').innerHTML = '<div class="text-muted">Console cleared...</div>';
    }

    updateExecutionStatus(status, message) {
        const statusContainer = document.getElementById('executionStatus');
        const statusClasses = {
            idle: 'status-idle',
            running: 'status-running',
            success: 'status-success',
            error: 'status-error'
        };
        
        const icons = {
            idle: 'fas fa-circle text-secondary',
            running: 'fas fa-circle text-info',
            success: 'fas fa-check-circle text-success',
            error: 'fas fa-exclamation-circle text-danger'
        };

        statusContainer.innerHTML = `
            <div class="${statusClasses[status]}">
                <i class="${icons[status]} me-2"></i>
                ${message}
            </div>
        `;
    }

    downloadScript() {
        if (!this.currentScript) {
            this.showNotification('No script selected to download', 'warning');
            return;
        }

        const blob = new Blob([this.currentScript.content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${this.currentScript.name.replace(/[^a-z0-9]/gi, '_')}.gpc`;
        a.click();
        URL.revokeObjectURL(url);
        
        this.showNotification('Script downloaded successfully!', 'success');
    }

    handleFileUpload(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            const content = e.target.result;
            const newScript = {
                id: Date.now(),
                name: file.name.replace(/\.[^/.]+$/, ""), // Remove extension
                content: content,
                category: 'aim-assist',
                tags: ['uploaded'],
                created: new Date().toISOString(),
                modified: new Date().toISOString()
            };

            this.scripts.push(newScript);
            this.saveScripts();
            this.updateScriptList();
            this.selectScript(newScript.id);
            
            // Close modal
            const modal = bootstrap.Modal.getInstance(document.getElementById('uploadModal'));
            modal.hide();
            
            this.showNotification('Script uploaded successfully!', 'success');
        };
        reader.readAsText(file);
    }

    duplicateScript(id) {
        const script = this.scripts.find(s => s.id === id);
        if (script) {
            const duplicate = {
                ...script,
                id: Date.now(),
                name: `${script.name} (Copy)`,
                created: new Date().toISOString(),
                modified: new Date().toISOString()
            };

            this.scripts.push(duplicate);
            this.saveScripts();
            this.updateScriptList();
            this.showNotification('Script duplicated successfully!', 'success');
        }
    }

    exportScript(id) {
        const script = this.scripts.find(s => s.id === id);
        if (script) {
            const blob = new Blob([script.content], { type: 'text/plain' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${script.name.replace(/[^a-z0-9]/gi, '_')}.gpc`;
            a.click();
            URL.revokeObjectURL(url);
            
            this.showNotification('Script exported successfully!', 'success');
        }
    }

    deleteScript(id) {
        if (confirm('Are you sure you want to delete this script?')) {
            this.scripts = this.scripts.filter(s => s.id !== id);
            
            if (this.currentScript?.id === id) {
                this.currentScript = null;
                document.getElementById('scriptName').value = '';
                document.getElementById('scriptEditor').value = '';
                document.getElementById('scriptTags').value = '';
                this.clearConsole();
                this.updateExecutionStatus('idle', 'Idle');
            }

            this.saveScripts();
            this.updateScriptList();
            this.showNotification('Script deleted successfully!', 'success');
        }
    }

    showNotification(message, type = 'info') {
        // Create toast notification
        const toastContainer = document.querySelector('.toast-container') || this.createToastContainer();
        
        const toast = document.createElement('div');
        toast.className = `toast align-items-center text-white bg-${type === 'success' ? 'success' : type === 'warning' ? 'warning' : type === 'error' ? 'danger' : 'info'} border-0`;
        toast.setAttribute('role', 'alert');
        
        toast.innerHTML = `
            <div class="d-flex">
                <div class="toast-body">
                    ${message}
                </div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
            </div>
        `;

        toastContainer.appendChild(toast);
        const bsToast = new bootstrap.Toast(toast);
        bsToast.show();

        // Remove toast element after it's hidden
        toast.addEventListener('hidden.bs.toast', () => {
            toast.remove();
        });
    }

    createToastContainer() {
        const container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
        return container;
    }
}

// Global functions for HTML onclick handlers
function showUploadModal() {
    const modal = new bootstrap.Modal(document.getElementById('uploadModal'));
    modal.show();
}

function uploadScript() {
    const fileInput = document.getElementById('fileInput');
    const file = fileInput.files[0];
    
    if (!file) {
        scriptManager.showNotification('Please select a file to upload', 'warning');
        return;
    }

    scriptManager.handleFileUpload(file);
    fileInput.value = ''; // Reset file input
}

function createNewScript() {
    scriptManager.createNewScript();
}

function saveCurrentScript() {
    scriptManager.saveCurrentScript();
}

function saveConfiguration() {
    scriptManager.saveConfiguration();
}

function testScript() {
    scriptManager.testScript();
}

function downloadScript() {
    scriptManager.downloadScript();
}

// Initialize the script manager when the page loads
let scriptManager;
document.addEventListener('DOMContentLoaded', () => {
    scriptManager = new ScriptManager();
});
