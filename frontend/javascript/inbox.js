let safeDeleteCount = 0;
let scamDeletedCount = 0;
let gameOver = false;
let totalScams = 0;

const inboxList = document.getElementById("inbox-list");
const refreshBtn = document.getElementById("refresh-btn");
const emailCountEl = document.getElementById("email-count");
const statusEl = document.getElementById("game-status");
const warningEl = document.getElementById("warning");

const emailsData = [
    { sender: "Amazon", message: "(Delivery) Your order has shipped and will be arriving 09/08/26 - 14/08/26.", type: "safe"},
    { sender: "instagram_", message: "Dear user, you have requested for a password change. Click link below to activate your account", type: "scam" },
    { sender: "Toby Miller", message: "Scrum meeting tomorrow at 2pm. Our room booking number is CB.999.101.", type: "safe"},
    { sender: "Chloe.Yam", message: "Banking research document shared. Please access the doc!", type: "scam"},
    { sender: "Brian Kello", message: "Meeting cancelled next Monday due to public holiday", type: "safe"},
    { sender: "Woolworths Group", message: "(Application for Store Team Member) - Dear applicant, thank you for application. We regret to inform you that we have moved on with...", type: "safe"},
    { sender: "GrocerySHop", message: "congratulations🎉 You have 2 spins to win $1000000 claim 💰💰", type: "scam"},
    { sender: "LotteryCasino", message: "We have noticed a payment card fraud in your account. Please logn to your westpac account in the link below:", type: "scam"},
    { sender: "Support_BingLe1988", message: "You have recently purchased an electronic item📀, The Galaxy Smartphone Cover. Access details below.", type: "scam"},
    { sender: "McAfee Imporrant Notice", message: "Dear user, we have discovered (8) virus on your...", type: "scam"},
    { sender: "KFC Sender", message: "This weekend, we are giving away 1$ Zinger Burger Boxes.", type: "scam"},
    { sender: "Shein Australia", message: "Thank you for confirming your order. No action needed.", type: "safe"},
];

function updateCount() {
    if (!emailCountEl) return;
    emailCountEl.textContent = document.querySelectorAll(".email").length;
}

function resetGame() {
    safeDeleteCount = 0;
    scamDeletedCount = 0;
    gameOver = false;

    if (statusEl) statusEl.textContent = "";
    if (warningEl) warningEl.textContent = "";
}

function generateEmails() {
    inboxList.innerHTML = "";


    const shuffled = [...emailsData].sort(() => 0.5 - Math.random());
    const emailCount = Math.floor(Math.random() * emailsData.length) + 1;
    const selectedEmails = shuffled.slice(0, emailCount);


    totalScams = selectedEmails.filter(e => e.type === "scam").length;

    if (emailCountEl) {
        emailCountEl.textContent = selectedEmails.length;
    }

    selectedEmails.forEach(emailData => {
        const email = document.createElement("div");
        email.classList.add("email", "unread");
        email.dataset.type = emailData.type;

        email.innerHTML = `
            <input type="checkbox" class="email-checkbox">
            <span class="sender">${emailData.sender}</span>
            <span class="message">${emailData.message}</span>
            <button class="delete-btn">Delete</button>
        `;

        inboxList.appendChild(email);
    });
}

document.addEventListener("click", (e) => {
    if (!e.target.classList.contains("delete-btn")) return;
    if (gameOver) return;

    const emailEl = e.target.closest(".email");

    if (!emailEl) return;

    if (emailEl.dataset.type === "safe") {
        safeDeleteCount++;

        if (warningEl) {
            warningEl.textContent =
                `You deleted a legitimate email (${safeDeleteCount})`;
        }
    }

    if (emailEl.dataset.type === "scam") {
        scamDeletedCount++;
    }

    emailEl.remove();

    updateCount();
    checkGameState();
});

function checkGameState() {
    const status = document.getElementById("game-status");

    if (safeDeleteCount >= 3) {
        if (status) status.textContent = "You have: Failed";
        gameOver = true;
        return;
    }

    if (scamDeletedCount === totalScams) {
        if (status) status.textContent = "You have: Passed. Well done!!";
        gameOver = true;
        return;
    }

    if (safeDeleteCount === 2) {
        if (status) status.textContent = "If 1 more safe email is deleted, you will fail.";
    }
}

document.addEventListener("change", (e) => {
    if (!e.target.classList.contains("email-checkbox")) return;

    const email = e.target.closest(".email");

    if (!email) return;

    email.classList.toggle("active", e.target.checked);
    email.classList.toggle("unread", !e.target.checked);
});

refreshBtn?.addEventListener("click", () => {
    resetGame();
    generateEmails();
});

generateEmails();