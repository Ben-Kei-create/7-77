export type GrammarClassification =
  | "integer"
  | "decimal"
  | "chained"
  | "divided"
  | "colon-expression"
  | "compound"
  | "invalid";

export type MathExpressionFormat = "A:O:B" | "A:O:B:R";
export type MathOperationCode = "1" | "2" | "3" | "4";

export interface GrammarToken {
  source: string;
  atoms: string[];
  connectors: Array<"-" | "/">;
}

export interface NumericExpressionAnalysis {
  source: string;
  valid: boolean;
  classification: GrammarClassification;
  segments: string[];
  tokens: GrammarToken[];
  features: {
    hasDecimal: boolean;
    hasChain: boolean;
    hasDivision: boolean;
    hasColon: boolean;
  };
  issues: string[];
}

export interface ScalarResolution {
  kind: "number" | "undefined" | "unresolved";
  value: number | null;
  normalized: string | null;
}

export interface MathExpressionParseResult {
  matched: boolean;
  valid: boolean;
  format: MathExpressionFormat | null;
  operatorCode: MathOperationCode | null;
  leftOperand: string | null;
  rightOperand: string | null;
  providedResult: string | null;
  computedResult: string | null;
  resultMatches: boolean | null;
  issues: string[];
}

export interface NumberLanguageValidationResult {
  valid: boolean;
  normalized: string;
  issues: string[];
  analysis: NumericExpressionAnalysis;
  math: MathExpressionParseResult;
}
