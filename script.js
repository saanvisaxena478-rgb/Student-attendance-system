
// Set today's date automatically
const dateInput = document.getElementById("attendanceDate");

const today = new Date();
const localDate = new Date(
    today.getTime() - today.getTimezoneOffset() * 60000
).toISOString().slice(0, 10);

dateInput.value = localDate;


// Function to display messages
function showMessage(message, isError = false) {
    const messageBox = document.getElementById("message");

    messageBox.innerText = message;
    messageBox.style.color = isError ? "red" : "green";
}


// 1. Fetch students and attendance from Python
async function loadStudents() {

    const selectedDate = dateInput.value;

    try {
        const response = await fetch("/api/attendance?date=" + selectedDate);

        const students = await response.json();

        const table = document.getElementById("studentTable");

        table.innerHTML = "";

        let presentCount = 0;
        let absentCount = 0;

        students.forEach(student => {

            const status = student.status || "Not Marked";

            if (status === "Present") presentCount++;
            if (status === "Absent") absentCount++;

            const row = document.createElement("tr");

            const rollCell = document.createElement("td");
            rollCell.textContent = student.roll_no;

            const nameCell = document.createElement("td");
            nameCell.textContent = student.name;

            const statusCell = document.createElement("td");
            statusCell.textContent = status;

            const actionCell = document.createElement("td");

            const presentButton = document.createElement("button");
            presentButton.textContent = "Present";
            presentButton.className = "present-btn";

            presentButton.onclick = () => {
                markAttendance(student.id, "Present");
            };

            const absentButton = document.createElement("button");
            absentButton.textContent = "Absent";
            absentButton.className = "absent-btn";

            absentButton.onclick = () => {
                markAttendance(student.id, "Absent");
            };

            actionCell.appendChild(presentButton);
            actionCell.appendChild(absentButton);

            row.appendChild(rollCell);
            row.appendChild(nameCell);
            row.appendChild(statusCell);
            row.appendChild(actionCell);

            table.appendChild(row);

        });

        document.getElementById("total").innerText = students.length;

        document.getElementById("present").innerText = presentCount;

        document.getElementById("absent").innerText = absentCount;

    } catch (error) {
        showMessage("Unable to load students", true);
    }
}


// 2. Add a new student
async function addStudent() {

    const name = document.getElementById("studentName").value.trim();

    const rollNo = document.getElementById("rollNo").value.trim();

    if (!name || !rollNo) {
        showMessage("Please enter name and roll number", true);
        return;
    }

    try {
        const response = await fetch("/api/students", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                name: name,
                roll_no: rollNo
            })

        });

        const result = await response.json();

        if (!response.ok) {
            showMessage(result.error, true);
            return;
        }

        showMessage(result.message);

        document.getElementById("studentName").value = "";
        document.getElementById("rollNo").value = "";

        loadStudents();

    } catch (error) {
        showMessage("Unable to add student", true);
    }
}


// 3. Mark attendance
async function markAttendance(studentId, status) {

    try {
        const response = await fetch("/api/attendance", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({

                student_id: studentId,

                status: status,

                date: dateInput.value

            })

        });

        const result = await response.json();

        if (!response.ok) {
            showMessage(result.error, true);
            return;
        }

        showMessage(result.message);

        loadStudents();

    } catch (error) {
        showMessage("Unable to save attendance", true);
    }
}


// 4. Reload attendance when date changes
dateInput.addEventListener("change", loadStudents);


// Load students when website opens
loadStudents();
