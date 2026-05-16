/**
 * Self-Evolution Manager
 *
 * Manages the agent's ability to learn and improve itself:
 * - Pattern learning from user interactions
 * - Tool optimization
 * - Skill generation
 * - Performance monitoring
 */
import { EvolutionPlan, SelfEvolution } from '../types.js';
interface EvolutionMetrics {
    totalInteractions: number;
    successfulInteractions: number;
    failedInteractions: number;
    averageResponseTime: number;
    userSatisfaction: number;
}
export declare class EvolutionManager {
    private plans;
    private learnedPatterns;
    private metrics;
    private lastEvolutionTime;
    private evolutionCount;
    private dataDir;
    constructor(dataDir?: string);
    /**
     * Learn from an interaction
     */
    learnFromInteraction(input: string, output: string, success: boolean, duration: number): Promise<void>;
    /**
     * Create an evolution plan
     */
    createPlan(description: string, priority?: 'high' | 'medium' | 'low'): EvolutionPlan;
    /**
     * Execute an evolution plan
     */
    executePlan(planId: string): Promise<boolean>;
    /**
     * Get current evolution state
     */
    getState(): SelfEvolution;
    /**
     * Get metrics
     */
    getMetrics(): EvolutionMetrics;
    /**
     * Check if we should evolve
     */
    private checkEvolution;
    /**
     * Perform evolution
     */
    private evolve;
    /**
     * Extract patterns from interaction
     */
    private extractPatterns;
    /**
     * Analyze patterns for improvements
     */
    private analyzePatterns;
    /**
     * Optimize tools based on usage
     */
    private optimizeTools;
    /**
     * Implement an evolution plan
     */
    private implementPlan;
    /**
     * Save evolution state
     */
    private saveState;
    /**
     * Load evolution state
     */
    private loadState;
}
export {};
//# sourceMappingURL=manager.d.ts.map