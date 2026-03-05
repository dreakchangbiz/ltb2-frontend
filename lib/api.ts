import { InputPayload, CalculationResult } from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export async function calculateLTB(payload: InputPayload): Promise<CalculationResult> {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), 60000); // 60s timeout

    try {
        const response = await fetch(`${API_URL}/calculate`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
            signal: controller.signal
        });

        clearTimeout(id);

        if (!response.ok) {
            let errDetail = await response.text();
            try {
                const json = JSON.parse(errDetail);
                errDetail = json.detail || errDetail;
            } catch (e) {
                // Not a JSON error
            }
            throw new Error(`API Error (${response.status}): ${errDetail}`);
        }

        return await response.json();
    } catch (error: any) {
        if (error.name === 'AbortError') {
            throw new Error('Calculation API timed out after 60 seconds.');
        }
        throw error;
    }
}
