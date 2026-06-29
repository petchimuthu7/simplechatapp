"use client"; // important: SignalR runs on client side

import { useEffect, useState } from "react";
import * as signalR from "@microsoft/signalr";

interface Message {
    user: string;
    message: string;
}

export default function Chat() {
    const [connection, setConnection] = useState<signalR.HubConnection | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [user, setUser] = useState<string>("");
    const [message, setMessage] = useState<string>("");

    useEffect(() => {
        const connect = async () => {
            const newConnection = new signalR.HubConnectionBuilder()
                .withUrl("https://localhost:7079/chatHub") // ✅ backend SignalR Hub
                .withAutomaticReconnect()
                .build();

            try {
                await newConnection.start();
                console.log("✅ Connected to SignalR");
                setConnection(newConnection);

                newConnection.on("ReceiveMessage", (user: string, message: string) => {
                    setMessages((prev) => [...prev, { user, message }]);
                });
            } catch (err) {
                console.error("❌ Connection failed: ", err);
            }
        };

        connect();
    }, []);

    const sendMessage = async () => {
        if (connection) {
            try {
                await connection.invoke("SendMessage", user, message);
                setMessage("");
            } catch (err) {
                console.error(err);
            }
        } else {
            alert("No SignalR connection yet.");
        }
    };

    return (
        <div className="p-6 max-w-lg mx-auto">
            <h2 className="text-2xl font-bold mb-4">💬 SignalR Chat (Next.js + TS)</h2>

            <input
                className="border p-2 w-full mb-2 rounded"
                type="text"
                placeholder="Your name"
                value={user}
                onChange={(e) => setUser(e.target.value)}
            />

            <div className="flex gap-2 mb-4">
                <input
                    className="border p-2 flex-1 rounded"
                    type="text"
                    placeholder="Type a message..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                />
                <button
                    className="bg-blue-600 text-white px-4 rounded"
                    onClick={sendMessage}
                >
                    Send
                </button>
            </div>

            <ul className="space-y-2">
                {messages.map((msg, i) => (
                    <li key={i} className="border p-2 rounded">
                        <b>{msg.user}</b>: {msg.message}
                    </li>
                ))}
            </ul>
        </div>
    );
}