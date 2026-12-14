"use client";

import { useState } from "react";
import { AIAssistant } from "./AIAssistant";
import { Button } from "@/components/ui/button";

export function FloatingAI() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button
        variant="default"
        className="floating-ai"
        style={{
          position: "fixed",
          bottom: "18px",
          right: "18px",
          width: "56px",
          height: "56px",
          borderRadius: "50%",
          boxShadow: "0 8px 24px rgba(7, 20, 63, 0.3)",
          zIndex: 999,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 0
        }}
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Open AI Assistant"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 18a8 8 0 1 1 8-8 8 8 0 0 1-8 8z"></path>
          <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path>
          <line x1="12" y1="17" x2="12.01" y2="17"></line>
        </svg>
      </Button>

      {isOpen && (
        <div style={{
          position: "fixed",
          bottom: "84px",
          right: "18px",
          zIndex: 998,
          width: "100%",
          maxWidth: "500px",
          height: "600px",
          maxHeight: "calc(100vh - 96px)"
        }}>
          <AIAssistant />
          <Button
            variant="outline"
            style={{
              position: "absolute",
              top: "-44px",
              right: "0",
              width: "44px",
              height: "44px",
              borderRadius: "50%",
              padding: 0
            }}
            onClick={() => setIsOpen(false)}
            aria-label="Close AI Assistant"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </Button>
        </div>
      )}
    </>
  );
}
