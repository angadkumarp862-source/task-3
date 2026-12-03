// Select main HTML elements using getElementById and querySelector
const menuBtn = document.getElementById("menu-btn");
const sidebar = document.getElementById("sidebar");
const themeToggleBtn = document.getElementById("theme-toggle");
const navLinks = document.querySelectorAll(".nav-link");
const notificationBox = document.getElementById("notification");

// Dashboard statistic elements
const totalStudentsEl = document.getElementById("total-students");
const totalCoursesEl = document.getElementById("total-courses");
const completedTasksEl = document.getElementById("completed-tasks");
const pendingTasksEl = document.getElementById("pending-tasks");

// Student form and table elements
const studentForm = document.querySelector("#student-form");
const fullNameInput = document.getElementById("full-name");
const emailInput = document.getElementById("email");
const phoneInput = document.getElementById("phone");
const courseSelect = document.getElementById("course");
const studentSearchInput = document.getElementById("student-search");
const studentTableBody = document.getElementById("student-table-body");
const noStudentsMsg = document.getElementById("no-students-msg");

// Task form and list elements
const taskForm = document.querySelector("#task-form");
const taskInput = document.getElementById("task-input");
const taskSearchInput = document.getElementById("task-search");
const taskList = document.getElementById("task-list");
const noTasksMsg = document.getElementById("no-tasks-msg");

// Load saved data from LocalStorage (or start with empty arrays)
let students = JSON.parse(localStorage.getItem("students")) || [];
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let notificationTimer;

// --------------------------------------------------
// 1. Notification Helper
// --------------------------------------------------
function showNotification(message, type) {
  notificationBox.textContent = message;
  notificationBox.classList.remove("hidden", "success", "error");
  notificationBox.classList.add(type);

  // Hide the notification after 3 seconds
  clearTimeout(notificationTimer);
  notificationTimer = setTimeout(function () {
    notificationBox.classList.add("hidden");
  }, 3000);
}

// --------------------------------------------------
// 2. Mobile Menu & Navigation
// --------------------------------------------------
menuBtn.addEventListener("click", function () {
  sidebar.classList.toggle("show");
});

navLinks.forEach(function (link) {
  link.addEventListener("click", function () {
    navLinks.forEach(function (item) {
      item.classList.remove("active");
    });
    link.classList.add("active");
    sidebar.classList.remove("show");
  });
});

// --------------------------------------------------
// 3. Dark Mode Toggle (Saved in LocalStorage)
// --------------------------------------------------
function loadSavedTheme() {
  const savedTheme = localStorage.getItem("theme");
  if (savedTheme === "dark") {
    document.body.classList.add("dark-mode");
    themeToggleBtn.textContent = "Light Mode";
  } else {
    themeToggleBtn.textContent = "Dark Mode";
  }
}

themeToggleBtn.addEventListener("click", function () {
  document.body.classList.toggle("dark-mode");

  if (document.body.classList.contains("dark-mode")) {
    localStorage.setItem("theme", "dark");
    themeToggleBtn.textContent = "Light Mode";
  } else {
    localStorage.setItem("theme", "light");
    themeToggleBtn.textContent = "Dark Mode";
  }
});

// --------------------------------------------------
// 4. Update Dashboard Statistics
// --------------------------------------------------
function updateStats() {
  // Count total students
  totalStudentsEl.textContent = students.length;

  // Count unique courses selected by registered students
  const uniqueCourses = [];
  students.forEach(function (student) {
    if (!uniqueCourses.includes(student.course)) {
      uniqueCourses.push(student.course);
    }
  });
  totalCoursesEl.textContent = uniqueCourses.length;

  // Count completed and pending tasks using array filter()
  const completedCount = tasks.filter(function (task) {
    return task.completed === true;
  }).length;

  const pendingCount = tasks.filter(function (task) {
    return task.completed === false;
  }).length;

  completedTasksEl.textContent = completedCount;
  pendingTasksEl.textContent = pendingCount;
}

// --------------------------------------------------
// 5. Student Registration, Display & Search
// --------------------------------------------------
function saveStudents() {
  localStorage.setItem("students", JSON.stringify(students));
}

function displayStudents() {
  const searchText = studentSearchInput.value.trim().toLowerCase();

  // Filter students by full name
  const filteredStudents = students.filter(function (student) {
    return student.name.toLowerCase().includes(searchText);
  });

  // Clear existing rows
  studentTableBody.innerHTML = "";

  if (filteredStudents.length === 0) {
    noStudentsMsg.classList.remove("hidden");
    noStudentsMsg.textContent =
      students.length === 0
        ? "No students registered yet."
        : "No matching students found.";
    return;
  }

  noStudentsMsg.classList.add("hidden");

  // Create a table row for each student
  filteredStudents.forEach(function (student) {
    const row = document.createElement("tr");

    const nameCell = document.createElement("td");
    nameCell.textContent = student.name;

    const emailCell = document.createElement("td");
    emailCell.textContent = student.email;

    const phoneCell = document.createElement("td");
    phoneCell.textContent = student.phone;

    const courseCell = document.createElement("td");
    courseCell.textContent = student.course;

    const actionCell = document.createElement("td");
    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.textContent = "Delete";
    deleteBtn.className = "btn btn-small btn-danger";

    deleteBtn.addEventListener("click", function () {
      deleteStudent(student.id);
    });

    actionCell.appendChild(deleteBtn);

    row.appendChild(nameCell);
    row.appendChild(emailCell);
    row.appendChild(phoneCell);
    row.appendChild(courseCell);
    row.appendChild(actionCell);

    studentTableBody.appendChild(row);
  });
}

function deleteStudent(studentId) {
  students = students.filter(function (student) {
    return student.id !== studentId;
  });

  saveStudents();
  displayStudents();
  updateStats();
  showNotification("Student removed successfully.", "success");
}

// Handle student registration form submission
studentForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const fullName = fullNameInput.value.trim();
  const email = emailInput.value.trim();
  const phone = phoneInput.value.trim();
  const course = courseSelect.value;

  // Basic form validation
  if (fullName === "" || email === "" || phone === "" || course === "") {
    showNotification("Please fill in all student registration fields.", "error");
    return;
  }

  if (!email.includes("@") || !email.includes(".")) {
    showNotification("Please enter a valid email address.", "error");
    return;
  }

  if (phone.length < 10 || isNaN(Number(phone))) {
    showNotification("Please enter a valid 10-digit phone number.", "error");
    return;
  }

  // Create new student object and add it to the array
  const newStudent = {
    id: Date.now(),
    name: fullName,
    email: email,
    phone: phone,
    course: course,
  };

  students.push(newStudent);
  saveStudents();
  displayStudents();
  updateStats();

  studentForm.reset();
  showNotification("Student registered successfully!", "success");
});

studentSearchInput.addEventListener("input", displayStudents);

// --------------------------------------------------
// 6. Task Management (Add, Complete, Delete, Search)
// --------------------------------------------------
function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function displayTasks() {
  const searchText = taskSearchInput.value.trim().toLowerCase();

  // Filter tasks by title
  const filteredTasks = tasks.filter(function (task) {
    return task.title.toLowerCase().includes(searchText);
  });

  taskList.innerHTML = "";

  if (filteredTasks.length === 0) {
    noTasksMsg.classList.remove("hidden");
    noTasksMsg.textContent =
      tasks.length === 0 ? "No tasks added yet." : "No matching tasks found.";
    return;
  }

  noTasksMsg.classList.add("hidden");

  // Build list items for each task
  filteredTasks.forEach(function (task) {
    const li = document.createElement("li");
    li.className = "task-item";
    if (task.completed) {
      li.classList.add("completed");
    }

    const taskInfo = document.createElement("div");
    taskInfo.className = "task-info";

    const titleSpan = document.createElement("span");
    titleSpan.className = "task-title";
    titleSpan.textContent = task.title;

    const statusBadge = document.createElement("span");
    statusBadge.className = "task-status";
    if (task.completed) {
      statusBadge.textContent = "Completed";
      statusBadge.classList.add("status-completed");
    } else {
      statusBadge.textContent = "Pending";
      statusBadge.classList.add("status-pending");
    }

    taskInfo.appendChild(titleSpan);
    taskInfo.appendChild(statusBadge);

    const actionsDiv = document.createElement("div");
    actionsDiv.className = "task-actions";

    const toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.className = task.completed
      ? "btn btn-small btn-warning"
      : "btn btn-small btn-success";
    toggleBtn.textContent = task.completed ? "Undo" : "Complete";

    toggleBtn.addEventListener("click", function () {
      toggleTaskStatus(task.id);
    });

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "btn btn-small btn-danger";
    deleteBtn.textContent = "Delete";

    deleteBtn.addEventListener("click", function () {
      deleteTask(task.id);
    });

    actionsDiv.appendChild(toggleBtn);
    actionsDiv.appendChild(deleteBtn);

    li.appendChild(taskInfo);
    li.appendChild(actionsDiv);
    taskList.appendChild(li);
  });
}

function toggleTaskStatus(taskId) {
  tasks.forEach(function (task) {
    if (task.id === taskId) {
      task.completed = !task.completed;
    }
  });

  saveTasks();
  displayTasks();
  updateStats();
  showNotification("Task status updated!", "success");
}

function deleteTask(taskId) {
  tasks = tasks.filter(function (task) {
    return task.id !== taskId;
  });

  saveTasks();
  displayTasks();
  updateStats();
  showNotification("Task deleted.", "success");
}

// Handle adding a new task
taskForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const title = taskInput.value.trim();
  if (title === "") {
    showNotification("Please enter a task title.", "error");
    return;
  }

  const newTask = {
    id: Date.now(),
    title: title,
    completed: false,
  };

  tasks.push(newTask);
  saveTasks();
  displayTasks();
  updateStats();

  taskForm.reset();
  showNotification("New task added!", "success");
});

taskSearchInput.addEventListener("input", displayTasks);

// --------------------------------------------------
// 7. Initial Page Load
// --------------------------------------------------
loadSavedTheme();
displayStudents();
displayTasks();
updateStats();
