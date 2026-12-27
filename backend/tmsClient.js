const axios = require("axios");

const tms = axios.create({
    baseURL: process.env.TMS_BASE_URL,
    timeout: 15000,
    headers: {
        Authorization: `Bearer ${process.env.TMS_API_KEY}`,
        "Content-Type": "application/json"
    }
});

async function requestWithRetry(config, retries = 3) {
    for (let attempt = 0; attempt <= retries; attempt++) {
        try {
            return await tms.request(config);
        } catch (error) {
            const status = error.response?.status;

            if (attempt === retries ||
                (status && status < 500 && status !== 429)) {
                throw error;
            }

            const retryAfter = Number(error.response?.headers?.["retry-after"]);
            const delay = status === 429 && retryAfter
                ? retryAfter * 1000
                : 1000 * Math.pow(2, attempt);

            await new Promise(resolve => setTimeout(resolve, delay));
        }
    }
}

async function getAllNDRs(status = "open") {
    let page = 1;
    let allNDRs = [];

    while (page !== null) {
        const response = await requestWithRetry({
            method: "GET",
            url: "/v1/ndr",
            params: { status, page, per_page: 50 }
        });

        const data = response.data;
        const records = Array.isArray(data)
            ? data
            : data.ndrs || data.data || data.events || [];

        allNDRs = allNDRs.concat(records);
        page = Array.isArray(data) ? null : data.next_page ?? null;
    }

    return allNDRs;
}

module.exports = { requestWithRetry, getAllNDRs };
