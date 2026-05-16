/**
 * Skills Manager - Dynamic skill loading and management
 */

import { Skill } from '../types.js';
import * as fs from 'fs/promises';
import * as path from 'path';

export class SkillsManager {
  private skills: Map<string, Skill> = new Map();
  private skillDirectory: string;

  constructor(skillDirectory: string = './skills') {
    this.skillDirectory = skillDirectory;
  }

  /**
   * Load all skills from directory
   */
  async loadSkills(): Promise<Skill[]> {
    try {
      const entries = await fs.readdir(this.skillDirectory, { withFileTypes: true });
      const skills: Skill[] = [];

      for (const entry of entries) {
        if (entry.isDirectory()) {
          const skill = await this.loadSkill(entry.name);
          if (skill) {
            skills.push(skill);
          }
        }
      }

      return skills;
    } catch (error) {
      console.error('Failed to load skills:', error);
      return [];
    }
  }

  /**
   * Load a single skill
   */
  async loadSkill(skillName: string): Promise<Skill | null> {
    try {
      const skillPath = path.join(this.skillDirectory, skillName, 'skill.json');
      const content = await fs.readFile(skillPath, 'utf-8');
      const skill = JSON.parse(content) as Skill;

      this.skills.set(skill.name, skill);
      return skill;
    } catch (error) {
      console.error(`Failed to load skill ${skillName}:`, error);
      return null;
    }
  }

  /**
   * Get a skill by name
   */
  getSkill(name: string): Skill | undefined {
    return this.skills.get(name);
  }

  /**
   * Get all skills
   */
  getAllSkills(): Skill[] {
    return Array.from(this.skills.values());
  }

  /**
   * Register a new skill
   */
  registerSkill(skill: Skill): void {
    this.skills.set(skill.name, skill);
  }

  /**
   * Unregister a skill
   */
  unregisterSkill(name: string): boolean {
    return this.skills.delete(name);
  }

  /**
   * Get tools for a skill
   */
  getSkillTools(skillName: string): string[] {
    const skill = this.skills.get(skillName);
    return skill?.tools || [];
  }

  /**
   * Get prompts for a skill
   */
  getSkillPrompts(skillName: string): Record<string, string> {
    const skill = this.skills.get(skillName);
    return skill?.prompts || {};
  }
}