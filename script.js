// Initialize players
let maxPlayers = 8; // max slots
let players = [];
let coinSide = Math.random() < 0.5 ? "red" : "blue";
let coinHistory = [coinSide];

// Populate player slots
const playerSlotSelect = document.getElementById("playerSlot");
for (let i = 1; i <= maxPlayers; i++) {
    let opt = document.createElement("option");
    opt.value = i - 1;
    opt.text = `Player ${i}`;
    playerSlotSelect.add(opt);
}

// Load public elements
const turnOrderList = document.getElementById("turnOrderList");
const coinText = document.getElementById("coinText");
const coinHistoryEl = document.getElementById("coinHistory");

// Update coin display
function updateCoinDisplay() {
    coinText.textContent = `Tie-breaker: ${coinSide.toUpperCase()}`;
    coinHistoryEl.textContent = `Flip history: ${coinHistory.join(" → ").toUpperCase()}`;
}

// Player ready logic
document.getElementById("readyButton").addEventListener("click", () => {
    const slot = parseInt(playerSlotSelect.value);
    const name = document.getElementById("playerName").value || `Player ${slot+1}`;
    const team = document.getElementById("playerTeam").value;
    const level = parseInt(document.getElementById("playerLevel").value) || 1;
    const booster = parseInt(document.getElementById("playerBooster").value) || 0;
    const card = parseInt(document.getElementById("playerCard").value) || 0;

    if (!players[slot]) {
        players[slot] = {name, team, level, booster, card, ready: true};
    } else {
        // Update info
        players[slot].name = name;
        players[slot].team = team;
        players[slot].level = level;
        players[slot].booster = booster;
        players[slot].card = card;
        players[slot].ready = true;
    }

    document.getElementById("privateMessage").textContent = "Submitted ✅";

    updatePublicStatus();

    // Check if all ready
    if (players.filter(p => p && p.ready).length === getActivePlayersCount()) {
        revealTurnOrder();
    }
});

// Count active players (non-empty slots)
function getActivePlayersCount() {
    return players.filter(p => p).length;
}

// Update public readiness
function updatePublicStatus() {
    turnOrderList.innerHTML = "";
    players.forEach(p => {
        if (p) {
            const li = document.createElement("li");
            li.textContent = `${p.name} - Ready: ${p.ready ? "✅" : "❌"}`;
            li.className = p.team;
            turnOrderList.appendChild(li);
        }
    });
    updateCoinDisplay();
}

// Reveal turn order with tie-breaking
function revealTurnOrder() {
    // Prepare data
    let tempPlayers = players.filter(p => p).map(p => {
        return {...p, total: p.card + p.booster};
    });

    // Sort by total initiative descending
    tempPlayers.sort((a,b) => b.total - a.total);

    let finalOrder = [];
    let i = 0;
    while (i < tempPlayers.length) {
        let tieGroup = [tempPlayers[i]];
        let j = i + 1;
        while (j < tempPlayers.length && tempPlayers[j].total === tempPlayers[i].total) {
            tieGroup.push(tempPlayers[j]);
            j++;
        }

        // Handle tie group
        if (tieGroup.length === 1) {
            finalOrder.push(tieGroup[0]);
        } else {
            // Split into same-team vs cross-team
            let redTeam = tieGroup.filter(p => p.team === "red");
            let blueTeam = tieGroup.filter(p => p.team === "blue");

            if (redTeam.length > 0 && blueTeam.length > 0) {
                // Cross-team tie, apply coin
                if (coinSide === "red") {
                    finalOrder.push(...redTeam);
                    finalOrder.push(...blueTeam);
                    coinSide = "blue";
                } else {
                    finalOrder.push(...blueTeam);
                    finalOrder.push(...redTeam);
                    coinSide = "red";
                }
                coinHistory.push(coinSide);
            } else {
                // Same-team tie, list with "or" and duplicate
                tieGroup.forEach(p => finalOrder.push(p));
            }
        }

        i += tieGroup.length;
    }

    // Update public turn order
    turnOrderList.innerHTML = "";
    finalOrder.forEach(p => {
        const li = document.createElement("li");
        li.textContent = `${p.name} (Level ${p.level}) - Total: ${p.total}`;
        li.className = p.team;
        turnOrderList.appendChild(li);
    });

    // Clear only current card initiative for next round
    players.forEach(p => {
        if (p) p.card = 0;
    });

    // Reset ready for next turn
    players.forEach(p => {
        if (p) p.ready = false;
    });

    updateCoinDisplay();
}