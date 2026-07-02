const form = document.getElementById("rego-form");

form.addEventListener("submit", async function(event) {
    event.preventDefault();

    const firstName = document.getElementById("firstName").value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const confirm_password = document.getElementById("confirm_password").value;
    const errorMessage = document.getElementById("error-message");

    // email validation
    const validDomains = ["@gmail.com", "@hotmail.com", "@yahoo.com"];
    const isValidEmail = validDomains.some(domain => email.endsWith(domain));

    if (!isValidEmail) {
        errorMessage.textContent = "Use Gmail, Hotmail, or Yahoo only.";
        return;
    }

    const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d).{8,67}$/;

    if (!passwordRegex.test(password)) {
    errorMessage.textContent = "Password must be minimum 8 characters and include at least 1 letter and 1 number.";
    return;
}

    if (password !== confirm_password) {
        errorMessage.textContent = "Passwords do not match";
        return;
    }

    errorMessage.textContent = "";

    try {
        const response = await fetch("http://localhost:3000/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                first_name: firstName,
                email,
                password
            })
        });

        const data = await response.json();

        if (response.ok) {
            alert("Account created!");
            window.location.href = "login.html";
        } else {
            errorMessage.textContent = data.error || data.message;
        }

    } catch (err) {
        console.error(err);
        errorMessage.textContent = "Something went wrong, try again";
    }
});