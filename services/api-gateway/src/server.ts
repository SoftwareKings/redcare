import express from "express";
import cors from "cors";
import axios from "axios";


const PORT = Number(process.env.PORT || 4000);
const SEARCH_URL = process.env.SEARCH_URL || "http://localhost:4001/search";
const CORS_ORIGIN = process.env.CORS_ORIGIN || "*";


const app = express();
app.use(cors({ origin: CORS_ORIGIN }));
app.use(express.json());


app.get("/health", (_req, res) => res.json({ ok: true }));


app.get("/api/search", async (req, res) => {
    try {
        const { language, createdAfter, keywords, page, per_page } = req.query as Record<string, string>;
        const response = await axios.get(SEARCH_URL, { 
            params: { language, createdAfter, keywords, page, per_page }, 
            timeout: 20000 
        });
        const data = response.data;
        res.json(data);
    } catch (e: any) {
        console.log("error", e);
        res.status(500).json({ error: e.message || "gateway error" });
    }
});


app.listen(PORT, () => console.log(`api-gateway listening on ${PORT}`));