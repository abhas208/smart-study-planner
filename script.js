// Get HTML elements
const taskForm = document.getElementById("taskForm");
const taskName = document.getElementById("taskName");
const subject = document.getElementById("subject");
const deadline = document.getElementById("deadline");
const priority = document.getElementById("priority");
const tasksContainer = document.getElementById("tasksContainer");
// Store tasks
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let weeklyChart = null;
// Add Task
taskForm.addEventListener("submit", function(event) {
    event.preventDefault();
    const task = {
        id: Date.now(),
        name: taskName.value,
        subject: subject.value,
        deadline: deadline.value,
        priority: priority.value,
        completed: false
    };
    tasks.push(task);
    displayTasks();
    taskForm.reset();
});
// Display Tasks
function displayTasks() {
    tasksContainer.innerHTML = "";
    tasks.forEach(function(task) {
        const taskDiv = document.createElement("div");
        taskDiv.className = "task-item";
        taskDiv.innerHTML = `
            <div>
                <h3 class="${task.completed ? 'completed' : ''}">
                    ${task.name}
                </h3>
                <p>Subject: ${task.subject}</p>
                <p>Deadline: ${task.deadline}</p>
                <p>Priority: ${task.priority}</p>
                <p>Status: ${task.completed ? 'Completed' : 'Pending'}</p>
            </div>
            <div class="task-actions">
               <div class="task-actions">

    <button onclick="editTask(${task.id})">
        Edit
    </button>
    <button onclick="toggleTask(${task.id})">
        ${task.completed ? 'Undo' : 'Complete'}
    </button>
    <button onclick="deleteTask(${task.id})">
        Delete
    </button>
</div>
                </button>
            </div>
        `;
        tasksContainer.appendChild(taskDiv);
    });
    updateDashboard();
}
// Complete or Undo Task
function toggleTask(id) {
    tasks.forEach(function(task) {

        if (task.id === id) {

            task.completed = !task.completed;

            if (task.completed) {

                task.completedDate = new Date().toLocaleDateString("en-CA");

            } else {

                task.completedDate = null;

            }
        }
    });
    displayTasks();
}
// Delete Task
function deleteTask(id) {
    tasks = tasks.filter(function(task) {
        return task.id !== id;
    });
    displayTasks();
}
// Update Dashboard
function updateDashboard(){
saveTasks(); 
    const total = tasks.length;
    const completed = tasks.filter(function(task) {
        return task.completed;
    }).length;
    const pending = total - completed;
    document.getElementById("totalTasks").textContent = total;
    document.getElementById("completedTasks").textContent = completed;
    document.getElementById("pendingTasks").textContent = pending;
    updateProgress();
    updateStreak();
    updateWeeklyChart();
}
// Save tasks in LocalStorage
function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}
// Display saved tasks when page loads
displayTasks();
function editTask(id) {

    const task = tasks.find(function(task) {
        return task.id === id;
    });

    if (task) {
        taskName.value = task.name;
        subject.value = task.subject;
        deadline.value = task.deadline;
        priority.value = task.priority;
        deleteTask(id);
    }
}

//timer

let timeLeft = 25 * 60;
let timerInterval = null;
let isStudyTime = true;

// Get HTML elements
const timerDisplay = document.getElementById("timer");
const timerMode = document.getElementById("timerMode");

const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const resetBtn = document.getElementById("resetBtn");

// Update timer display
function updateTimer() {

    let minutes = Math.floor(timeLeft / 60);
    let seconds = timeLeft % 60;

    timerDisplay.textContent =
        String(minutes).padStart(2, "0") + ":" +
        String(seconds).padStart(2, "0");
}

// Start Timer
startBtn.addEventListener("click", function() {

    if (timerInterval !== null) {
        return;
    }

    timerInterval = setInterval(function() {

        if (timeLeft > 0) {

            timeLeft--;

            updateTimer();

        } else {

            clearInterval(timerInterval);
            timerInterval = null;

            if (isStudyTime) {

                alert("Study session completed! Take a 5-minute break.");

                isStudyTime = false;
                timeLeft = 5 * 60;
                timerMode.textContent = "Break Time";

            } else {

                alert("Break completed! Time to study.");

                isStudyTime = true;
                timeLeft = 25 * 60;
                timerMode.textContent = "Study Time";

            }

            updateTimer();

        }

    }, 1000);

});

// Pause Timer
pauseBtn.addEventListener("click", function() {

    clearInterval(timerInterval);
    timerInterval = null;

});

// Reset Timer
resetBtn.addEventListener("click", function() {

    clearInterval(timerInterval);
    timerInterval = null;

    isStudyTime = true;
    timeLeft = 25 * 60;

    timerMode.textContent = "Study Time";

    updateTimer();

});

// Initial display
updateTimer();

// Study Progress Tracker

function updateProgress() {

    const today = new Date().toLocaleDateString("en-CA");

    // Today's tasks
    const todayTasks = tasks.filter(function(task) {
        return task.deadline === today;
    });

    const todayCompleted = todayTasks.filter(function(task) {
        return task.completed;
    }).length;

    const todayPending = todayTasks.length - todayCompleted;

    // Weekly tasks (Monday to Sunday)
    const now = new Date();

    const day = (now.getDay() + 6) % 7;

    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - day);
    weekStart.setHours(0, 0, 0, 0);

    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 7);

    const weeklyCompleted = tasks.filter(function(task) {

        const taskDate = new Date(task.deadline + "T00:00:00");

        return task.completed &&
               taskDate >= weekStart &&
               taskDate < weekEnd;

    }).length;

    // Overall progress
    const completed = tasks.filter(function(task) {
        return task.completed;
    }).length;

    const percentage = tasks.length === 0
        ? 0
        : Math.round((completed / tasks.length) * 100);

    // Update HTML
    document.getElementById("todayCompleted").textContent =
        todayCompleted;

    document.getElementById("todayPending").textContent =
        todayPending;

    document.getElementById("weeklyCompleted").textContent =
        weeklyCompleted;

    document.getElementById("progressFill").style.width =
        percentage + "%";

    document.getElementById("progressText").textContent =
        percentage + "% Completed";
}

// Dark and Light Mode

const themeBtn = document.getElementById("themeBtn");

// Load saved theme
if (localStorage.getItem("theme") === "dark") {

    document.body.classList.add("dark-mode");

    themeBtn.textContent = "☀️ Light Mode";

}

// Switch theme
themeBtn.addEventListener("click", function() {

    document.body.classList.toggle("dark-mode");

    if (document.body.classList.contains("dark-mode")) {

        themeBtn.textContent = "☀️ Light Mode";

        localStorage.setItem("theme", "dark");

    } else {

        themeBtn.textContent = "🌙 Dark Mode";

        localStorage.setItem("theme", "light");

    }

});

// Daily Study Streak Tracker

function updateStreak() {

    // Get completed task dates
    const completedDates = tasks
        .filter(function(task) {
            return task.completed;
        })
        .map(function(task) {
            return task.completedDate;
        })
        .filter(Boolean);

    // Remove duplicate dates
    const uniqueDates = [...new Set(completedDates)];

    // Sort dates
    uniqueDates.sort().reverse();

    // Get today's date
    const today = new Date();

    function formatDate(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    // Check whether streak includes today or yesterday
    const todayDate = formatDate(today);

    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);

    const yesterdayDate = formatDate(yesterday);

    let streak = 0;

    let currentDate;

    if (uniqueDates.includes(todayDate)) {
        currentDate = new Date(today);
    } else if (uniqueDates.includes(yesterdayDate)) {
        currentDate = new Date(yesterday);
    } else {
        currentDate = null;
    }

    // Count consecutive days
    while (currentDate !== null) {

        const dateString = formatDate(currentDate);

        if (uniqueDates.includes(dateString)) {

            streak++;

            currentDate.setDate(currentDate.getDate() - 1);

        } else {

            break;

        }
    }

    // Display streak
    document.getElementById("streakCount").textContent =
        streak + (streak === 1 ? " Day" : " Days");

    document.getElementById("streakMessage").textContent =
        streak > 0
        ? "Amazing! Keep your study streak alive! 🔥"
        : "Complete a study task today to start your streak!";
}

// Browser Study Notifications

const reminderTime = document.getElementById("reminderTime");

const setReminderBtn = document.getElementById("setReminderBtn");

const cancelReminderBtn = document.getElementById("cancelReminderBtn");

const reminderStatus = document.getElementById("reminderStatus");

let reminderTimeout = null;

// Set Reminder
setReminderBtn.addEventListener("click", async function() {

    // Check browser notification support
    if (!("Notification" in window)) {

        reminderStatus.textContent =
            "Your browser does not support notifications.";

        return;

    }

    // Request permission
    const permission = await Notification.requestPermission();

    if (permission !== "granted") {

        reminderStatus.textContent =
            "Please allow browser notifications.";

        return;

    }

    const selectedTime = new Date(reminderTime.value);

    const currentTime = new Date();

    if (!reminderTime.value || selectedTime <= currentTime) {

        reminderStatus.textContent =
            "Please select a future date and time.";

        return;

    }

    // Clear previous reminder
    clearTimeout(reminderTimeout);

    const delay = selectedTime.getTime() - currentTime.getTime();

    reminderTimeout = setTimeout(function() {

        new Notification("Study Reminder 📚", {

            body: "It's time to study! Stay focused and achieve your goals.",

        });

        reminderStatus.textContent = "Reminder notification sent!";

        reminderTimeout = null;

    }, delay);

    reminderStatus.textContent = "Reminder successfully scheduled!";

});

// Cancel Reminder
cancelReminderBtn.addEventListener("click", function() {

    clearTimeout(reminderTimeout);

    reminderTimeout = null;

    reminderTime.value = "";

    reminderStatus.textContent = "Reminder cancelled.";

});

// Weekly Productivity Chart

function updateWeeklyChart() {

    const today = new Date();

    // Find Monday of current week
    const monday = new Date(today);

    const day = (today.getDay() + 6) % 7;

    monday.setDate(today.getDate() - day);

    monday.setHours(0, 0, 0, 0);

    // Store weekday names
    const labels = [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday"
    ];
    // Count completed tasks each day
    const completedPerDay = [0, 0, 0, 0, 0, 0, 0];
    tasks.forEach(function(task) {
        if (task.completed && task.completedDate) {
          const completedDate = new Date(
                task.completedDate + "T00:00:00"
            );
            const difference = Math.round(
                (completedDate - monday) / (1000 * 60 * 60 * 24)
            );
            if (difference >= 0 && difference < 7) {
                completedPerDay[difference]++;
            }
        }
    });
    // Get chart element
    const ctx = document.getElementById("weeklyChart");
    // Update existing chart
    if (weeklyChart !== null) {
        weeklyChart.data.datasets[0].data = completedPerDay;
        weeklyChart.update();
        return;
    }
    // Create new chart
    weeklyChart = new Chart(ctx, {
        type: "bar",
        data: {
            labels: labels,
            datasets: [{
                label: "Completed Tasks",
                data: completedPerDay,
                backgroundColor: "#3156a3",
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        precision: 0
                    }
                }
            }
        }
    });
}
