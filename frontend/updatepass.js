const form = document.getElementById("form");
const passwd = document.getElementById("passwd");
const confPass = document.getElementById("conf-passwd");
const msg = document.getElementById("msg");
const timer = document.getElementById("timer");

const token = localStorage.getItem("tokenx");
const email = localStorage.getItem("email");

if (!email || !token) {
	passwd.disabled = true;
	confPass.disabled = true;
	localStorage.removeItem("email");
	localStorage.removeItem("tokenx");
	msg.textContent =
		"Time is up or Update window is closed, try again with another otp verification.";
}

let sec = 120;

const interval = setInterval(() => {
	sec--;
	timer.textContent = `Time remaining: ${sec} s`;
}, 1000);

setTimeout(() => {
	localStorage.removeItem("tokenx");
	localStorage.removeItem("email");
	clearInterval(interval);
	window.location.reload();
}, 120000);

form.addEventListener("submit", async (e) => {
	e.preventDefault();

	const newPass = document.getElementById("passwd").value.trim();
	const email = localStorage.getItem("email");
	const token = localStorage.getItem("tokenx");

	if (!email || !token) {
		passwd.disabled = true;
		confPass.disabled = true;
		msg.style.color = "red";
		msg.textContent =
			"Time is up or Update window is closed, try again with another otp verification.";
		return;
	}

	if (!newPass) {
		msg.style.color = "red";
		msg.textContent = "Please Enter password";
		return;
	}

	if (newPass !== confPass.value.trim()) {
		msg.style.color = "red";
		msg.textContent = "Passwords do not match";
		return;
	}

	msg.style.color = "green";
	msg.textContent = "updating...";

	try {
		const res = await fetch("/api/sign/updatepass", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Authorization: `Bearer ${token}`,
			},
			body: JSON.stringify({ newPass }),
		});

		const data = await res.json();

		if (res.ok) {
			msg.style.color = "green";
			msg.textContent = `${data.message}, Redirecting to signin...`;
			localStorage.removeItem("tokenx");
			localStorage.removeItem("email");
			setTimeout(() => {
				window.location.href = "/signin";
			}, 3000);
		} else {
			msg.style.color = "red";
			msg.textContent = data.message;
		}
	} catch (err) {
		console.error("Error", err);
	}
});
