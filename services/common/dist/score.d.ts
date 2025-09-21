import { Repo } from "./types";
/**
 * Improved popularity scoring algorithm that provides better score distribution
 *
 * Scoring factors:
 * 1. Base score: stars + (forks * 2) - forks are weighted less than stars
 * 2. Recency bonus: up to 20% bonus for recent updates (decays over 365 days)
 * 3. Logarithmic scaling: prevents saturation and provides better differentiation
 * 4. Normalization: ensures scores are distributed across 0-100 range
 */
export declare function computePopularity(r: Repo): number;
