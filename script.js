const taskForm = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const taskDescriptionInput = document.getElementById('task-description');
const taskDueDateInput = document.getElementById('task-due-date');
const taskList = document.getElementById('task-list');
const filterControls = document.querySelector('.filter-controls');

let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let currentFilter = 'all';

function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

function formatDueDate(dueDate) {
    if (!dueDate) return 'N/A';
    const date = new Date(dueDate);
    return date.toLocaleString('en-US', {
        month: 'short', day: 'numeric',
        hour: '2-digit', minute: '2-digit'
    });
}

function renderTasks() {
    taskList.innerHTML = ''; 
    
    const filteredTasks = tasks.filter(task => {
        if (currentFilter === 'active') return !task.completed;
        if (currentFilter === 'completed') return task.completed;
        return true; 
    });


    filteredTasks.forEach((task) => {
        const listItem = document.createElement('li');
        
        listItem.setAttribute('data-id', task.id);
        
        if (task.completed) {
            listItem.classList.add('completed');
        }

        const dateDisplay = formatDueDate(task.dueDate);

        listItem.innerHTML = `
            <div class="task-header">
                <div class="task-info">
                    <span class="task-text editable-title">${task.text}</span>
                    <span class="task-date">${dateDisplay !== 'N/A' ? dateDisplay : ''}</span>
                </div>
                <div class="controls">
                    <button class="complete-btn">${task.completed ? 'Undo' : 'Complete'}</button>
                    <button class="edit-btn">Edit</button>
                    <button class="delete-btn">Delete</button>
                </div>
            </div>
            <div class="task-details">
                <p>Description: <span class="editable-description">${task.description || 'No description provided.'}</span></p>
            </div>
        `;
        taskList.appendChild(listItem);
    });
}

renderTasks(); 

taskForm.addEventListener('submit', (e) => {
    e.preventDefault(); 

    const newText = taskInput.value.trim();
    const newDescription = taskDescriptionInput.value.trim();
    const newDueDate = taskDueDateInput.value;

    if (newText) {
        const newTask = {
            id: Date.now(), 
            text: newText,
            description: newDescription,
            dueDate: newDueDate,
            completed: false
        };
        
        tasks.push(newTask);
        saveTasks(); 
        renderTasks(); 
        taskInput.value = ''; 
        taskDescriptionInput.value = '';
        taskDueDateInput.value = '';
    }
});

taskList.addEventListener('click', (e) => {
    const target = e.target;
    const listItem = target.closest('li');
    if (!listItem) return; 

    const taskId = parseInt(listItem.getAttribute('data-id'));
    const index = tasks.findIndex(t => t.id === taskId); 
    
    if (index === -1) return; 

    if (target.classList.contains('delete-btn')) {
        tasks.splice(index, 1);
        saveTasks();
        renderTasks();
        
    } else if (target.classList.contains('complete-btn')) {
        tasks[index].completed = !tasks[index].completed;
        saveTasks();
        renderTasks();

    } else if (target.classList.contains('edit-btn')) {
        const titleSpan = listItem.querySelector('.editable-title');
        const descSpan = listItem.querySelector('.editable-description');
        
        const isEditing = !listItem.classList.contains('editing');
        
        if (isEditing) {
            // Enable Inline Editing
            listItem.classList.add('editing');
            target.textContent = 'Save';
            
            titleSpan.contentEditable = 'true';
            descSpan.contentEditable = 'true';
            
            titleSpan.classList.add('editing-active');
            descSpan.classList.add('editing-active');
            
            titleSpan.focus();
        } else {
            // Disable Editing and SAVE
            listItem.classList.remove('editing');
            target.textContent = 'Edit';
            
            titleSpan.contentEditable = 'false';
            descSpan.contentEditable = 'false';
            
            titleSpan.classList.remove('editing-active');
            descSpan.classList.remove('editing-active');

            // Update task object and save
            tasks[index].text = titleSpan.textContent.trim();
            tasks[index].description = descSpan.textContent.trim();
            
            saveTasks();
            renderTasks();
        }
    }
});

filterControls.addEventListener('click', (e) => {
    const target = e.target;
    if (target.tagName !== 'BUTTON') return;

    filterControls.querySelectorAll('button').forEach(btn => btn.classList.remove('active'));

    currentFilter = target.id.replace('filter-', '');
    target.classList.add('active');
    
    renderTasks();
});