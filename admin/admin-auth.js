window.adminFetch = (url, options = {}) => {
	const token = localStorage.getItem("adminToken");
	if (!token) throw new Error("Admin session expired. Please sign in again.");

	const headers = new Headers(options.headers || {});
	headers.set("Authorization", `Bearer ${token}`);

	return fetch(url, { ...options, headers });
};
