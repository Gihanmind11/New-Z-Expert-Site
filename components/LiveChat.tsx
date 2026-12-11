"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useStore } from "./StoreProvider";

interface Message {
  id: string;
  text: string;
  sender: "user" | "bot";
  time: Date;
}

const QUICK_REPLIES = [
  "What's my order status?",
  "Do you have this in stock?",
  "What's the return policy?",
  "Size recommendation",
];

const BOT_RESPONSES: Record<string, string> = {
  order: "To check your order status, please provide your order ID (e.g., ZX-2026) and I'll look it up for you. You can also track it in the Track section.",
  stock: "Most items show current stock on the product card. If you need a specific size/color combination, let me know the product name and I'll check availability.",
  return: "We offer 7-day easy size exchanges! Just message us within 7 days of delivery and we'll arrange a swap. Items must be unworn and unwashed.",
  size: "I can help with sizing! Please tell me: 1) Your height and weight, 2) Whether you prefer loose or fitted, 3) The product you're interested in.",
  default: "Thanks for your message! Our team typically responds within 5 minutes during business hours (Mon-Sat, 9AM-7PM). For immediate assistance, you can also reach us on WhatsApp: +94 77 561 8752",
};

export default function LiveChat() {
  const { cfg, waLink } = useStore();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      text: "Hi! 👋 I'm the Z-Expert assistant. How can I help you today?",
      sender: "bot",
      time: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = (text: string) => {
    if (!text.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: text.trim(),
      sender: "user",
      time: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setTyping(true);

    // Simulate bot response
    setTimeout(() => {
      const lowerText = text.toLowerCase();
      let response = BOT_RESPONSES.default;

      if (lowerText.includes("order") || lowerText.includes("track") || lowerText.includes("status")) {
        response = BOT_RESPONSES.order;
      } else if (lowerText.includes("stock") || lowerText.includes("available")) {
        response = BOT_RESPONSES.stock;
      } else if (lowerText.includes("return") || lowerText.includes("exchange") || lowerText.includes("refund")) {
        response = BOT_RESPONSES.return;
      } else if (lowerText.includes("size") || lowerText.includes("fit")) {
        response = BOT_RESPONSES.size;
      }

      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: response,
        sender: "bot",
        time: new Date(),
      };

      setTyping(false);
      setMessages((prev) => [...prev, botMessage]);
    }, 1000 + Math.random() * 1000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const openWhatsApp = () => {
    window.open(waLink("Hi! I have a question about..."), "_blank");
  };

  return (
    <>
      {/* Chat Toggle Button */}
      <button
        type="button"
        className={`chat-toggle ${open ? "open" : ""}`}
        onClick={() => setOpen(!open)}
        aria-label="Open chat"
      >
        {open ? (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6L6 18M6 6l12 12"/>
          </svg>
        ) : (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
          </svg>
        )}
        {!open && <span className="chat-badge" />}
      </button>

      {/* Chat Window */}
      {open && (
        <div className="chat-window">
          <div className="chat-header">
            <div className="chat-avatar">
              <span>Z</span>
            </div>
            <div className="chat-title">
              <strong>Z-Expert Support</strong>
              <span className="chat-status">
                <span className="status-dot" />
                Online
              </span>
            </div>
            <button
              type="button"
              className="chat-minimize"
              onClick={() => setOpen(false)}
              aria-label="Minimize chat"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12h14"/>
              </svg>
            </button>
          </div>

          <div className="chat-messages">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`chat-message ${msg.sender}`}
              >
                <div className="message-bubble">{msg.text}</div>
                <span className="message-time">
                  {msg.time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </span>
              </div>
            ))}
            {typing && (
              <div className="chat-message bot">
                <div className="message-bubble typing">
                  <span className="typing-dot" />
                  <span className="typing-dot" />
                  <span className="typing-dot" />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Replies */}
          {messages.length <= 2 && (
            <div className="quick-replies">
              {QUICK_REPLIES.map((reply) => (
                <button
                  key={reply}
                  type="button"
                  className="quick-reply"
                  onClick={() => sendMessage(reply)}
                >
                  {reply}
                </button>
              ))}
            </div>
          )}

          <form className="chat-input-form" onSubmit={handleSubmit}>
            <Input
              type="text"
              placeholder="Type a message..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="chat-input"
            />
            <Button
              type="submit"
              size="sm"
              className="chat-send"
              disabled={!input.trim()}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/>
              </svg>
            </Button>
          </form>

          <div className="chat-footer">
            <button type="button" className="whatsapp-link" onClick={openWhatsApp}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
              Continue on WhatsApp
            </button>
          </div>
        </div>
      )}
    </>
  );
}
