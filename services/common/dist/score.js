"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.computePopularity = computePopularity;
const dayjs_1 = __importDefault(require("dayjs"));
/**
 * Improved popularity scoring algorithm that provides better score distribution
 *
 * Scoring factors:
 * 1. Base score: stars + (forks * 2) - forks are weighted less than stars
 * 2. Recency bonus: up to 20% bonus for recent updates (decays over 365 days)
 * 3. Logarithmic scaling: prevents saturation and provides better differentiation
 * 4. Normalization: ensures scores are distributed across 0-100 range
 */
function computePopularity(r) {
    const stars = r.stargazers_count || 0;
    const forks = r.forks_count || 0;
    // Base score: stars are more valuable than forks
    const baseScore = stars + (forks * 2);
    // Recency factor: decays over 365 days, max 20% bonus
    const daysSinceUpdate = Math.max(0, (0, dayjs_1.default)().diff((0, dayjs_1.default)(r.updated_at), "day"));
    const recencyFactor = 1 + Math.max(0, (365 - daysSinceUpdate) / 365) * 0.2; // 1.0 to 1.2
    // Apply recency bonus
    const adjustedScore = baseScore * recencyFactor;
    // Use logarithmic scaling for better distribution
    // This creates a more gradual curve that differentiates better
    let popularityScore;
    if (adjustedScore === 0) {
        popularityScore = 0;
    }
    else if (adjustedScore < 100) {
        // Linear scaling for very small repos (0-100 base score)
        popularityScore = Math.round(adjustedScore * 0.1); // 0-10 points
    }
    else if (adjustedScore < 1000) {
        // Logarithmic scaling for small repos (100-1000 base score)
        popularityScore = Math.round(10 + Math.log10(adjustedScore / 100) * 20); // 10-30 points
    }
    else if (adjustedScore < 10000) {
        // Logarithmic scaling for medium repos (1000-10000 base score)
        popularityScore = Math.round(30 + Math.log10(adjustedScore / 1000) * 25); // 30-55 points
    }
    else if (adjustedScore < 100000) {
        // Logarithmic scaling for popular repos (10000-100000 base score)
        popularityScore = Math.round(55 + Math.log10(adjustedScore / 10000) * 30); // 55-85 points
    }
    else {
        // Logarithmic scaling for very popular repos (100000+ base score)
        popularityScore = Math.round(85 + Math.log10(adjustedScore / 100000) * 15); // 85-100 points
    }
    // Ensure score is within bounds
    return Math.max(0, Math.min(100, popularityScore));
}
