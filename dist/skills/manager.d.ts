/**
 * Skills Manager - Dynamic skill loading and management
 */
import { Skill } from '../types.js';
export declare class SkillsManager {
    private skills;
    private skillDirectory;
    constructor(skillDirectory?: string);
    /**
     * Load all skills from directory
     */
    loadSkills(): Promise<Skill[]>;
    /**
     * Load a single skill
     */
    loadSkill(skillName: string): Promise<Skill | null>;
    /**
     * Get a skill by name
     */
    getSkill(name: string): Skill | undefined;
    /**
     * Get all skills
     */
    getAllSkills(): Skill[];
    /**
     * Register a new skill
     */
    registerSkill(skill: Skill): void;
    /**
     * Unregister a skill
     */
    unregisterSkill(name: string): boolean;
    /**
     * Get tools for a skill
     */
    getSkillTools(skillName: string): string[];
    /**
     * Get prompts for a skill
     */
    getSkillPrompts(skillName: string): Record<string, string>;
}
//# sourceMappingURL=manager.d.ts.map