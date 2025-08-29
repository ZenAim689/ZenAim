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

            // Add movement script template
            const movementScript = {
                id: Date.now() + 1,
                name: 'PS5 Advanced Movement',
                content: `// Advanced Movement Script for PS5 FPS Games
// Includes slide cancel, jump shot, and advanced movement techniques

#define SLIDE_CANCEL_SPEED 80
#define JUMP_SHOT_DELAY 50
#define CROUCH_SHOT_SPEED 40

main {
    // Slide Cancel (Circle + L3 pressed together)
    if(get_val(PS4_CIRCLE) && get_val(PS4_L3)) {
        combo_run(SLIDE_CANCEL);
    }
    
    // Jump Shot (X + R2 for better accuracy while jumping)
    if(get_val(PS4_CROSS) && get_val(PS4_R2) > 50) {
        combo_run(JUMP_SHOT);
    }
    
    // Drop Shot (Crouch while firing for better stability)
    if(get_val(PS4_R2) > 50 && get_val(PS4_R3)) {
        combo_run(DROP_SHOT);
    }
    
    // Quick Peek (L1 + Right stick for corner peeking)
    if(get_val(PS4_L1) && abs(get_val(PS4_RX)) > 50) {
        combo_run(QUICK_PEEK);
    }
}

// Slide cancel for better movement
combo SLIDE_CANCEL {
    set_val(PS4_CIRCLE, 100);        // Slide
    wait(SLIDE_CANCEL_SPEED);
    set_val(PS4_CIRCLE, 0);
    set_val(PS4_CROSS, 100);         // Jump to cancel slide
    wait(60);
    set_val(PS4_CROSS, 0);
    wait(100);
}

// Jump shot for aerial accuracy
combo JUMP_SHOT {
    set_val(PS4_CROSS, 100);         // Jump
    wait(JUMP_SHOT_DELAY);
    set_val(PS4_CROSS, 0);
    // Slight downward aim compensation while in air
    set_val(PS4_RY, get_val(PS4_RY) + 15);
    wait(100);
}

// Drop shot for ground stability
combo DROP_SHOT {
    set_val(PS4_R3, 100);            // Crouch
    wait(CROUCH_SHOT_SPEED);
    // Slight upward aim compensation
    set_val(PS4_RY, get_val(PS4_RY) - 10);
    wait(50);
}

// Quick peek for corner advantage
combo QUICK_PEEK {
    // Quick strafe movement
    if(get_val(PS4_RX) > 0) {
        set_val(PS4_LX, 100);        // Strafe right
    } else {
        set_val(PS4_LX, -100);       // Strafe left
    }
    wait(150);
    set_val(PS4_LX, 0);              // Stop strafe
    wait(100);
}`,
                category: 'movement',
                tags: ['ps5', 'movement', 'slide-cancel', 'jump-shot'],
                created: new Date().toISOString(),
                modified: new Date().toISOString()
            };

            // Add anti-recoil script template
            const antiRecoilScript = {
                id: Date.now() + 2,
                name: 'PS5 Anti-Recoil Master',
                content: `// Anti-Recoil Script for PS5 FPS Games
// Automatically compensates for weapon recoil when firing

#define RECOIL_STRENGTH_X 0    // Horizontal recoil compensation
#define RECOIL_STRENGTH_Y 22   // Vertical recoil compensation
#define RECOIL_DELAY 25        // Delay between recoil adjustments

main {
    // Apply anti-recoil when firing (R2 trigger pressed)
    if(get_val(PS4_R2) > 50) {
        combo_run(ANTI_RECOIL);
    }
}

// Anti-recoil compensation
combo ANTI_RECOIL {
    // Pull down on right stick to counter upward recoil
    set_val(PS4_RY, get_val(PS4_RY) + RECOIL_STRENGTH_Y);
    
    // Optional: Horizontal recoil compensation
    if(RECOIL_STRENGTH_X != 0) {
        set_val(PS4_RX, get_val(PS4_RX) + RECOIL_STRENGTH_X);
    }
    
    wait(RECOIL_DELAY);
}`,
                category: 'anti-recoil',
                tags: ['ps5', 'anti-recoil', 'stability'],
                created: new Date().toISOString(),
                modified: new Date().toISOString()
            };

            // Add rapid fire script template  
            const rapidFireScript = {
                id: Date.now() + 3,
                name: 'PS5 Rapid Fire Pro',
                content: `// Rapid Fire Script for PS5 Semi-Automatic Weapons
// Converts semi-auto weapons to full-auto firing

#define FIRE_RATE 60    // Milliseconds between shots (lower = faster)
#define MIN_TRIGGER 50  // Minimum trigger pressure to activate

main {
    // Activate rapid fire when R2 trigger is pressed
    if(get_val(PS4_R2) > MIN_TRIGGER) {
        combo_run(RAPID_FIRE);
    }
}

// Rapid fire sequence
combo RAPID_FIRE {
    set_val(PS4_R2, 100);    // Full trigger press
    wait(FIRE_RATE);         // Wait between shots
    set_val(PS4_R2, 0);      // Release trigger
    wait(FIRE_RATE);         // Wait before next shot
}`,
                category: 'rapid-fire',
                tags: ['ps5', 'rapid-fire', 'semi-auto'],
                created: new Date().toISOString(),
                modified: new Date().toISOString()
            };

            // Add combo script template
            const comboScript = {
                id: Date.now() + 4,
                name: 'PS5 Ultimate Combo',
                content: `// Master Combo Script for PS5 - All Features Combined
// Includes Aim Assist, Anti-Recoil, Rapid Fire, and Movement

// Configuration Constants
#define AIM_ASSIST_SPEED 15
#define AIM_ASSIST_RADIUS 6
#define ANTI_RECOIL_X 0
#define ANTI_RECOIL_Y 25
#define RAPID_FIRE_SPEED 65
#define SLIDE_CANCEL_SPEED 80

int aim_step = 0;

main {
    // Aim Assist + Anti-Recoil when ADS (L2)
    if(get_val(PS4_L2) > 50) {
        
        // If also firing (R2), apply full combo
        if(get_val(PS4_R2) > 50) {
            combo_run(AIM_ASSIST_FIRE);
            combo_run(ANTI_RECOIL);
            combo_run(RAPID_FIRE);
        } else {
            // Just ADS - gentle aim assist only
            combo_run(AIM_ASSIST_ADS);
        }
    }
    
    // Slide Cancel on Circle + L3
    if(get_val(PS4_CIRCLE) && get_val(PS4_L3)) {
        combo_run(SLIDE_CANCEL);
    }
}

// Aim assist when firing
combo AIM_ASSIST_FIRE {
    if(aim_step == 0) {
        set_val(PS4_RX, AIM_ASSIST_RADIUS);
        set_val(PS4_RY, 0);
    }
    if(aim_step == 1) {
        set_val(PS4_RX, 0);
        set_val(PS4_RY, AIM_ASSIST_RADIUS);
    }
    if(aim_step == 2) {
        set_val(PS4_RX, -AIM_ASSIST_RADIUS);
        set_val(PS4_RY, 0);
    }
    if(aim_step == 3) {
        set_val(PS4_RX, 0);
        set_val(PS4_RY, -AIM_ASSIST_RADIUS);
        aim_step = -1;
    }
    aim_step++;
    wait(AIM_ASSIST_SPEED);
}

// Gentle aim assist for ADS only
combo AIM_ASSIST_ADS {
    set_val(PS4_RX, (AIM_ASSIST_RADIUS/3) * sin(aim_step * 8));
    set_val(PS4_RY, (AIM_ASSIST_RADIUS/3) * cos(aim_step * 8));
    aim_step++;
    wait(AIM_ASSIST_SPEED + 15);
}

// Anti-recoil compensation
combo ANTI_RECOIL {
    set_val(PS4_RY, get_val(PS4_RY) + ANTI_RECOIL_Y);
    set_val(PS4_RX, get_val(PS4_RX) + ANTI_RECOIL_X);
    wait(20);
}

// Rapid fire for semi-auto weapons
combo RAPID_FIRE {
    set_val(PS4_R2, 100);
    wait(RAPID_FIRE_SPEED);
    set_val(PS4_R2, 0);
    wait(RAPID_FIRE_SPEED);
}

// Slide cancel for better movement
combo SLIDE_CANCEL {
    set_val(PS4_CIRCLE, 100);    // Slide
    wait(SLIDE_CANCEL_SPEED);
    set_val(PS4_CIRCLE, 0);
    set_val(PS4_CROSS, 100);     // Jump to cancel
    wait(50);
    set_val(PS4_CROSS, 0);
    wait(100);
}`,
                category: 'combo',
                tags: ['ps5', 'combo', 'all-features', 'pro'],
                created: new Date().toISOString(),
                modified: new Date().toISOString()
            };

            this.scripts.push(sampleScript);
            this.scripts.push(movementScript);
            this.scripts.push(antiRecoilScript);
            this.scripts.push(rapidFireScript);
            this.scripts.push(comboScript);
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

    downloadAllScripts() {
        if (this.scripts.length === 0) {
            this.showNotification('No scripts to download', 'warning');
            return;
        }

        // Create a ZIP-like structure by downloading individual files
        this.scripts.forEach((script, index) => {
            setTimeout(() => {
                const blob = new Blob([script.content], { type: 'text/plain' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `${script.name.replace(/[^a-z0-9]/gi, '_')}.gpc`;
                a.click();
                URL.revokeObjectURL(url);
            }, index * 200); // Stagger downloads
        });
        
        this.showNotification(`Downloading ${this.scripts.length} GPC scripts...`, 'success');
    }

    copyToClipboard() {
        if (!this.currentScript) {
            this.showNotification('No script selected to copy', 'warning');
            return;
        }

        navigator.clipboard.writeText(this.currentScript.content).then(() => {
            this.showNotification('Script copied to clipboard!', 'success');
        }).catch(() => {
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = this.currentScript.content;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            this.showNotification('Script copied to clipboard!', 'success');
        });
    }

    downloadByCategory() {
        const categories = [...new Set(this.scripts.map(s => s.category))];
        
        categories.forEach((category, catIndex) => {
            const categoryScripts = this.scripts.filter(s => s.category === category);
            
            categoryScripts.forEach((script, scriptIndex) => {
                setTimeout(() => {
                    const blob = new Blob([script.content], { type: 'text/plain' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `${category}_${script.name.replace(/[^a-z0-9]/gi, '_')}.gpc`;
                    a.click();
                    URL.revokeObjectURL(url);
                }, (catIndex * categoryScripts.length + scriptIndex) * 200);
            });
        });
        
        this.showNotification(`Downloading scripts organized by category...`, 'success');
    }

    exportAsJSON() {
        const exportData = {
            exportDate: new Date().toISOString(),
            scriptCount: this.scripts.length,
            scripts: this.scripts,
            config: this.config
        };

        const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'cronus_zen_script_library.json';
        a.click();
        URL.revokeObjectURL(url);
        
        this.showNotification('Script library exported as JSON!', 'success');
    }

    generateReadme() {
        let readmeContent = `# Cronus Zen GPC Script Library\n\n`;
        readmeContent += `Generated: ${new Date().toLocaleString()}\n`;
        readmeContent += `Total Scripts: ${this.scripts.length}\n\n`;
        
        const categories = [...new Set(this.scripts.map(s => s.category))];
        
        categories.forEach(category => {
            const categoryScripts = this.scripts.filter(s => s.category === category);
            readmeContent += `## ${category.charAt(0).toUpperCase() + category.slice(1)} Scripts\n\n`;
            
            categoryScripts.forEach(script => {
                readmeContent += `### ${script.name}\n`;
                readmeContent += `- **Category**: ${script.category}\n`;
                readmeContent += `- **Tags**: ${script.tags ? script.tags.join(', ') : 'None'}\n`;
                readmeContent += `- **Created**: ${new Date(script.created).toLocaleDateString()}\n`;
                readmeContent += `- **Modified**: ${new Date(script.modified).toLocaleDateString()}\n`;
                readmeContent += `- **File**: ${script.name.replace(/[^a-z0-9]/gi, '_')}.gpc\n\n`;
            });
        });
        
        readmeContent += `## Installation Instructions\n\n`;
        readmeContent += `1. Download the desired .gpc files\n`;
        readmeContent += `2. Open Zen Studio on your computer\n`;
        readmeContent += `3. Load the .gpc file into Zen Studio\n`;
        readmeContent += `4. Compile and deploy to your Cronus Zen device\n`;
        readmeContent += `5. Configure your PS5 controller and enjoy!\n\n`;
        readmeContent += `## Important Notes\n\n`;
        readmeContent += `- All scripts are optimized for PS5 gaming\n`;
        readmeContent += `- Use responsibly and follow game terms of service\n`;
        readmeContent += `- Test scripts in practice modes first\n`;

        const blob = new Blob([readmeContent], { type: 'text/markdown' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'GPC_Scripts_README.md';
        a.click();
        URL.revokeObjectURL(url);
        
        this.showNotification('README file generated and downloaded!', 'success');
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

function downloadAllScripts() {
    scriptManager.downloadAllScripts();
}

function showDownloadModal() {
    const modal = new bootstrap.Modal(document.getElementById('downloadModal'));
    modal.show();
}

function downloadCurrentScript() {
    scriptManager.downloadScript();
}

function copyCurrentScript() {
    scriptManager.copyToClipboard();
}

function copyToClipboard() {
    scriptManager.copyToClipboard();
}

function downloadByCategory() {
    scriptManager.downloadByCategory();
}

function exportAsJSON() {
    scriptManager.exportAsJSON();
}

function generateReadme() {
    scriptManager.generateReadme();
}

// Initialize the script manager when the page loads
let scriptManager;
document.addEventListener('DOMContentLoaded', () => {
    scriptManager = new ScriptManager();
});
