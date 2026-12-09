
export async function apiRequest(url, options = {}) {
    const token = localStorage.getItem("token");

    const headers = {
        "Accept": "application/json",
        ...options.headers
    };

    let body = options.body;

    if (body !== undefined && typeof body !== "string") {
        body = JSON.stringify(body);
    }

    if (body !== undefined) {
        headers["Content-Type"] = "application/json";
    }

    if (token) {
        headers["Authentication-Token"] = token;
    }

    const response = await fetch(url, {
        ...options,
        headers,
        body
    });

    let data;

    try {
        data = await response.json();
    } catch {
        data = {};
    }

    if (!response.ok) {
        const message =
            data.message ||
            data.response?.errors?.[0] ||
            "Something went wrong. Please try again.";

        throw new Error(message);
    }

    return data;
}
