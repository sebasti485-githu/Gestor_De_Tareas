class AppUtilities {
    constructor() {
        this.init();
    }

    init() {
        this.setupKeyboardShortcuts();
        this.setupThemeToggle();
        this.setupDataExport();
        this.setupTaskSearch();
    }

    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Ctrl/Cmd + Enter para agregar tarea rápidamente
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                e.preventDefault();
                document.getElementById('add-task-btn').click();
            }

            // Escape para limpiar el input
            if (e.key === 'Escape') {
                const input = document.getElementById('task-input');
                input.value = '';
                input.blur();
            }

            // Ctrl/Cmd + D para eliminar tareas completadas
            if ((e.ctrlKey || e.metaKey) && e.key === 'd') {
                e.preventDefault();
                document.getElementById('clear-completed').click();
            }
        });
    }

    setupThemeToggle() {
        // Esta función podría expandirse para alternar entre temas
        // Por ahora, el tema dark está fijo como solicitado
        console.log('Tema dark activado por defecto');
    }

    setupDataExport() {
        // Función para exportar tareas como JSON
        window.exportTasks = () => {
            const tasks = window.taskManager.tasks;
            const dataStr = JSON.stringify(tasks, null, 2);
            const dataBlob = new Blob([dataStr], {type: 'application/json'});
            
            const link = document.createElement('a');
            link.href = URL.createObjectURL(dataBlob);
            link.download = `tareas_${new Date().toISOString().split('T')[0]}.json`;
            link.click();
            
            window.taskManager.showNotification('Tareas exportadas correctamente', 'success');
        };

        // Función para importar tareas desde JSON
        window.importTasks = (event) => {
            const file = event.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const importedTasks = JSON.parse(e.target.result);
                    if (Array.isArray(importedTasks)) {
                        window.taskManager.tasks = importedTasks;
                        window.taskManager.saveTasks();
                        window.taskManager.render();
                        window.taskManager.showNotification('Tareas importadas correctamente', 'success');
                    } else {
                        throw new Error('Formato de archivo inválido');
                    }
                } catch (error) {
                    window.taskManager.showNotification('Error al importar tareas', 'error');
                }
            };
            reader.readAsText(file);
        };
    }

    setupTaskSearch() {
        // Función de búsqueda de tareas (podría agregarse al HTML si se desea)
        window.searchTasks = (query) => {
            if (!query.trim()) {
                window.taskManager.render();
                return;
            }

            const filteredTasks = window.taskManager.tasks.filter(task =>
                task.text.toLowerCase().includes(query.toLowerCase())
            );

            // Renderizar solo las tareas filtradas
            const taskList = document.getElementById('task-list');
            const emptyState = document.getElementById('empty-state');

            if (filteredTasks.length === 0) {
                taskList.innerHTML = '';
                emptyState.classList.remove('hidden');
                return;
            }

            emptyState.classList.add('hidden');
            taskList.innerHTML = filteredTasks.map(task => `
                <li class="task-item ${task.completed ? 'completed' : ''}" data-id="${task.id}">
                    <div class="task-checkbox ${task.completed ? 'checked' : ''}" 
                         onclick="taskManager.toggleTask('${task.id}')">
                    </div>
                    <div class="task-content">
                        <div class="task-text">${window.taskManager.escapeHtml(task.text)}</div>
                        <div class="task-date">${window.taskManager.formatDate(task.createdAt)}</div>
                    </div>
                    <div class="task-actions">
                        <button class="delete-btn" onclick="taskManager.deleteTask('${task.id}')">
                            Eliminar
                        </button>
                    </div>
                </li>
            `).join('');
        };
    }

    // Función para obtener estadísticas avanzadas
    getAdvancedStats() {
        const tasks = window.taskManager.tasks;
        const now = new Date();
        
        const today = tasks.filter(task => {
            const taskDate = new Date(task.createdAt);
            return taskDate.toDateString() === now.toDateString();
        });

        const thisWeek = tasks.filter(task => {
            const taskDate = new Date(task.createdAt);
            const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            return taskDate >= weekAgo;
        });

        return {
            totalTasks: tasks.length,
            completedTasks: tasks.filter(t => t.completed).length,
            pendingTasks: tasks.filter(t => !t.completed).length,
            todayTasks: today.length,
            weekTasks: thisWeek.length,
            completionRate: tasks.length > 0 ? (tasks.filter(t => t.completed).length / tasks.length * 100).toFixed(1) : 0
        };
    }

    // Función para validar entrada de tareas
    validateTaskInput(text) {
        if (!text || text.trim().length === 0) {
            return { valid: false, message: 'La tarea no puede estar vacía' };
        }
        
        if (text.length > 100) {
            return { valid: false, message: 'La tarea no puede tener más de 100 caracteres' };
        }

        // Verificar si ya existe una tarea similar
        const existingTask = window.taskManager.tasks.find(task => 
            task.text.toLowerCase().trim() === text.toLowerCase().trim()
        );

        if (existingTask) {
            return { valid: false, message: 'Ya existe una tarea similar' };
        }

        return { valid: true, message: 'Tarea válida' };
    }

    // Función para formatear tiempo transcurrido
    timeAgo(date) {
        const now = new Date();
        const diffTime = Math.abs(now - new Date(date));
        const diffMinutes = Math.floor(diffTime / (1000 * 60));
        const diffHours = Math.floor(diffTime / (1000 * 60 * 60));
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

        if (diffMinutes < 1) return 'Hace un momento';
        if (diffMinutes < 60) return `Hace ${diffMinutes} minuto${diffMinutes > 1 ? 's' : ''}`;
        if (diffHours < 24) return `Hace ${diffHours} hora${diffHours > 1 ? 's' : ''}`;
        if (diffDays < 7) return `Hace ${diffDays} día${diffDays > 1 ? 's' : ''}`;
        
        return new Date(date).toLocaleDateString('es-ES');
    }
}

// Inicializar utilidades cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    window.appUtilities = new AppUtilities();
    
    // Agregar información de atajos de teclado
    console.log('🚀 Gestión de Tareas cargada correctamente');
    console.log('⌨️ Atajos de teclado disponibles:');
    console.log('   • Ctrl/Cmd + Enter: Agregar tarea');
    console.log('   • Escape: Limpiar campo de entrada');
    console.log('   • Ctrl/Cmd + D: Eliminar tareas completadas');
});

// Funciones de utilidad globales
window.getStats = () => window.appUtilities.getAdvancedStats();
window.validateTask = (text) => window.appUtilities.validateTaskInput(text);