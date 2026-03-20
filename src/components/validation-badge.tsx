import type { NumberLanguageValidationResult } from "@/domain/grammar";

export function ValidationBadge({
  validation,
}: {
  validation: NumberLanguageValidationResult;
}) {
  return (
    <div
      className={`validation-badge ${
        validation.valid ? "is-valid" : "is-invalid"
      }`}
    >
      {buildValidationCode(validation)}
    </div>
  );
}

export function buildMathPreview(
  validation: NumberLanguageValidationResult,
): string | null {
  const { math } = validation;

  if (
    !math.matched ||
    !math.leftOperand ||
    !math.operatorCode ||
    !math.rightOperand ||
    !math.computedResult
  ) {
    return null;
  }

  return `${math.leftOperand}:${math.operatorCode}:${math.rightOperand}:${math.computedResult}`;
}

function buildValidationCode(validation: NumberLanguageValidationResult) {
  if (!validation.valid) {
    return "0/0";
  }

  switch (validation.analysis.classification) {
    case "integer":
      return "1";
    case "decimal":
      return "1.1";
    case "chained":
      return "1-1";
    case "divided":
      return "1/1";
    case "colon-expression":
      return "1:1";
    case "compound":
      return "1/-";
    case "invalid":
      return "0/0";
  }
}
