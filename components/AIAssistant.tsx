"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useStore } from "./StoreProvider";
import { money } from "@/lib/utils";
import type { Product } from "@/lib/types";
import { DEFAULT_PRODUCTS } from "@/lib/data";

interface Message {
  id: string;
  role: "user" | "assistant";
  text: string;
  timestamp: Date;
  products?: Product[];
}

export function AIAssistant() {
  const { products, setQuick, setDrawerOpen, showToast } = useStore();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "assistant",
      text: "Hi there! I'm Z-Expert's AI stylist. How can I help you find the perfect outfit today?",
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const quickPrompts = [
    "Show me men's casual outfits",
    "What's good for women under LKR 5,000?",
    "Kids' summer collection",
    "Smart outfits for weddings",
    "Budget-friendly streetwear"
  ];

  const generateResponse = (userText: string): { text: string; products?: Product[] } => {
    const text = userText.toLowerCase();
    
    // Budget detection
    let budget = 0;
    const budgetMatch = text.match(/(\d+(?:,\d+)*)\s*(?:lkr|rs|rupees|bucks)?/);
    if (budgetMatch) {
      budget = parseInt(budgetMatch[1].replace(/,/g, ""));
    }

    // Category detection
    let category: string | null = null;
    if (/women|ladies|lady|dress|blouse|girl|female/.test(text) && !/kid|child|boy|baby/.test(text)) {
      category = "women";
    } else if (/kid|child|children|boy|girl|baby|toddler/.test(text)) {
      category = "kids";
    } else if (/men|man|male|gent/.test(text)) {
      category = "men";
    }

    // Occasion detection
    const isCasual = /casual|everyday|daily|regular/.test(text);
    const isSmart = /smart|formal|wedding|party|event|function/.test(text);
    const isStreetwear = /street|urban|hip/.test(text);

    // Find matching products
    let matchingProducts = products.map(p => {
      let score = 0;
      
      // Category score
      if (category && p.cat === category) score += 3;
      
      // Name matching
      const nameMatch = text.split(/\s+/).filter(w => w.length > 2).filter(w => 
        p.n.toLowerCase().includes(w) || p.d?.toLowerCase().includes(w)
      );
      score += nameMatch.length * 2;
      
      // Stock status
      if (p.st === 0) score -= 5;
      
      return { product: p, score };
    })
    .filter((item): item is { product: Product; score: number } => item.score > -10)
    .sort((a, b) => b.score - a.score)
    .map(item => item.product);

    // Apply budget filter if specified
    if (budget > 0) {
      matchingProducts = matchingProducts.filter(p => p.p <= budget);
    }

    // Fallback to popular products
    if (matchingProducts.length === 0) {
      matchingProducts = [...products]
        .filter(p => p.st !== 0)
        .sort((a, b) => (b.r || 0) - (a.r || 0))
        .slice(0, 3);
    }

    const picks = matchingProducts.slice(0, 4);
    const total = picks.reduce((sum, p) => sum + p.p, 0);

    // Generate response
    let responseText = "";
    let calculatedTotal = total;

    if (picks.length === 0) {
      picks.push(...products.sort((a, b) => (b.r || 0) - (a.r || 0)).slice(0, 3));
      calculatedTotal = picks.reduce((sum, p) => sum + p.p, 0);
      responseText = "I couldn't find products matching your request. Let me suggest some popular items based on your category preference.\n";
    } else {
      const categoryText = category ? ` for ${category === "women" ? "women" : category === "men" ? "men" : "kids"}` : "";
      const budgetText = budget ? ` within your ${money(budget)} budget` : "";
      const occasionText = isSmart ? " smart outfit" : isCasual ? " casual outfit" : isStreetwear ? " streetwear look" : "";
      
      responseText = `Here are my picks${occasionText}${categoryText}${budgetText}:\n\n`;
    }

    picks.forEach((p, i) => {
      responseText += `${i + 1}. ${p.n} — ${money(p.p)}${p.d ? `\n   ${p.d}` : ""}\n`;
    });

    responseText += `\n\nTotal: ${money(calculatedTotal)}`;

    if (budget > 0 && calculatedTotal > budget) {
      responseText += `\n⚠️ Total is ${money(calculatedTotal - budget)} over your budget. Try adjusting your budget or selecting individual items.`;
    } else if (budget > 0 && calculatedTotal <= budget) {
      responseText += `\n✓ Great! Total is within your budget.`;
    }

    return {
      text: responseText,
      products: picks
    };
  };

  const handleSendMessage = async () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      text: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setIsTyping(true);

    // Simulate AI thinking time
    await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 1000));

    const response = generateResponse(userMessage.text);

    const assistantMessage: Message = {
      id: (Date.now() + 1).toString(),
      role: "assistant",
      text: response.text,
      timestamp: new Date(),
      products: response.products
    };

    setMessages(prev => [...prev, assistantMessage]);
    setIsTyping(false);
  };

  const handleQuickPrompt = (prompt: string) => {
    setInput(prompt);
    setTimeout(handleSendMessage, 100);
  };

  const handleProductClick = (product: Product) => {
    setQuick(product);
  };

  const handleAddAllToCart = (products: Product[]) => {
    products.forEach(p => {
      showToast(`${p.n} added to cart`);
    });
    setDrawerOpen(true);
  };

  return (
    <Card className="ai-assistant" style={{
      width: "100%",
      maxWidth: "500px",
      height: "600px",
      display: "flex",
      flexDirection: "column",
      borderRadius: "16px",
      overflow: "hidden",
      boxShadow: "0 12px 48px rgba(0,0,0,0.2)"
    }}>
      {/* Header */}
      <div style={{
        padding: "16px 20px",
        background: "var(--navy)",
        color: "#fff",
        display: "flex",
        alignItems: "center",
        gap: "12px"
      }}>
        <div style={{
          width: "36px",
          height: "36px",
          borderRadius: "50%",
          background: "var(--accent)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center"
        }}>
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 18a8 8 0 1 1 8-8 8 8 0 0 1-8 8z"></path>
            <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path>
            <line x1="12" y1="17" x2="12.01" y2="17"></line>
          </svg>
        </div>
        <div>
          <strong style={{ display: "block", fontSize: "15px" }}>Z-Expert AI Stylist</strong>
          <div style={{ fontSize: "12px", display: "flex", alignItems: "center", gap: "6px" }}>
            <div style={{ width: "8px", height: "8px", background: "#20c96b", borderRadius: "50%" }}></div>
            Online
          </div>
        </div>
        <Button 
          variant="ghost" 
          size="icon" 
          style={{ marginLeft: "auto", color: "#fff", padding: "6px", width: "32px", height: "32px" }}
          onClick={() => setMessages([{ id: "reset", role: "assistant", text: "Hi there! I'm Z-Expert's AI stylist. How can I help you find the perfect outfit today?", timestamp: new Date() }])}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path>
            <path d="M3 3v5h5"></path>
          </svg>
        </Button>
      </div>

      {/* Messages */}
      <div style={{
        flex: 1,
        overflowY: "auto",
        padding: "20px",
        display: "flex",
        flexDirection: "column",
        gap: "16px",
        background: "var(--bg)"
      }}>
        {messages.map((msg) => (
          <div
            key={msg.id}
            style={{
              display: "flex",
              flexDirection: msg.role === "user" ? "row-reverse" : "row",
              alignItems: "flex-start",
              gap: "12px"
            }}
          >
            <div style={{
              width: "36px",
              height: "36px",
              borderRadius: "50%",
              background: msg.role === "user" ? "var(--accent)" : "var(--navy)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0
            }}>
              {msg.role === "user" ? (
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                  <circle cx="12" cy="7" r="4"></circle>
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 18a8 8 0 1 1 8-8 8 8 0 0 1-8 8z"></path>
                  <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path>
                  <line x1="12" y1="17" x2="12.01" y2="17"></line>
                </svg>
              )}
            </div>

            <div style={{
              maxWidth: "80%",
              background: msg.role === "user" ? "var(--accent)" : "var(--card)",
              color: msg.role === "user" ? "#fff" : "var(--text)",
              padding: "12px 16px",
              borderRadius: "18px",
              fontSize: "14px",
              lineHeight: "1.6",
              whiteSpace: "pre-wrap"
            }}>
              {msg.text.split("\n").map((line, i) => (
                <div key={i} style={{ marginBottom: line.trim() === "" ? "0" : "8px" }}>
                  {line.trim() !== "" && line}
                </div>
              ))}
              
              {msg.products && msg.products.length > 0 && (
                <div style={{
                  marginTop: "12px",
                  padding: "12px",
                  background: msg.role === "user" ? "rgba(255,255,255,0.1)" : "var(--bg)",
                  borderRadius: "12px"
                }}>
                  <div style={{ fontWeight: "600", marginBottom: "8px", fontSize: "13px" }}>
                    Recommended Products ({msg.products.length})
                  </div>
                  <div style={{ display: "flex", gap: "8px", overflowX: "auto", paddingBottom: "4px" }}>
                    {msg.products.map((product) => (
                      <div
                        key={product.n}
                        style={{
                          minWidth: "140px",
                          padding: "8px",
                          background: "var(--card)",
                          borderRadius: "10px",
                          border: "1px solid var(--line)",
                          cursor: "pointer",
                          transition: "transform 0.2s"
                        }}
                        onClick={() => handleProductClick(product)}
                        onMouseEnter={(e) => e.currentTarget.style.transform = "translateY(-2px)"}
                        onMouseLeave={(e) => e.currentTarget.style.transform = "translateY(0)"}
                      >
                        <div style={{
                          width: "100%",
                          aspectRatio: "1",
                          borderRadius: "8px",
                          background: "var(--accent)",
                          marginBottom: "8px",
                          overflow: "hidden",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center"
                        }}>
                          {product.img ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={product.img} alt={product.n} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                          ) : (
                            <span style={{ fontSize: "24px" }}>🛍️</span>
                          )}
                        </div>
                        <div style={{ fontWeight: "600", fontSize: "13px", marginBottom: "4px" }}>{product.n}</div>
                        <div style={{ fontSize: "14px", fontWeight: "700", color: "var(--navy)" }}>
                          {money(product.p)}
                        </div>
                      </div>
                    ))}
                  </div>
                  <Button
                    variant="default"
                    size="sm"
                    style={{
                      marginTop: "8px",
                      width: "100%",
                      padding: "8px",
                      fontSize: "13px"
                    }}
                    onClick={() => handleAddAllToCart(msg.products!)}
                  >
                    Add All to Cart
                  </Button>
                </div>
              )}
            </div>
          </div>
        ))}

        {isTyping && (
          <div style={{
            display: "flex",
            alignItems: "flex-start",
            gap: "12px"
          }}>
            <div style={{
              width: "36px",
              height: "36px",
              borderRadius: "50%",
              background: "var(--navy)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }}>
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 18a8 8 0 1 1 8-8 8 8 0 0 1-8 8z"></path>
                <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path>
                <line x1="12" y1="17" x2="12.01" y2="17"></line>
              </svg>
            </div>
            <div style={{
              padding: "12px 16px",
              background: "var(--card)",
              borderRadius: "18px",
              display: "flex",
              gap: "4px"
            }}>
              <div style={{
                width: "8px",
                height: "8px",
                background: "var(--mute)",
                borderRadius: "50%",
                animation: "typing 0.6s infinite"
              }}></div>
              <div style={{
                width: "8px",
                height: "8px",
                background: "var(--mute)",
                borderRadius: "50%",
                animation: "typing 0.6s infinite 0.2s"
              }}></div>
              <div style={{
                width: "8px",
                height: "8px",
                background: "var(--mute)",
                borderRadius: "50%",
                animation: "typing 0.6s infinite 0.4s"
              }}></div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompts */}
      {messages.length <= 2 && (
        <div style={{
          padding: "12px 20px",
          display: "flex",
          gap: "8px",
          flexWrap: "wrap",
          overflowX: "auto",
          background: "var(--bg)",
          borderBottom: "1px solid var(--line)"
        }}>
          {quickPrompts.map((prompt, idx) => (
            <Button
              key={idx}
              variant="outline"
              size="sm"
              style={{
                fontSize: "12px",
                padding: "6px 12px",
                whiteSpace: "nowrap"
              }}
              onClick={() => handleQuickPrompt(prompt)}
            >
              {prompt}
            </Button>
          ))}
        </div>
      )}

      {/* Input */}
      <div style={{
        padding: "16px",
        background: "var(--bg)",
        borderTop: "1px solid var(--line)"
      }}>
        <div style={{
          display: "flex",
          gap: "12px"
        }}>
          <Input
            placeholder="Ask for outfit suggestions..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
            style={{
              flex: 1,
              height: "44px",
              border: "1.5px solid var(--line)",
              borderRadius: "999px"
            }}
          />
          <Button
            variant="default"
            size="icon"
            style={{
              width: "44px",
              height: "44px",
              borderRadius: "50%"
            }}
            onClick={handleSendMessage}
            disabled={!input.trim() || isTyping}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="22" y1="2" x2="11" y2="13"></line>
              <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
            </svg>
          </Button>
        </div>
      </div>
    </Card>
  );
}
