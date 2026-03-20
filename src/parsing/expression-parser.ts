import type {
  GrammarClassification,
  GrammarToken,
  NumericExpressionAnalysis,
  ScalarResolution,
} from "@/domain/grammar";

const ALLOWED_CHARACTERS_PATTERN = /^[0-9.:/-]+$/;
const NUMERIC_ATOM_PATTERN = /^\d+(?:\.\d+)?/;

interface TokenParseResult {
  valid: boolean;
  token: GrammarToken;
  issues: string[];
}

export function analyzeExpression(source: string): NumericExpressionAnalysis {
  const segments = source.length > 0 ? source.split(":") : [];

  if (source.length === 0) {
    return invalidAnalysis(source, segments, ["empty"]);
  }

  if (!ALLOWED_CHARACTERS_PATTERN.test(source)) {
    return invalidAnalysis(source, segments, ["unsupported-character"]);
  }

  if (segments.some((segment) => segment.length === 0)) {
    return invalidAnalysis(source, segments, ["empty-colon-segment"]);
  }

  // Colon defines the highest-level relation, then each segment is parsed as a
  // smaller chain/division token that can travel to future native clients too.
  const tokenResults = segments.map(parseTokenSegment);
  const issues = tokenResults.flatMap((result) => result.issues);

  if (issues.length > 0) {
    return invalidAnalysis(
      source,
      segments,
      Array.from(new Set(issues)),
      tokenResults.map((result) => result.token),
    );
  }

  const tokens = tokenResults.map((result) => result.token);
  const features = buildFeatures(tokens, segments.length > 1);

  return {
    source,
    valid: true,
    classification: classifyExpression(tokens, segments.length > 1),
    segments,
    tokens,
    features,
    issues: [],
  };
}

export function resolveScalarValue(source: string): ScalarResolution {
  const analysis = analyzeExpression(source);

  if (!analysis.valid) {
    return {
      kind: "unresolved",
      value: null,
      normalized: null,
    };
  }

  if (
    analysis.classification === "integer" ||
    analysis.classification === "decimal"
  ) {
    const value = Number(source);

    return Number.isFinite(value)
      ? { kind: "number", value, normalized: formatComputedNumber(value) }
      : { kind: "undefined", value: null, normalized: "0/0" };
  }

  if (analysis.classification === "divided") {
    const values = analysis.tokens[0].atoms.map((atom) => Number(atom));
    let currentValue = values[0];

    for (const divisor of values.slice(1)) {
      if (divisor === 0) {
        return { kind: "undefined", value: null, normalized: "0/0" };
      }

      currentValue /= divisor;
    }

    return {
      kind: "number",
      value: currentValue,
      normalized: formatComputedNumber(currentValue),
    };
  }

  return {
    kind: "unresolved",
    value: null,
    normalized: null,
  };
}

export function formatComputedNumber(value: number): string {
  if (!Number.isFinite(value)) {
    return "0/0";
  }

  const safeValue = Object.is(value, -0) ? 0 : value;

  if (Number.isInteger(safeValue)) {
    return String(safeValue);
  }

  return safeValue.toFixed(6).replace(/\.?0+$/, "");
}

function parseTokenSegment(segment: string): TokenParseResult {
  const atoms: string[] = [];
  const connectors: Array<"-" | "/"> = [];
  const issues: string[] = [];
  let cursor = 0;

  while (cursor < segment.length) {
    const match = segment.slice(cursor).match(NUMERIC_ATOM_PATTERN);

    if (!match) {
      issues.push("expected-atom");
      break;
    }

    const atom = match[0];
    atoms.push(atom);
    cursor += atom.length;

    if (cursor >= segment.length) {
      break;
    }

    const connector = segment[cursor];

    if (connector !== "-" && connector !== "/") {
      issues.push("unexpected-connector");
      break;
    }

    connectors.push(connector);
    cursor += 1;
  }

  if (connectors.length > 0 && atoms.length !== connectors.length + 1) {
    issues.push("dangling-connector");
  }

  return {
    valid: issues.length === 0,
    token: {
      source: segment,
      atoms,
      connectors,
    },
    issues,
  };
}

function buildFeatures(tokens: GrammarToken[], hasColon: boolean) {
  return {
    hasDecimal: tokens.some((token) =>
      token.atoms.some((atom) => atom.includes(".")),
    ),
    hasChain: tokens.some((token) => token.connectors.includes("-")),
    hasDivision: tokens.some((token) => token.connectors.includes("/")),
    hasColon,
  };
}

function classifyExpression(
  tokens: GrammarToken[],
  hasColon: boolean,
): GrammarClassification {
  if (hasColon) {
    return "colon-expression";
  }

  const token = tokens[0];

  if (!token || token.connectors.length === 0) {
    return token?.atoms[0]?.includes(".") ? "decimal" : "integer";
  }

  const uniqueConnectors = new Set(token.connectors);

  if (uniqueConnectors.size === 1 && uniqueConnectors.has("-")) {
    return "chained";
  }

  if (uniqueConnectors.size === 1 && uniqueConnectors.has("/")) {
    return "divided";
  }

  return "compound";
}

function invalidAnalysis(
  source: string,
  segments: string[],
  issues: string[],
  tokens: GrammarToken[] = [],
): NumericExpressionAnalysis {
  return {
    source,
    valid: false,
    classification: "invalid",
    segments,
    tokens,
    features: buildFeatures(tokens, segments.length > 1),
    issues,
  };
}
