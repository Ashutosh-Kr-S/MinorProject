import { Issue } from "@/types/grievance-types";

// Issue code mapping utility
export class IssueCodeMapper {
  private static issueMap: Map<string, number> = new Map();
  private static initialized = false;

  /**
   * Initialize the mapping from the issues API data
   */
  static async initialize(): Promise<void> {
    if (this.initialized) return;

    try {
      // Import the service dynamically to avoid circular dependencies
      const { GrievanceService } = await import("./grievance.service");
      const issues = await GrievanceService.getIssues();

      // Create mapping from issue title to issue code
      issues.forEach((issue: Issue) => {
        // Create a normalized key from the issue title
        const key = this.normalizeKey(issue.IssueTitle);
        this.issueMap.set(key, issue.IssueCode);
      });

      this.initialized = true;
    } catch (error) {
      console.error("Failed to initialize issue code mapper:", error);
      // Set some default mappings as fallback
      this.setDefaultMappings();
      this.initialized = true;
    }
  }

  /**
   * Get issue code for a given grievance type/subject
   */
  static getIssueCode(grievanceSubject: string): number | null {
    if (!this.initialized) {
      console.warn("IssueCodeMapper not initialized. Call initialize() first.");
      return null;
    }

    const key = this.normalizeKey(grievanceSubject);

    // Try exact match first
    if (this.issueMap.has(key)) {
      return this.issueMap.get(key)!;
    }

    // Try partial matches
    for (const [mapKey, code] of this.issueMap.entries()) {
      if (mapKey.includes(key) || key.includes(mapKey)) {
        return code;
      }
    }

    // Default fallback based on keywords
    return this.getDefaultIssueCode(grievanceSubject);
  }

  /**
   * Normalize string for comparison
   */
  private static normalizeKey(str: string): string {
    return str
      .toLowerCase()
      .replace(/[^\w\s]/g, "") // Remove special characters
      .replace(/\s+/g, " ") // Normalize whitespace
      .trim();
  }

  /**
   * Set default mappings as fallback
   */
  private static setDefaultMappings(): void {
    // Based on the API response, set some common mappings
    this.issueMap.set(
      this.normalizeKey("Academic Issues - Course Related"),
      1001
    );
    this.issueMap.set(this.normalizeKey("Examination Issues"), 1002);
    this.issueMap.set(this.normalizeKey("Infrastructure Problems"), 1003);
    this.issueMap.set(this.normalizeKey("Fee Related Issues"), 1004);
    this.issueMap.set(this.normalizeKey("Disciplinary Issues"), 1005);
    this.issueMap.set(this.normalizeKey("Internet/WiFi Issues"), 1006);
    this.issueMap.set(this.normalizeKey("Library Issues"), 1007);
    this.issueMap.set(this.normalizeKey("Hostel Issues"), 1008);
  }

  /**
   * Get default issue code based on keywords
   */
  private static getDefaultIssueCode(subject: string): number {
    const normalized = this.normalizeKey(subject);

    // Keyword-based mapping
    if (
      normalized.includes("exam") ||
      normalized.includes("test") ||
      normalized.includes("assessment")
    ) {
      return 1002; // Examination Issues
    }
    if (
      normalized.includes("fee") ||
      normalized.includes("payment") ||
      normalized.includes("refund")
    ) {
      return 1004; // Fee Related Issues
    }
    if (normalized.includes("hostel") || normalized.includes("accommodation")) {
      return 1008; // Hostel Issues
    }
    if (normalized.includes("library") || normalized.includes("book")) {
      return 1007; // Library Issues
    }
    if (
      normalized.includes("wifi") ||
      normalized.includes("internet") ||
      normalized.includes("network")
    ) {
      return 1006; // Internet/WiFi Issues
    }
    if (
      normalized.includes("infrastructure") ||
      normalized.includes("facility") ||
      normalized.includes("maintenance")
    ) {
      return 1003; // Infrastructure Problems
    }
    if (
      normalized.includes("discipline") ||
      normalized.includes("conduct") ||
      normalized.includes("behavior")
    ) {
      return 1005; // Disciplinary Issues
    }

    // Default to Academic Issues if no match
    return 1001; // Academic Issues - Course Related
  }

  /**
   * Get all available issue codes and their titles
   */
  static getAvailableIssues(): Array<{ code: number; title: string }> {
    const issues: Array<{ code: number; title: string }> = [];

    for (const [title, code] of this.issueMap.entries()) {
      issues.push({ code, title });
    }

    return issues.sort((a, b) => a.code - b.code);
  }
}

export default IssueCodeMapper;
