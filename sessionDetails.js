const params = new URLSearchParams(window.location.search);
const sessionName = decodeURIComponent(params.get("session"));
document.getElementById("sessionName").innerHTML = `Session details: ${sessionName}`;
let solves = JSON.parse(sessionStorage.getItem("sessionData"));
window.onload = addHTML;
let specifiedTime = [SessionUtils.getSessionTimeInterval(solves)[0], SessionUtils.getSessionTimeInterval(solves)[1]];

function addHTML() {
    let filteredSolves = SessionUtils.getFilteredSolves(solves, specifiedTime[0], specifiedTime[1]);

    if (filteredSolves) {
        let fs = filteredSolves;
        var html = getTotalSolves(fs) + getTotalHours(fs) + getSolvingHours(fs) + getSolvingPercentage(fs) + getTotalDays(fs) + "<br>";

        document.getElementById("sessionDetails").innerHTML = html;
    } else {
        document.getElementById("sessionDetails").innerHTML = "<p>No session data found.</p>";
    }
}
function changeDropdown(changeYear) {
    let interval = document.getElementById("timeInterval");
    let interval2 = document.getElementById("timeInterval2");
    let datePicker = document.getElementById("date");
    let sessionDates = SessionUtils.getSessionTimeInterval(solves);
    let options1 = [];
    let options2 = [];
    let selectedYear;

    switch (document.getElementById("timeType").value) {
        case "All time":
            hideElements(false, false, false);
            break;
        case "Year":
            if (!changeYear) 
                break;

            hideElements(true, false, false);
            
            for (let i = sessionDates[1].getFullYear(); i >= sessionDates[0].getFullYear(); i--) {
                options1.push(i);
            }

            break;
        case "Month":
            hideElements(true, true, false);

            let monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

            for (let i = sessionDates[1].getFullYear(); i >= sessionDates[0].getFullYear(); i--) {
                options1.push(i);
            }

            selectedYear = changeYear ? options1[0] : interval.value;

            if (selectedYear == sessionDates[1].getFullYear()) {
                let singleYear = sessionDates[1].getFullYear() == sessionDates[0].getFullYear();

                for (let i = sessionDates[1].getMonth(); i >= singleYear ? sessionDates[0].getMonth() : 0; i--) {
                    options2.push(monthNames[i]);
                }

                break;
            }
            if (selectedYear == sessionDates[0].getFullYear()) {
                for (let i = 11; i >= sessionDates[0].getMonth(); i--) {
                    options2.push(monthNames[i]);
                }
                break;
            }
            options2 = monthNames.reverse();
            break;
        case "Week":
            hideElements(true, true, false);

            for (let i = sessionDates[1].getFullYear(); i >= sessionDates[0].getFullYear(); i--) {
                options1.push(i);
            }

            selectedYear = changeYear ? options1[0] : interval.value;

            if (selectedYear == sessionDates[1].getFullYear()) {
                let singleYear = sessionDates[1].getFullYear() == sessionDates[0].getFullYear();
                for (let i = SessionUtils.getWeekNumber(sessionDates[1]); i >= (singleYear ? SessionUtils.getWeekNumber(sessionDates[0]) : 1); i--) {
                    options2.push(i);
                }

                break;
            }

            if (selectedYear == sessionDates[0].getFullYear()) {
                for (let i = SessionUtils.getWeekNumber(new Date(selectedYear.toString() + "-12-28")); i >= SessionUtils.getWeekNumber(sessionDates[0]); i--) {
                    options2.push(i);
                }
                break;
            }

            for (let i = SessionUtils.getWeekNumber(new Date(selectedYear.toString() + "-12-28")); i >= 1; i--) {
                options2.push(i);
            }            

            break;
        case "Day":
            hideElements(false, false, true);


            break;
    }
    setOptions(options1, options2, changeYear);


    function hideElements(intervalVisible, interval2Visible, datePickerVisible) {
        interval.style.visibility = intervalVisible ? "visible" : "hidden";
        interval2.style.visibility = interval2Visible ? "visible" : "hidden";
        datePicker.style.visibility = datePickerVisible ? "visible" : "hidden";
    }
    function setOptions(option1Array, options2Array, changeYear) {

        if (changeYear) {
            interval.innerHTML = ""; 
            for (let option of option1Array) {
                let opt = document.createElement("option");
                opt.value = option;
                opt.innerHTML = option;
                interval.appendChild(opt);
            }
        }
        interval2.innerHTML = ""; 
        for (let option of options2Array) {
            let opt = document.createElement("option");
            opt.value = option;
            opt.innerHTML = option;
            interval2.appendChild(opt);
        }
    }
    updateData();
}
function updateData() {
    let interval = document.getElementById("timeInterval");
    let interval2 = document.getElementById("timeInterval2");
    let datePicker = document.getElementById("date");

    switch (document.getElementById("timeType").value) {
        case "All time":
            specifiedTime = [SessionUtils.getSessionTimeInterval(solves)[0], SessionUtils.getSessionTimeInterval(solves)[1]];
            break;
        case "Year":
            specifiedTime = [new Date(interval.value, 0, 1), new Date(interval.value, 11, 31)];
            break;
        case "Month":
            const monthNames = ["January", "February", "March", "April", "May", "June", 
                "July", "August", "September", "October", "November", "December"];
            const selectedMonth = monthNames.indexOf(interval2.value);
            specifiedTime = [new Date(interval.value, selectedMonth, 1), new Date(interval.value, selectedMonth + 1, 0)];
            break;
        case "Week":
            date1 = SessionUtils.getDateFromWeek(interval2.value, interval.value);    
            date2 = new Date(date1.getTime() + 7 * 24 * 60 * 60 * 1000); // Lägger till 6 dagar för att få hela veckan
            console.log(date1);
            console.log(date2);
            specifiedTime = [date1, date2];
            break;
        case "Day":
            let start = new Date(datePicker.value);
            let end = new Date(start);
            end.setDate(end.getDate() + 1);
            specifiedTime = [start, end];
            break;
    }
    

    addHTML();
}




function getTotalSolves(sessionData) {
    return `<p>Total solves: ${SessionUtils.getTotalSolves(sessionData).toString()}</p>`;
}
function getTotalHours(sessionData) {
    return `<p>Total session time: ${SessionUtils.getTotalHours(sessionData).toString()} hours</p>`;
}
function getSolvingHours(sessionData) {
    return `<p>Total solving time: ${SessionUtils.getSolvingHours(sessionData).toString()} hours</p>`;
}
function getSolvingPercentage(sessionData) {
    return `<p>Solving percentage: ${SessionUtils.calculateSolvingPercentage(sessionData).toString()}%</p>`;
}
function getTotalDays(sessionData) {
    return `<p>Total days: ${SessionUtils.getTotalDays(sessionData).toString()}</p>`;
}
