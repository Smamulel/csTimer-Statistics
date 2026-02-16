let parsedData;
let sessionArray;
let displayedData;

document.getElementById('fileInput').addEventListener('change', handleFile);

function handleFile() {
    let fileInput = document.getElementById('fileInput');

    if (fileInput.files.length === 0) {
        alert("Välj en fil först!");
        return;
    }

    let file = fileInput.files[0];

    if (file.type !== "text/plain") {
        alert("Endast .txt-filer är tillåtna!");
        return;
    }

    let reader = new FileReader();

    reader.onload = function(event) {
        let fileContent = event.target.result;
        parsedData = SessionUtils.convertJson(fileContent);
    
        if (!parsedData) return;
    
        sessionArray = Object.entries(parsedData.properties.sessionData)
            .map(([key, value]) => ({ sessionNumber: key, ...value }))
            .sort((a, b) => a.rank - b.rank);
    
        // Ta bort sessioner vars nycklar inte finns i parsedData
        sessionArray = sessionArray.filter(sessionObj => {
            let sessionKey = "session" + sessionObj.sessionNumber;
            return parsedData.hasOwnProperty(sessionKey);
        });
        
        displayedData = [];

        for (let sessionObj of sessionArray) {
            let sessionKey = "session" + sessionObj.sessionNumber;
            let total = SessionUtils.getTotalHours(parsedData[sessionKey]);
    
            displayedData.push({
                sessionName: sessionObj.name,
                total: total,
            });
        }
    
        //#region 🕵️‍♂️ Kolla efter dubbletter
        let nameSet = new Set();
        let duplicates = [];
    
        for (let session of displayedData) {
            if (nameSet.has(session.sessionName)) {
                duplicates.push(session.sessionName);
            } else {
                nameSet.add(session.sessionName);
            }
        }
        
        if (duplicates.length > 0) {
            alert("There exists multiple sessions with the following name:\n\n" + duplicates.join("\n") + 
                "\n\nRename the sessions in csTimer and try again.");
            return;
        }
        //#endregion
    
        renderSessions(displayedData);

        document.getElementById("sortButton").style.visibility = "visible";
    };
    

    reader.readAsText(file);
}

function renderSessions(sessions) {
    let output = sessions.map(session => SessionUtils.createSessionHTML(session)).join("");
    document.getElementById("text").innerHTML = output;
}

function goToSession(sessionName) {
    let sessionKey = "";
    for (let sessionObj of sessionArray) {

        if (sessionObj.name != sessionName)
            continue;
        
        sessionKey = "session" + sessionObj.sessionNumber;
        break;
    }
    
    sessionStorage.setItem("sessionData", JSON.stringify(parsedData[sessionKey]))

    const encodedName = encodeURIComponent(sessionName);
    window.location.href = `sessionDetails.html?session=${encodedName}`;
}

function sort() {
    let button = document.getElementById("sortButton");
    let timeSort = button.innerHTML == "Sort by time";
    button.innerHTML = timeSort ? "Sort by index" : "Sort by time";

    let sortedData = [...displayedData];
    if (timeSort) {
        sortedData.sort((a, b) => b.total - a.total);
    }

    renderSessions(sortedData);
}

