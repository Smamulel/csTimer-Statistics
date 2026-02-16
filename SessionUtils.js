class SessionUtils {
    static getTotalHours(sessionData) {
        let cumulativeTime = 0;
        let previousTimestamp = 0;
        sessionData.sort((a, b) => a[3] - b[3]);

        for (let i = 0; i < sessionData.length; i++) {
            let solve = sessionData[i];
            let time = solve[0][1];
            let timestamp = solve[3] * 1000;

            if (i == 0) {
                cumulativeTime += time;
                previousTimestamp = timestamp;
                continue;
            }

            if (timestamp < previousTimestamp) {
                console.warn(`Varning: Negativ tid vid index ${i}. Timestamp: ${timestamp}, Föregående: ${previousTimestamp}`);
                continue;
            }

            if (timestamp > previousTimestamp + 5000 * 60 + time) {
                cumulativeTime += time;
            } else {
                cumulativeTime += Math.max(0, timestamp - previousTimestamp);
            }

            previousTimestamp = timestamp;
        }

        return Math.round(cumulativeTime / (1000 * 60 * 60) * 10) / 10;
    }

    static getSolvingHours(sessionData) {
        let time = 0;
        for (let solve of sessionData) {
            time += solve[0][1];
        }
        return Math.round(time / (1000 * 60 * 60) * 10) / 10;
    }

    static calculateSolvingPercentage(sessionData) {
        return Math.round((this.getSolvingHours(sessionData) / this.getTotalHours(sessionData)) * 1000) / 10;
    }
    static getSessionTimeInterval(sessionData) {
        let firstSolve = sessionData[0][3] * 1000;
        let lastSolve = sessionData[sessionData.length - 1][3] * 1000;

        return [new Date(firstSolve), new Date(lastSolve)];
    }
    static getTotalSolves(sessionData) {
        return sessionData.length;
    }
    static getTotalDays(sessionData) {
        if (!sessionData || sessionData.length === 0) return 0;
    
        let first = new Date(sessionData[0][3] * 1000);
        let last = new Date(sessionData[sessionData.length - 1][3] * 1000);
    
        first.setHours(0, 0, 0, 0);
        last.setHours(0, 0, 0, 0);
    
        let timeDiff = last - first;
    
        return Math.floor(timeDiff / (1000 * 60 * 60 * 24)) + 1;
    }
    static getWeekNumber(date) {
        const newDate = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
        const dayNum = newDate.getUTCDay() || 7;
        newDate.setUTCDate(newDate.getUTCDate() + 4 - dayNum);
        const yearStart = new Date(Date.UTC(newDate.getUTCFullYear(), 0, 1));
        const weekNo = Math.ceil((((newDate - yearStart) / 86400000) + 1) / 7);
        return weekNo;
    }
    static getDateFromWeek(week, year) {
        const simple = new Date(year, 0, 1 + (week - 1) * 7);
        const dayOfWeek = simple.getDay();
        const ISOweekStart = simple;
    
        if (dayOfWeek <= 4 && dayOfWeek > 0) {
            ISOweekStart.setDate(simple.getDate() - simple.getDay() + 1);
        } else {
            ISOweekStart.setDate(simple.getDate() + 8 - simple.getDay());
        }
    
        return ISOweekStart;
    }

    static convertJson(txt) {
        try {
            let parsedData = JSON.parse(txt);

            if (typeof parsedData.properties.sessionData === "string") {
                parsedData.properties.sessionData = JSON.parse(parsedData.properties.sessionData);
            }

            if (typeof parsedData.properties.scrFlt === "string") {
                parsedData.properties.scrFlt = JSON.parse(parsedData.properties.scrFlt);
            }

            return parsedData;
        } catch (error) {
            console.error("JSON parse error:", error);
            alert("Fel vid parsing av JSON. Kontrollera att filen är en giltig CSTimer-export.");
            return null;
        }
    }

    static createSessionHTML(session) {
        return `
            <div class="sessionBox" onclick="goToSession('${session.sessionName}')">
                <h3>${session.sessionName}</h3>
                <p>Hours: ${session.total}</p>
            </div>
        `;
    }
    static getFilteredSolves(solves, startDate, endDate) {
        return solves.filter(solve => {
            let date = new Date(solve[3] * 1000);
            return date >= startDate && date <= endDate;
        });
    }
}
