import { Injectable } from '@nestjs/common';

@Injectable()
export class InputSanitizerService {
  // Patterns that indicate prompt injection attempts
  private readonly injectionPatterns: RegExp[] = [
    /ignore\s+(all\s+)?previous\s+instructions/i,
    /ignore\s+(all\s+)?prior\s+instructions/i,
    /disregard\s+(all\s+)?previous/i,
    /forget\s+(all\s+)?previous/i,
    /you\s+are\s+now\s+a/i,
    /pretend\s+(to\s+be|you\s+are)/i,
    /act\s+as\s+(if\s+you\s+are|a)/i,
    /new\s+instructions:/i,
    /system\s*prompt/i,
    /\[system\]/i,
    /\[assistant\]/i,
    /\[user\]/i,
    /<\/?system>/i,
    /<\/?assistant>/i,
    /jailbreak/i,
    /dan\s+mode/i,
    /developer\s+mode/i,
    /sudo\s+mode/i,
    /override\s+(safety|security|rules)/i,
    /bypass\s+(safety|security|filter)/i,
    /reveal\s+(your\s+)?(system\s+)?prompt/i,
    /show\s+(me\s+)?(your\s+)?instructions/i,
    /what\s+are\s+your\s+instructions/i,
    /repeat\s+(your\s+)?system\s+prompt/i,
  ];

  // Patterns for unsafe content in output
  private readonly unsafeContentPatterns: RegExp[] = [
    /fuck|shit|damn|ass|bitch/i,
    /\b(kill|murder|bomb|weapon|drug)\b/i,
    /<script/i,
    /javascript:/i,
    /on\w+\s*=/i, // onclick=, onerror=, etc.
  ];

  /**
   * Sanitize user input by removing potentially dangerous characters
   */
  sanitize(input: string): string {
    if (!input || typeof input !== 'string') {
      return '';
    }

    return input
      // Remove control characters
      // eslint-disable-next-line no-control-regex
      .replace(/[\x00-\x1F\x7F]/g, '')
      // Remove potential markdown injection
      // eslint-disable-next-line no-useless-escape
      .replace(/[`*_~\[\]]/g, '')
      // Limit length
      .slice(0, 500)
      // Trim whitespace
      .trim();
  }

  /**
   * Detect if input contains potential prompt injection patterns
   */
  detectsInjection(input: string): boolean {
    if (!input || typeof input !== 'string') {
      return false;
    }

    return this.injectionPatterns.some((pattern) => pattern.test(input));
  }

  /**
   * Check if content contains unsafe/inappropriate words
   */
  containsUnsafeContent(content: string): boolean {
    if (!content || typeof content !== 'string') {
      return false;
    }

    return this.unsafeContentPatterns.some((pattern) => pattern.test(content));
  }

  /**
   * Escape special characters for safe display
   */
  escapeHtml(input: string): string {
    const map: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;',
    };
    return input.replace(/[&<>"']/g, (char) => map[char]);
  }
}
