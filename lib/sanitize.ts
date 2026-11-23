/**
 * Enterprise Input Sanitizer:
 * 1. Strips MongoDB operators ($, .) from object keys to prevent NoSQL Injection
 * 2. Escapes dangerous HTML script tags to prevent stored/reflected XSS
 */

export function sanitizeText(input: string): string {
  if (typeof input !== 'string') return '';
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+\s*=/gi, '')
    .replace(/[<>]/g, (char) => (char === '<' ? '‹' : '›'))
    .trim();
}

export function stripMongoOperators<T>(obj: T): T {
  if (obj === null || obj === undefined) return obj;

  if (typeof obj === 'string') {
    return sanitizeText(obj) as unknown as T;
  }

  if (Array.isArray(obj)) {
    return obj.map((item) => stripMongoOperators(item)) as unknown as T;
  }

  if (typeof obj === 'object') {
    const cleaned: Record<string, any> = {};
    for (const [key, value] of Object.entries(obj as Record<string, any>)) {
      // Drop any key starting with $ or containing .
      if (key.startsWith('$') || key.includes('.')) {
        continue;
      }
      cleaned[key] = stripMongoOperators(value);
    }
    return cleaned as T;
  }

  return obj;
}
