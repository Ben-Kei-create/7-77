import type {
  MathExpressionParseResult,
  MathExpressionFormat,
  MathOperationCode,
  ScalarResolution,
} from "@/domain/grammar";
import {
  formatComputedNumber,
  resolveScalarValue,
} from "@/parsing/expression-parser";

const VALID_OPERATION_CODES = new Set<MathOperationCode>(["1", "2", "3", "4"]);

export function parseMathExpression(source: string): MathExpressionParseResult {
  const segments = source.split(":");
  const hasExpectedSegmentCount =
    segments.length === 3 || segments.length === 4;

  if (!hasExpectedSegmentCount) {
    return emptyMathResult();
  }

  const format: MathExpressionFormat =
    segments.length === 3 ? "A:O:B" : "A:O:B:R";
  const [leftOperand, rawOperatorCode, rightOperand, providedResult = null] =
    segments;
  const issues: string[] = [];

  if (!leftOperand || !rawOperatorCode || !rightOperand) {
    issues.push("empty-segment");
  }

  const operatorCode = VALID_OPERATION_CODES.has(
    rawOperatorCode as MathOperationCode,
  )
    ? (rawOperatorCode as MathOperationCode)
    : null;

  if (!operatorCode) {
    issues.push("invalid-operation-code");
  }

  const leftResolution = resolveScalarValue(leftOperand);
  const rightResolution = resolveScalarValue(rightOperand);

  if (leftResolution.kind !== "number" || rightResolution.kind !== "number") {
    issues.push("non-numeric-operand");
  }

  let computedResult: string | null = null;

  if (
    operatorCode &&
    leftResolution.kind === "number" &&
    rightResolution.kind === "number"
  ) {
    const operationResult = computeOperation(
      operatorCode,
      leftResolution,
      rightResolution,
    );

    if (operationResult.kind === "unresolved") {
      issues.push("unresolved-operation");
    } else {
      computedResult = operationResult.normalized;

      if (operationResult.kind === "undefined") {
        issues.push("undefined-operation");
      }
    }
  }

  let resultMatches: boolean | null = null;

  if (providedResult !== null && computedResult !== null) {
    resultMatches = doesProvidedResultMatch(providedResult, computedResult);

    if (!resultMatches) {
      issues.push("result-mismatch");
    }
  }

  return {
    matched: true,
    valid: issues.length === 0,
    format,
    operatorCode,
    leftOperand,
    rightOperand,
    providedResult,
    computedResult,
    resultMatches,
    issues: Array.from(new Set(issues)),
  };
}

function computeOperation(
  operatorCode: MathOperationCode,
  leftResolution: ScalarResolution,
  rightResolution: ScalarResolution,
): ScalarResolution {
  const leftValue = leftResolution.value;
  const rightValue = rightResolution.value;

  if (leftValue === null || rightValue === null) {
    return {
      kind: "unresolved",
      value: null,
      normalized: null,
    };
  }

  switch (operatorCode) {
    case "1":
      return {
        kind: "number",
        value: leftValue + rightValue,
        normalized: formatComputedNumber(leftValue + rightValue),
      };
    case "2":
      return {
        kind: "number",
        value: leftValue - rightValue,
        normalized: formatComputedNumber(leftValue - rightValue),
      };
    case "3":
      return {
        kind: "number",
        value: leftValue * rightValue,
        normalized: formatComputedNumber(leftValue * rightValue),
      };
    case "4":
      if (rightValue === 0) {
        return {
          kind: "undefined",
          value: null,
          normalized: "0/0",
        };
      }

      return {
        kind: "number",
        value: leftValue / rightValue,
        normalized: formatComputedNumber(leftValue / rightValue),
      };
  }
}

function doesProvidedResultMatch(
  providedResult: string,
  computedResult: string,
): boolean {
  if (computedResult === "0/0") {
    return providedResult === computedResult;
  }

  const providedResolution = resolveScalarValue(providedResult);

  if (
    providedResolution.kind !== "number" ||
    providedResolution.value === null
  ) {
    return false;
  }

  return Math.abs(providedResolution.value - Number(computedResult)) < 0.000001;
}

function emptyMathResult(): MathExpressionParseResult {
  return {
    matched: false,
    valid: false,
    format: null,
    operatorCode: null,
    leftOperand: null,
    rightOperand: null,
    providedResult: null,
    computedResult: null,
    resultMatches: null,
    issues: [],
  };
}
