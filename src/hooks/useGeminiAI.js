import { useState } from "react";

const MODEL = "gemini-flash-latest";

/**
 * Thin wrapper around the Gemini API.
 * Reads VITE_GEMINI_API_KEY from env.
 * Returns { ask, loading, error }.
 */
export const useGeminiAI = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const ask = async (prompt) => {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (!apiKey) {
      const msg = "VITE_GEMINI_API_KEY is not set. Add it to your .env file.";
      setError(msg);
      return null;
    }

    setLoading(true);
    setError(null);

    const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${apiKey}`;

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: prompt }]
            }
          ]
        })
      });

      if (!response.ok) {
        const body = await response.text();
        throw new Error(`Gemini API error ${response.status}: ${body}`);
      }

      const data = await response.json();
      return data.candidates?.[0]?.content?.parts?.[0]?.text ?? null;
    } catch (requestError) {
      setError(requestError.message);
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { ask, loading, error };
};
