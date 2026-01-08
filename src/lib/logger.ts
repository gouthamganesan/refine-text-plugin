import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import { homedir } from "os";

interface LogEntry {
  stage: string;
  data: string;
  timestamp: string;
}

/**
 * Logger for debugging text refinement process.
 * Saves logs to ~/logs/refine-text/ directory.
 */
export class RefinementLogger {
  private logEntries: LogEntry[] = [];
  private logId: string;
  private logDir: string;

  constructor() {
    // Create unique log ID based on timestamp
    this.logId = `refinement-${Date.now()}`;
    // Use home directory for logs (works across platforms)
    this.logDir = join(homedir(), "logs", "refine-text");
  }

  /**
   * Log a stage with data
   */
  log(stage: string, data: string): void {
    const entry: LogEntry = {
      stage,
      data,
      timestamp: new Date().toISOString(),
    };
    this.logEntries.push(entry);
    // Also log to console for immediate debugging
    console.log(`[${entry.timestamp}] ${stage}:`, data.substring(0, 200) + (data.length > 200 ? "..." : ""));
  }

  /**
   * Save all logs to file
   */
  async save(): Promise<void> {
    try {
      // Ensure log directory exists
      await mkdir(this.logDir, { recursive: true });

      const logFilePath = join(this.logDir, `${this.logId}.log`);
      const logContent = this.formatLogs();

      await writeFile(logFilePath, logContent, "utf-8");
      console.log(`Logs saved to: ${logFilePath}`);
    } catch (error) {
      console.error("Failed to save logs:", error);
      // Don't throw - logging failure shouldn't break the app
    }
  }

  /**
   * Format all log entries into a readable string
   */
  private formatLogs(): string {
    let output = `=== Text Refinement Log ===\n`;
    output += `Log ID: ${this.logId}\n`;
    output += `Total Stages: ${this.logEntries.length}\n`;
    output += `\n${"=".repeat(80)}\n\n`;

    for (const entry of this.logEntries) {
      output += `[${entry.timestamp}] ${entry.stage}\n`;
      output += `${"-".repeat(80)}\n`;
      output += `${entry.data}\n`;
      output += `\n${"=".repeat(80)}\n\n`;
    }

    return output;
  }

  /**
   * Get the log file path (for user reference)
   */
  getLogPath(): string {
    return join(this.logDir, `${this.logId}.log`);
  }
}

/**
 * Create a new logger instance for each refinement call
 */
export function createLogger(): RefinementLogger {
  return new RefinementLogger();
}
