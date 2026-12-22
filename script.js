
// Sample student records
let students = [
    { id: 1, name: "Asha", subject: "Computer Science", mark: 92 },
    { id: 2, name: "Ravi", subject: "Mathematics", mark: 84 },
    { id: 3, name: "Priya", subject: "Physics", mark: 76 },
    { id: 4, name: "Arun", subject: "Chemistry", mark: 65 },
    { id: 5, name: "Kavin", subject: "Computer Science", mark: 48 }
];

let nextId = 6;


// Get grade based on mark
function getGrade(mark) {

    if (mark >= 90) {
        return "A+";
    }
    else if (mark >= 80) {
        return "A";
    }
    else if (mark >= 70) {
        return "B";
    }
    else if (mark >= 60) {
        return "C";
    }
    else if (mark >= 50) {
        return "D";
    }
    else {
        return "Needs practice";
    }
}


// Calculate average mark
function calculateAverage() {

    if (students.length === 0) {
        return 0;
    }

    let total = students.reduce(function(sum, student) {
        return sum + student.mark;
    }, 0);

    return (total / students.length).toFixed(2);
}


// Find the highest mark
function findHighestMark() {

    if (students.length === 0) {
        return 0;
    }

    let marks = students.map(function(student) {
        return student.mark;
    });

    return Math.max(...marks);
}


// Update dashboard statistics
function updateStatistics() {

    document.getElementById("totalStudents").textContent =
        students.length;

    document.getElementById("averageMark").textContent =
        calculateAverage();

    document.getElementById("highestMark").textContent =
        findHighestMark();
}


// Display student records in the table
function displayStudents(records) {

    let tableBody = document.getElementById("studentTableBody");
    let emptyMessage = document.getElementById("emptyMessage");

    tableBody.innerHTML = "";

    if (records.length === 0) {
        emptyMessage.style.display = "block";
    }
    else {
        emptyMessage.style.display = "none";
    }

    records.forEach(function(student) {

        let row = document.createElement("tr");

        let idCell = document.createElement("td");
        idCell.textContent = student.id;

        let nameCell = document.createElement("td");
        nameCell.textContent = student.name;

        let subjectCell = document.createElement("td");
        subjectCell.textContent = student.subject;

        let markCell = document.createElement("td");
        markCell.textContent = student.mark;

        let gradeCell = document.createElement("td");
        gradeCell.textContent = getGrade(student.mark);

        let actionCell = document.createElement("td");

        let deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.style.backgroundColor = "#dc2626";

        deleteButton.addEventListener("click", function() {
            deleteStudent(student.id);
        });

        actionCell.appendChild(deleteButton);

        row.appendChild(idCell);
        row.appendChild(nameCell);
        row.appendChild(subjectCell);
        row.appendChild(markCell);
        row.appendChild(gradeCell);
        row.appendChild(actionCell);

        tableBody.appendChild(row);

    });
}


// Add a new student
document.getElementById("studentForm").addEventListener("submit", function(event) {

    event.preventDefault();

    let name = document.getElementById("studentName").value.trim();
    let subject = document.getElementById("studentSubject").value.trim();
    let mark = Number(document.getElementById("studentMark").value);

    if (name === "" || subject === "") {
        showMessage("Please enter all student details.");
        return;
    }

    if (!Number.isInteger(mark) || mark < 0 || mark > 100) {
        showMessage("Please enter a valid mark between 0 and 100.");
        return;
    }

    let newStudent = {
        id: nextId,
        name: name,
        subject: subject,
        mark: mark
    };

    students.push(newStudent);
    nextId++;

    document.getElementById("studentForm").reset();

    refreshView();
    showMessage("Student record added successfully!");

});


// Search students by name or subject
document.getElementById("searchInput").addEventListener("input", function() {

    let searchText = this.value.trim().toLowerCase();

    let filteredStudents = students.filter(function(student) {

        return student.name.toLowerCase().includes(searchText) ||
               student.subject.toLowerCase().includes(searchText);

    });

    displayStudents(filteredStudents);

});


// Delete a student record
function deleteStudent(id) {

    students = students.filter(function(student) {
        return student.id !== id;
    });

    refreshView();
    showMessage("Student record deleted successfully!");

}


// Refresh the dashboard and records
function refreshView() {

    updateStatistics();

    let searchText = document.getElementById("searchInput")
        .value.trim().toLowerCase();

    let filteredStudents = students.filter(function(student) {

        return student.name.toLowerCase().includes(searchText) ||
               student.subject.toLowerCase().includes(searchText);

    });

    displayStudents(filteredStudents);

}


// Display status messages
function showMessage(message) {

    document.getElementById("statusMessage").textContent = message;

}


// Export student records as JSON
document.getElementById("exportBtn").addEventListener("click", function() {

    let jsonData = JSON.stringify(students, null, 2);

    let file = new Blob([jsonData], {
        type: "application/json"
    });

    let downloadLink = document.createElement("a");

    downloadLink.href = URL.createObjectURL(file);
    downloadLink.download = "student-records.json";

    downloadLink.click();

    URL.revokeObjectURL(downloadLink.href);

    showMessage("Student records exported successfully!");

});


// Import student records from JSON
document.getElementById("importFile").addEventListener("change", async function() {

    let file = this.files[0];

    if (!file) {
        return;
    }

    try {

        let fileText = await file.text();

        let importedStudents = JSON.parse(fileText);

        if (!Array.isArray(importedStudents)) {
            throw new Error("Invalid file format.");
        }

        let validRecords = importedStudents.every(function(student) {

            return student !== null &&
                   typeof student === "object" &&
                   !Array.isArray(student) &&
                   Number.isInteger(student.id) &&
                   student.id > 0 &&
                   typeof student.name === "string" &&
                   student.name.trim() !== "" &&
                   typeof student.subject === "string" &&
                   student.subject.trim() !== "" &&
                   Number.isInteger(student.mark) &&
                   student.mark >= 0 &&
                   student.mark <= 100;

        });

        if (!validRecords) {
            throw new Error("Student records contain invalid data.");
        }

        let uniqueIds = new Set(importedStudents.map(function(student) {
            return student.id;
        }));

        if (uniqueIds.size !== importedStudents.length) {
            throw new Error("Duplicate student IDs found.");
        }

        students = importedStudents.map(function(student) {

            return {
                id: student.id,
                name: student.name.trim(),
                subject: student.subject.trim(),
                mark: student.mark
            };

        });

        nextId = students.length > 0
            ? Math.max(...students.map(function(student) {
                return student.id;
            })) + 1
            : 1;

        document.getElementById("searchInput").value = "";

        refreshView();

        showMessage("Student records imported successfully!");

    }
    catch (error) {

        showMessage("Import failed: " + error.message);

    }

    this.value = "";

});


// Reset student records to sample data
document.getElementById("resetBtn").addEventListener("click", function() {

    students = [
        { id: 1, name: "Asha", subject: "Computer Science", mark: 92 },
        { id: 2, name: "Ravi", subject: "Mathematics", mark: 84 },
        { id: 3, name: "Priya", subject: "Physics", mark: 76 },
        { id: 4, name: "Arun", subject: "Chemistry", mark: 65 },
        { id: 5, name: "Kavin", subject: "Computer Science", mark: 48 }
    ];

    nextId = 6;

    document.getElementById("studentForm").reset();
    document.getElementById("searchInput").value = "";

    refreshView();

    showMessage("Sample student records restored!");

});


// Display initial student records
refreshView();
