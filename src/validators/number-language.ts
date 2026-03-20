import type { NumberLanguageValidationResult } from "@/domain/grammar";
import { analyzeExpression } from "@/parsing/expression-parser";
import { parseMathExpression } from "@/parsing/math-expression";

export const NUMBER_WORLD_MAX_LENGTH = 140;
const ALLOWED_CHARACTER_PATTERN = /[0-9.:/-]/;
const FULL_WIDTH_CHARACTER_MAP: Record<string, string> = {
  "\uFF10": "0",
  "\uFF11": "1",
  "\uFF12": "2",
  "\uFF13": "3",
  "\uFF14": "4",
  "\uFF15": "5",
  "\uFF16": "6",
  "\uFF17": "7",
  "\uFF18": "8",
  "\uFF19": "9",
  "\uFF0E": ".",
  "\uFF1A": ":",
  "\uFF0D": "-",
  "\u2212": "-",
  "\uFF0F": "/",
};

interface ValidationOptions {
  required?: boolean;
  maxLength?: number;
}

interface SanitizeOptions {
  maxLength?: number;
}

export function validateNumberLanguageInput(
  input: string,
  options: ValidationOptions = {},
): NumberLanguageValidationResult {
  const normalized = normalizeNumberLanguageCharacters(input);
  const issues: string[] = [];
  const required = options.required ?? true;
  const maxLength = options.maxLength ?? NUMBER_WORLD_MAX_LENGTH;

  if (required && normalized.length === 0) {
    issues.push("empty");
  }

  if (normalized !== normalized.trim()) {
    issues.push("edge-whitespace");
  }

  if (normalized.length > maxLength) {
    issues.push("max-length");
  }

  const analysis = analyzeExpression(normalized);
  const math = parseMathExpression(normalized);

  issues.push(...analysis.issues);

  return {
    valid: issues.length === 0 && analysis.valid,
    normalized,
    issues: Array.from(new Set(issues)),
    analysis,
    math,
  };
}

export function normalizeNumberLanguageCharacters(input: string): string {
  return Array.from(input)
    .map((character) => FULL_WIDTH_CHARACTER_MAP[character] ?? character)
    .join("");
}

export function sanitizeNumberLanguageCharacters(
  input: string,
  options: SanitizeOptions = {},
): string {
  const normalized = normalizeNumberLanguageCharacters(input);
  const maxLength = options.maxLength ?? NUMBER_WORLD_MAX_LENGTH;

  return Array.from(normalized)
    .filter((character) => ALLOWED_CHARACTER_PATTERN.test(character))
    .join("")
    .slice(0, maxLength);
}
