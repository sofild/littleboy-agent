/**
 * Skills Manager - Dynamic skill loading and management
 */
import * as fs from 'fs/promises';
import * as path from 'path';
export class SkillsManager {
    skills = new Map();
    skillDirectory;
    constructor(skillDirectory = './skills') {
        this.skillDirectory = skillDirectory;
    }
    /**
     * Load all skills from directory
     */
    async loadSkills() {
        try {
            const entries = await fs.readdir(this.skillDirectory, { withFileTypes: true });
            const skills = [];
            for (const entry of entries) {
                if (entry.isDirectory()) {
                    const skill = await this.loadSkill(entry.name);
                    if (skill) {
                        skills.push(skill);
                    }
                }
            }
            return skills;
        }
        catch (error) {
            console.error('Failed to load skills:', error);
            return [];
        }
    }
    /**
     * Load a single skill
     */
    async loadSkill(skillName) {
        try {
            const skillPath = path.join(this.skillDirectory, skillName, 'skill.json');
            const content = await fs.readFile(skillPath, 'utf-8');
            const skill = JSON.parse(content);
            this.skills.set(skill.name, skill);
            return skill;
        }
        catch (error) {
            console.error(`Failed to load skill ${skillName}:`, error);
            return null;
        }
    }
    /**
     * Get a skill by name
     */
    getSkill(name) {
        return this.skills.get(name);
    }
    /**
     * Get all skills
     */
    getAllSkills() {
        return Array.from(this.skills.values());
    }
    /**
     * Register a new skill
     */
    registerSkill(skill) {
        this.skills.set(skill.name, skill);
    }
    /**
     * Unregister a skill
     */
    unregisterSkill(name) {
        return this.skills.delete(name);
    }
    /**
     * Get tools for a skill
     */
    getSkillTools(skillName) {
        const skill = this.skills.get(skillName);
        return skill?.tools || [];
    }
    /**
     * Get prompts for a skill
     */
    getSkillPrompts(skillName) {
        const skill = this.skills.get(skillName);
        return skill?.prompts || {};
    }
}
//# sourceMappingURL=manager.js.map