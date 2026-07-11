import * as fs from "fs";
import * as path from "path";

export interface CustomPattern {
  name: string;
  regex: string;
  severity: "high" | "medium" | "low";
  category?: string;
}

export interface SentinelConfig {
  patterns?: {
    custom?: CustomPattern[];
    disabled?: string[];
  };
  whitelist?: string[];
  excludePatterns?: string[];
  severity?: {
    minLevel?: "high" | "medium" | "low";
    treatHighAsError?: boolean;
  };
}

export class ConfigLoader {
  private static readonly CONFIG_FILES = [
    ".sentinelrc.json",
    ".sentinelrc",
    "sentinel.json",
    ".sentinel.json"
  ];

  static loadConfig(workspacePath?: string): SentinelConfig {
    const searchPath = workspacePath || process.cwd();

    for (const configFile of this.CONFIG_FILES) {
      const configPath = path.join(searchPath, configFile);
      if (fs.existsSync(configPath)) {
        try {
          const content = fs.readFileSync(configPath, "utf-8");
          const config = JSON.parse(content);
          console.log(`✓ Loaded config from ${configFile}`);
          return config;
        } catch (error) {
          console.warn(`Failed to parse ${configFile}:`, error);
        }
      }
    }

    return {};
  }

  static findConfigFile(workspacePath?: string): string | null {
    const searchPath = workspacePath || process.cwd();

    for (const configFile of this.CONFIG_FILES) {
      const configPath = path.join(searchPath, configFile);
      if (fs.existsSync(configPath)) {
        return configPath;
      }
    }

    return null;
  }

  static createDefaultConfig(outputPath?: string): void {
    const defaultConfig: SentinelConfig = {
      patterns: {
        custom: [
          {
            name: "Internal API Key",
            regex: "internal_api_key\\s*=\\s*['\"]([^'\"]+)['\"]",
            severity: "high",
            category: "Internal API"
          },
          {
            name: "Private IP Range",
            regex: "192\\.168\\.[0-9]{1,3}\\.[0-9]{1,3}",
            severity: "medium",
            category: "Network"
          }
        ],
        disabled: []
      },
      whitelist: [
        "example.com",
        "test.com"
      ],
      excludePatterns: [
        "node_modules",
        ".git",
        "dist",
        "build",
        "coverage"
      ],
      severity: {
        minLevel: "medium",
        treatHighAsError: true
      }
    };

    const filePath = outputPath || ".sentinelrc.json";
    fs.writeFileSync(filePath, JSON.stringify(defaultConfig, null, 2));
    console.log(`Created default config at ${filePath}`);
  }

  static validateConfig(config: SentinelConfig): string[] {
    const errors: string[] = [];

    if (config.patterns?.custom) {
      config.patterns.custom.forEach((pattern, index) => {
        if (!pattern.name) {
          errors.push(`Pattern ${index}: Missing 'name' field`);
        }
        if (!pattern.regex) {
          errors.push(`Pattern ${index}: Missing 'regex' field`);
        }
        if (!["high", "medium", "low"].includes(pattern.severity)) {
          errors.push(`Pattern ${index}: Invalid severity '${pattern.severity}'`);
        }

        // Try to compile regex
        try {
          new RegExp(pattern.regex);
        } catch (error) {
          errors.push(`Pattern ${index}: Invalid regex: ${error}`);
        }
      });
    }

    return errors;
  }

  static mergeConfigs(baseConfig: SentinelConfig, overrideConfig: SentinelConfig): SentinelConfig {
    return {
      patterns: {
        custom: [
          ...(baseConfig.patterns?.custom || []),
          ...(overrideConfig.patterns?.custom || [])
        ],
        disabled: [
          ...(new Set([
            ...(baseConfig.patterns?.disabled || []),
            ...(overrideConfig.patterns?.disabled || [])
          ]))
        ]
      },
      whitelist: [
        ...(new Set([
          ...(baseConfig.whitelist || []),
          ...(overrideConfig.whitelist || [])
        ]))
      ],
      excludePatterns: overrideConfig.excludePatterns || baseConfig.excludePatterns,
      severity: overrideConfig.severity || baseConfig.severity
    };
  }
}

export default ConfigLoader;
