import React, { useState, useRef, useEffect } from "react";
import { createRoot } from "react-dom/client";
import "./customer.css";

const const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

function CustomerChat() {
    const [awb, setAwb] = useState("");
    const [conversationId, setConversationId] = useState("");
    const [messages, setMessages] = useState([]);
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const [started, setStarted] = useState(false);
    const [error, setError] = useState("");
    const bottomRef = useRef(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    async function startChat(e) {
        e.preventDefault();
        if (!awb.trim()) return;

        setLoading(true);
        setError("");

        try {
            const response = await fetch(`${API}/api/conversations`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ awb: awb.trim() })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Unable to find your shipment.");
            }

            setConversationId(data.conversation_id);
            setMessages(data.messages.map(item => ({
                sender: "agent",
                text: item.text
            })));
            setStarted(true);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    async function sendMessage(e) {
        e.preventDefault();
        if (!message.trim() || loading) return;

        const text = message.trim();

        setMessages(prev => [...prev, {
            sender: "customer",
            text
        }]);

        setMessage("");
        setLoading(true);
        setError("");

        try {
            const response = await fetch(
                `${API}/api/conversations/${conversationId}/messages`,
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ text })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Message could not be sent.");
            }

            setMessages(prev => [
                ...prev,
                ...data.messages.map(item => ({
                    sender: "agent",
                    text: item.text
                }))
            ]);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="chat-page">
            <header className="chat-header">
                <div className="brand">
                    <div className="brand-icon">D</div>
                    <div>
                        <h2>Dellivery</h2>
                        <span>Smart delivery assistance</span>
                    </div>
                </div>
                <div className="secure-label">● Secure support</div>
            </header>

            <main className="chat-main">
                {!started ? (
                    <section className="welcome-card">
                        <div className="welcome-icon">📦</div>
                        <p className="eyebrow">DELIVERY RECOVERY ASSISTANT</p>
                        <h1>Let's get your<br />delivery back on track.</h1>
                        <p className="welcome-description">
                            Having trouble receiving your order? Our smart
                            assistant can help arrange another delivery,
                            update your address, or assist with payment options.
                        </p>

                        <form onSubmit={startChat} className="awb-form">
                            <label htmlFor="awb">Enter your shipment AWB</label>
                            <input
                                id="awb"
                                value={awb}
                                onChange={e => setAwb(e.target.value)}
                                placeholder="e.g. DLVB5EF100000"
                                required
                            />
                            <button disabled={loading}>
                                {loading ? "Connecting..." : "Start conversation →"}
                            </button>
                        </form>

                        {error && <p className="error-message">{error}</p>}

                        <div className="benefits">
                            <span>✓ Quick assistance</span>
                            <span>✓ Delivery rescheduling</span>
                            <span>✓ Address support</span>
                        </div>
                    </section>
                ) : (
                    <section className="conversation-card">
                        <div className="conversation-top">
                            <div>
                                <p className="eyebrow">CUSTOMER SUPPORT</p>
                                <h1>Delivery assistant</h1>
                                <span>Shipment: {awb}</span>
                            </div>
                            <div className="online-status">
                                <span></span> Online
                            </div>
                        </div>

                        <div className="chat-messages">
                            <div className="date-divider">YOUR CONVERSATION</div>

                            {messages.map((item, index) => (
                                <div
                                    key={index}
                                    className={`message-row ${item.sender}`}
                                >
                                    {item.sender === "agent" && (
                                        <div className="agent-avatar">D</div>
                                    )}
                                    <div className="message-bubble">
                                        {item.text}
                                    </div>
                                </div>
                            ))}

                            {loading && (
                                <div className="typing">
                                    Dellivery assistant is typing...
                                </div>
                            )}
                            <div ref={bottomRef}></div>
                        </div>

                        {error && <p className="error-message chat-error">{error}</p>}

                        <form className="message-form" onSubmit={sendMessage}>
                            <input
                                value={message}
                                onChange={e => setMessage(e.target.value)}
                                placeholder="Type your message..."
                                disabled={loading}
                            />
                            <button disabled={loading || !message.trim()}>
                                Send ↑
                            </button>
                        </form>
                        <p className="chat-note">
                            Please do not share passwords, card details, or OTPs.
                        </p>
                    </section>
                )}
            </main>

            <footer className="chat-footer">
                Dellivery NDR Rescue · Smarter delivery recovery
            </footer>
        </div>
    );
}

createRoot(document.getElementById("root")).render(<CustomerChat />);
