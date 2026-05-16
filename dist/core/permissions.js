/**
 * Permission Manager - 5 modes × 7-level rule hierarchy
 */
export class PermissionManager {
    rules = [];
    /**
     * Add a permission rule
     */
    addRule(rule) {
        this.rules.push(rule);
        // Sort by source priority (higher priority first)
        this.rules.sort((a, b) => {
            const priorityA = this.getSourcePriority(a.source);
            const priorityB = this.getSourcePriority(b.source);
            return priorityB - priorityA;
        });
    }
    /**
     * Check if a tool operation is allowed
     */
    async checkPermission(tool, args, mode) {
        // Check hardcoded denials first (Layer 6)
        const hardDenial = this.checkHardDenials(tool, args);
        if (hardDenial) {
            return { allowed: false, reason: 'Hardcoded denial: ' + hardDenial };
        }
        // Check permission mode
        switch (mode) {
            case 'bypassPermissions':
                return { allowed: true, reason: 'Bypass permissions mode' };
            case 'dontAsk':
                return { allowed: false, reason: 'Auto-deny mode' };
            case 'plan':
                if (!tool.isReadOnly()) {
                    return { allowed: false, reason: 'Plan mode: only read operations allowed' };
                }
                break;
            case 'acceptEdits':
                if (tool.isDestructive(args) && tool.name !== 'Write' && tool.name !== 'Edit') {
                    return { allowed: false, reason: 'Accept edits mode: only file edits allowed' };
                }
                break;
        }
        // Check rules (Layer 2)
        for (const rule of this.rules) {
            if (this.matchesRule(tool, args, rule)) {
                if (rule.ruleBehavior === 'deny') {
                    return { allowed: false, reason: `Denied by rule from ${rule.source}` };
                }
                if (rule.ruleBehavior === 'allow') {
                    return { allowed: true, reason: `Allowed by rule from ${rule.source}` };
                }
                // 'ask' falls through to default behavior
            }
        }
        // Default: ask for destructive operations
        if (tool.isDestructive(args)) {
            return { allowed: false, reason: 'Destructive operation requires explicit approval' };
        }
        return { allowed: true, reason: 'Default allow' };
    }
    /**
     * Check hardcoded denials
     */
    checkHardDenials(tool, args) {
        // Hardcoded denials that cannot be overridden
        const hardDenialPatterns = [
            { tool: 'Bash', pattern: /rm\s+-rf\s+\// },
            { tool: 'Bash', pattern: /dd\s+if=.*of=\// },
            { tool: 'Bash', pattern: /mkfs\./ },
            { tool: 'Bash', pattern: /:\(\)\{\s*:\|:\&\s*\}\s*;\s*:/ },
        ];
        for (const denial of hardDenialPatterns) {
            if (tool.name === denial.tool) {
                const argsStr = JSON.stringify(args);
                if (denial.pattern.test(argsStr)) {
                    return `Hardcoded denial matched: ${denial.pattern}`;
                }
            }
        }
        return null;
    }
    /**
     * Check if a tool/args combination matches a rule
     */
    matchesRule(tool, args, rule) {
        if (rule.ruleValue.toolName !== '*' && rule.ruleValue.toolName !== tool.name) {
            return false;
        }
        if (rule.ruleValue.ruleContent) {
            const argsStr = JSON.stringify(args);
            const pattern = new RegExp(rule.ruleValue.ruleContent);
            return pattern.test(argsStr);
        }
        return true;
    }
    /**
     * Get source priority (higher = more important)
     */
    getSourcePriority(source) {
        const priorities = {
            'cliArg': 7,
            'command': 6,
            'flagSettings': 5,
            'policySettings': 4,
            'localSettings': 3,
            'projectSettings': 2,
            'userSettings': 1,
        };
        return priorities[source] || 0;
    }
    /**
     * Get all rules
     */
    getRules() {
        return [...this.rules];
    }
    /**
     * Clear all rules
     */
    clearRules() {
        this.rules = [];
    }
}
//# sourceMappingURL=permissions.js.map