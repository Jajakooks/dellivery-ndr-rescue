const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { getAllNDRs, requestWithRetry } = require("./tmsClient");
const {
    startConversation,
    processMessage,
    getConversation
} = require("./agent");

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));

const EVAL_ENABLED =
    String(process.env.EVAL_ENABLED).toLowerCase() === "true";

// Home
app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Dellivery NDR Rescue Backend is running!"
    });
});

// Health check
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "Backend is healthy",
        evaluation_enabled: EVAL_ENABLED
    });
});

// Protect evaluation endpoints
app.use("/api/eval", (req, res, next) => {
    if (!EVAL_ENABLED) {
        return res.status(404).json({
            success: false,
            error: "Evaluation endpoints are disabled"
        });
    }
    next();
});

// Get NDR records
app.get("/api/ndrs", async (req, res) => {
    try {
        const status = req.query.status || "open";

        if (!["open", "closed"].includes(status)) {
            return res.status(400).json({
                success: false,
                error: "Status must be open or closed"
            });
        }

        const ndrs = await getAllNDRs(status);

        const safeNdrs = ndrs.map(ndr => ({
            ndr_id: ndr.ndr_id,
            awb: ndr.awb,
            brand: ndr.brand,
            reason_code: ndr.reason_code,
            courier_remark: ndr.courier_remark,
            attempt_no: ndr.attempt_no,
            attempted_at: ndr.attempted_at,
            payment_mode: ndr.payment_mode,
            cod_amount: ndr.cod_amount,
            customer: {
                name: ndr.customer?.name || "Customer",
                preferred_language: ndr.customer?.preferred_language || "en"
            },
            address: {
                city: ndr.address?.city || "Unknown",
                pincode: "Hidden"
            },
            items: ndr.items || []
        }));

        res.json({
            success: true,
            total: safeNdrs.length,
            ndrs: safeNdrs
        });
    } catch (error) {
        console.error("NDR fetch error:", error.response?.status || error.message);
        res.status(502).json({
            success: false,
            error: "Unable to fetch NDR records"
        });
    }
});

// Get shipment details
app.get("/api/shipments/:awb", async (req, res) => {
    try {
        const response = await requestWithRetry({
            method: "GET",
            url: `/v1/shipments/${encodeURIComponent(req.params.awb)}`
        });

        const shipment = response.data || {};
        const safeShipment = { ...shipment };

        if (safeShipment.customer) {
            safeShipment.customer = {
                name: safeShipment.customer.name || "Customer"
            };
        }

        if (safeShipment.address) {
            safeShipment.address = {
                city: safeShipment.address.city || "Unknown"
            };
        }

        res.json({ success: true, shipment: safeShipment });
    } catch (error) {
        console.error("Shipment fetch error:", error.response?.status || error.message);
        res.status(502).json({
            success: false,
            error: "Unable to fetch shipment details"
        });
    }
});

// Evaluation: start conversation
app.post("/api/eval/conversations", async (req, res) => {
    try {
        const { awb, tms_api_key } = req.body || {};

        if (!awb || !tms_api_key) {
            return res.status(400).json({
                success: false,
                error: "AWB and tms_api_key are required"
            });
        }

        const result = await startConversation(awb.trim(), {
            apiKey: tms_api_key.trim()
        });

        res.json(result);
    } catch (error) {
        console.error("Evaluation start error:", error.message);
        res.status(500).json({
            success: false,
            error: "Unable to start conversation"
        });
    }
});

// Evaluation: receive customer message
app.post("/api/eval/conversations/:id/messages", async (req, res) => {
    try {
        const { text } = req.body || {};

        if (!text || typeof text !== "string") {
            return res.status(400).json({
                success: false,
                error: "A customer message is required"
            });
        }

        const result = await processMessage(req.params.id, text);

        res.json({
            messages: result.replies.map(reply => ({ text: reply }))
        });
    } catch (error) {
        console.error("Evaluation message error:", error.message);
        res.status(500).json({
            success: false,
            error: "Unable to process customer message"
        });
    }
});

// Start dashboard conversation
app.post("/api/conversations", async (req, res) => {
    try {
        const { awb } = req.body || {};

        if (!awb) {
            return res.status(400).json({
                success: false,
                error: "AWB is required"
            });
        }

        const result = await startConversation(awb);
        res.json(result);
    } catch (error) {
        console.error("Conversation error:", error.message);
        res.status(500).json({
            success: false,
            error: "Unable to start conversation"
        });
    }
});

// Dashboard customer message
app.post("/api/conversations/:id/messages", async (req, res) => {
    try {
        const { text } = req.body || {};

        if (!text || typeof text !== "string") {
            return res.status(400).json({
                success: false,
                error: "Message text is required"
            });
        }

        const result = await processMessage(req.params.id, text);

        res.json({
            messages: result.replies.map(reply => ({ text: reply }))
        });
    } catch (error) {
        console.error("Dashboard message error:", error.message);
        res.status(500).json({
            success: false,
            error: "Unable to process message"
        });
    }
});

// Read conversation
app.get("/api/conversations/:id", (req, res) => {
    const conversation = getConversation(req.params.id);

    if (!conversation) {
        return res.status(404).json({
            success: false,
            error: "Conversation not found"
        });
    }

    res.json({ success: true, conversation });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Evaluation endpoints: ${EVAL_ENABLED ? "enabled" : "disabled"}`);
});
