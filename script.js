// Gestión de Tareas - Funcionalidad Principal con Imágenes y Fondo Personalizado
class TaskManager {
    constructor() {
        this.tasks = this.loadTasks();
        this.currentFilter = 'all';
        this.backgroundImage = this.loadBackgroundImage();
        this.init();
    }

    init() {
        this.bindEvents();
        this.updateDateTime();
        this.render();
        this.applyBackgroundImage();
        
        // Actualizar fecha y hora cada segundo
        setInterval(() => this.updateDateTime(), 1000);
    }

    bindEvents() {
        // Agregar tarea
        const addBtn = document.getElementById('add-task-btn');
        const taskInput = document.getElementById('task-input');
        
        if (addBtn) {
            addBtn.addEventListener('click', () => this.addTask());
        }
        
        if (taskInput) {
            taskInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    this.addTask();
                }
            });
        }

        // Input de imagen para tareas
        const imageInput = document.getElementById('image-input');
        if (imageInput) {
            imageInput.addEventListener('change', (e) => this.handleImageSelection(e));
        }

        // Input de imagen de fondo
        const backgroundInput = document.getElementById('background-input');
        if (backgroundInput) {
            backgroundInput.addEventListener('change', (e) => this.handleBackgroundImageSelection(e));
        }

        // Botón para remover fondo
        const removeBackgroundBtn = document.getElementById('remove-background');
        if (removeBackgroundBtn) {
            removeBackgroundBtn.addEventListener('click', () => this.removeBackgroundImage());
        }

        // Limpiar completadas
        const clearBtn = document.getElementById('clear-completed');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => this.clearCompleted());
        }

        // Filtros
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.setFilter(e.target.dataset.filter));
        });
    }

    handleBackgroundImageSelection(event) {
        const file = event.target.files[0];
        if (!file) return;

        // Validar que sea una imagen
        if (!file.type.startsWith('image/')) {
            this.showNotification('Por favor selecciona solo archivos de imagen para el fondo', 'warning');
            return;
        }

        // Validar tamaño (máximo 10MB para fondos)
        if (file.size > 10 * 1024 * 1024) {
            this.showNotification('La imagen de fondo es muy grande. Máximo 10MB', 'warning');
            return;
        }

        // Convertir imagen a base64
        const reader = new FileReader();
        reader.onload = (e) => {
            const imageData = e.target.result;
            this.backgroundImage = {
                data: imageData,
                name: file.name,
                size: file.size
            };
            
            this.saveBackgroundImage();
            this.applyBackgroundImage();
            this.showNotification('🖼️ Fondo actualizado correctamente', 'success');
        };
        
        reader.onerror = () => {
            this.showNotification('Error al cargar la imagen de fondo', 'error');
        };
        
        reader.readAsDataURL(file);
    }

    applyBackgroundImage() {
        const body = document.body;
        
        if (this.backgroundImage && this.backgroundImage.data) {
            body.style.backgroundImage = `url(${this.backgroundImage.data})`;
            body.style.backgroundSize = 'cover';
            body.style.backgroundPosition = 'center';
            body.style.backgroundRepeat = 'no-repeat';
            body.style.backgroundAttachment = 'fixed';
            
            // Agregar overlay para mejor legibilidad
            const overlay = document.querySelector('.background-overlay');
            if (!overlay) {
                const overlayDiv = document.createElement('div');
                overlayDiv.className = 'background-overlay';
                overlayDiv.style.cssText = `
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    background: rgba(0, 0, 0, 0.7);
                    z-index: -1;
                    pointer-events: none;
                `;
                body.appendChild(overlayDiv);
            }
        } else {
            body.style.backgroundImage = '';
            body.style.background = 'var(--bg-primary)';
            
            // Remover overlay si existe
            const overlay = document.querySelector('.background-overlay');
            if (overlay) {
                overlay.remove();
            }
        }
    }

    removeBackgroundImage() {
        if (confirm('¿Estás seguro de que quieres quitar la imagen de fondo?')) {
            this.backgroundImage = null;
            this.saveBackgroundImage();
            this.applyBackgroundImage();
            
            // Limpiar input
            const backgroundInput = document.getElementById('background-input');
            if (backgroundInput) {
                backgroundInput.value = '';
            }
            
            this.showNotification('🗑️ Fondo removido', 'success');
        }
    }

    handleImageSelection(event) {
        const file = event.target.files[0];
        if (!file) return;

        // Validar que sea una imagen
        if (!file.type.startsWith('image/')) {
            this.showNotification('Por favor selecciona solo archivos de imagen', 'warning');
            return;
        }

        // Validar tamaño (máximo 5MB)
        if (file.size > 5 * 1024 * 1024) {
            this.showNotification('La imagen es muy grande. Máximo 5MB', 'warning');
            return;
        }

        // Convertir imagen a base64
        const reader = new FileReader();
        reader.onload = (e) => {
            const imageData = e.target.result;
            this.selectedImage = {
                data: imageData,
                name: file.name,
                size: file.size
            };
            
            // Mostrar preview
            this.showImagePreview(imageData, file.name);
            this.showNotification('✅ Imagen seleccionada', 'success');
        };
        
        reader.onerror = () => {
            this.showNotification('Error al cargar la imagen', 'error');
        };
        
        reader.readAsDataURL(file);
    }

    showImagePreview(imageData, fileName) {
        const previewContainer = document.getElementById('image-preview');
        if (!previewContainer) return;

        previewContainer.innerHTML = `
            <div class="image-preview-item">
                <img src="${imageData}" alt="${fileName}" class="preview-image">
                <div class="preview-info">
                    <span class="preview-name">${fileName}</span>
                    <button class="remove-image-btn" onclick="window.taskManager.removeSelectedImage()">
                        ❌ Quitar
                    </button>
                </div>
            </div>
        `;
        previewContainer.style.display = 'block';
    }

    removeSelectedImage() {
        this.selectedImage = null;
        const previewContainer = document.getElementById('image-preview');
        if (previewContainer) {
            previewContainer.innerHTML = '';
            previewContainer.style.display = 'none';
        }
        
        // Limpiar input
        const imageInput = document.getElementById('image-input');
        if (imageInput) {
            imageInput.value = '';
        }
        
        this.showNotification('Imagen removida', 'info');
    }

    addTask() {
        const input = document.getElementById('task-input');
        if (!input) return;
        
        const text = input.value.trim();

        if (!text) {
            this.showNotification('Por favor, escribe una tarea', 'warning');
            input.focus();
            return;
        }

        if (text.length > 100) {
            this.showNotification('La tarea no puede tener más de 100 caracteres', 'warning');
            return;
        }

        const task = {
            id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
            text: text,
            completed: false,
            createdAt: new Date().toISOString(),
            image: this.selectedImage || null
        };

        this.tasks.unshift(task);
        this.saveTasks();
        this.render();
        input.value = '';
        input.focus();
        
        // Limpiar imagen seleccionada
        this.removeSelectedImage();
        
        const message = task.image ? '✅ Tarea con imagen agregada' : '✅ Tarea agregada correctamente';
        this.showNotification(message, 'success');
        console.log('Tarea agregada:', task);
    }

    toggleTask(id) {
        console.log('Toggling task:', id);
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            this.saveTasks();
            this.render();
            
            const message = task.completed ? '✅ Tarea completada' : '🔄 Tarea marcada como pendiente';
            this.showNotification(message, 'success');
        }
    }

    deleteTask(id) {
        console.log('Deleting task:', id);
        const task = this.tasks.find(t => t.id === id);
        if (!task) return;
        
        if (confirm(`¿Estás seguro de que quieres eliminar la tarea "${task.text}"?`)) {
            this.tasks = this.tasks.filter(t => t.id !== id);
            this.saveTasks();
            this.render();
            this.showNotification('🗑️ Tarea eliminada', 'success');
        }
    }

    viewTaskImage(imageData, imageName) {
        // Crear modal para ver imagen completa
        const modal = document.createElement('div');
        modal.className = 'image-modal';
        modal.innerHTML = `
            <div class="modal-overlay" onclick="this.parentElement.remove()">
                <div class="modal-content" onclick="event.stopPropagation()">
                    <div class="modal-header">
                        <h3>${imageName}</h3>
                        <button class="modal-close" onclick="this.closest('.image-modal').remove()">❌</button>
                    </div>
                    <div class="modal-body">
                        <img src="${imageData}" alt="${imageName}" class="modal-image">
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
    }

    clearCompleted() {
        const completedCount = this.tasks.filter(t => t.completed).length;
        
        if (completedCount === 0) {
            this.showNotification('No hay tareas completadas para eliminar', 'warning');
            return;
        }

        if (confirm(`¿Eliminar ${completedCount} tarea(s) completada(s)?`)) {
            this.tasks = this.tasks.filter(t => !t.completed);
            this.saveTasks();
            this.render();
            this.showNotification(`🗑️ ${completedCount} tarea(s) eliminada(s)`, 'success');
        }
    }

    setFilter(filter) {
        this.currentFilter = filter;
        
        // Actualizar botones de filtro
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === filter);
        });
        
        this.render();
    }

    getFilteredTasks() {
        switch (this.currentFilter) {
            case 'completed':
                return this.tasks.filter(t => t.completed);
            case 'pending':
                return this.tasks.filter(t => !t.completed);
            default:
                return this.tasks;
        }
    }

    render() {
        this.renderTasks();
        this.updateStats();
    }

    renderTasks() {
        const taskList = document.getElementById('task-list');
        const emptyState = document.getElementById('empty-state');
        
        if (!taskList || !emptyState) return;
        
        const filteredTasks = this.getFilteredTasks();

        if (filteredTasks.length === 0) {
            taskList.innerHTML = '';
            emptyState.classList.remove('hidden');
            return;
        }

        emptyState.classList.add('hidden');
        
        taskList.innerHTML = filteredTasks.map(task => `
            <li class="task-item ${task.completed ? 'completed' : ''}" data-id="${task.id}">
                <div class="task-checkbox ${task.completed ? 'checked' : ''}" 
                     onclick="window.taskManager.toggleTask('${task.id}')">
                </div>
                <div class="task-content">
                    <div class="task-text">${this.escapeHtml(task.text)}</div>
                    ${task.image ? `
                        <div class="task-image-container">
                            <img src="${task.image.data}" 
                                 alt="${task.image.name}" 
                                 class="task-image"
                                 onclick="window.taskManager.viewTaskImage('${task.image.data}', '${task.image.name}')"
                                 title="Clic para ver imagen completa">
                            <span class="image-name">${task.image.name}</span>
                        </div>
                    ` : ''}
                    <div class="task-date">${this.formatDate(task.createdAt)}</div>
                </div>
                <div class="task-actions">
                    <button class="delete-btn" onclick="window.taskManager.deleteTask('${task.id}')">
                        🗑️ Eliminar
                    </button>
                </div>
            </li>
        `).join('');
    }

    updateStats() {
        const total = this.tasks.length;
        const completed = this.tasks.filter(t => t.completed).length;
        const pending = total - completed;
        const withImages = this.tasks.filter(t => t.image).length;

        const totalEl = document.getElementById('total-tasks');
        const completedEl = document.getElementById('completed-tasks');
        const pendingEl = document.getElementById('pending-tasks');
        const imagesEl = document.getElementById('tasks-with-images');

        if (totalEl) totalEl.textContent = total;
        if (completedEl) completedEl.textContent = completed;
        if (pendingEl) pendingEl.textContent = pending;
        if (imagesEl) imagesEl.textContent = withImages;
    }

    updateDateTime() {
        const now = new Date();
        
        const dateOptions = {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        };
        
        const timeOptions = {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false
        };

        const dateEl = document.getElementById('current-date');
        const timeEl = document.getElementById('current-time');

        if (dateEl) {
            dateEl.textContent = now.toLocaleDateString('es-ES', dateOptions);
        }
        if (timeEl) {
            timeEl.textContent = now.toLocaleTimeString('es-ES', timeOptions);
        }
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diffTime = Math.abs(now - date);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 1) {
            return 'Hoy';
        } else if (diffDays === 2) {
            return 'Ayer';
        } else if (diffDays <= 7) {
            return `Hace ${diffDays - 1} días`;
        } else {
            return date.toLocaleDateString('es-ES', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric'
            });
        }
    }

    escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, m => map[m]);
    }

    showNotification(message, type = 'info') {
        // Crear elemento de notificación
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        
        // Estilos para la notificación
        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            padding: '12px 20px',
            borderRadius: '8px',
            color: 'white',
            fontWeight: 'bold',
            zIndex: '1000',
            opacity: '0',
            transform: 'translateY(-20px)',
            transition: 'all 0.3s ease',
            maxWidth: '300px',
            wordWrap: 'break-word'
        });

        // Colores según el tipo
        const colors = {
            success: '#10b981',
            warning: '#f59e0b',
            error: '#ef4444',
            info: '#6366f1'
        };
        
        notification.style.backgroundColor = colors[type] || colors.info;

        document.body.appendChild(notification);

        // Animación de entrada
        setTimeout(() => {
            notification.style.opacity = '1';
            notification.style.transform = 'translateY(0)';
        }, 100);

        // Remover después de 3 segundos
        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transform = 'translateY(-20px)';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }

    loadTasks() {
        try {
            const saved = localStorage.getItem('taskManagerTasks');
            const tasks = saved ? JSON.parse(saved) : [];
            console.log('Tareas cargadas:', tasks);
            return tasks;
        } catch (error) {
            console.error('Error loading tasks:', error);
            return [];
        }
    }

    saveTasks() {
        try {
            localStorage.setItem('taskManagerTasks', JSON.stringify(this.tasks));
            console.log('Tareas guardadas:', this.tasks);
        } catch (error) {
            console.error('Error saving tasks:', error);
            this.showNotification('Error al guardar las tareas', 'error');
        }
    }

    loadBackgroundImage() {
        try {
            const saved = localStorage.getItem('taskManagerBackground');
            const background = saved ? JSON.parse(saved) : null;
            console.log('Fondo cargado:', background);
            return background;
        } catch (error) {
            console.error('Error loading background:', error);
            return null;
        }
    }

    saveBackgroundImage() {
        try {
            localStorage.setItem('taskManagerBackground', JSON.stringify(this.backgroundImage));
            console.log('Fondo guardado:', this.backgroundImage);
        } catch (error) {
            console.error('Error saving background:', error);
            this.showNotification('Error al guardar el fondo', 'error');
        }
    }
}

// Inicializar la aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM cargado, inicializando TaskManager...');
    window.taskManager = new TaskManager();
    console.log('TaskManager inicializado:', window.taskManager);
});

// Funciones globales para acceso desde HTML
window.toggleTask = (id) => {
    if (window.taskManager) {
        window.taskManager.toggleTask(id);
    }
};

window.deleteTask = (id) => {
    if (window.taskManager) {
        window.taskManager.deleteTask(id);
    }
};