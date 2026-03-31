import type { Step } from "@/types";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export interface AIResponse {
  content: string;
  steps?: Step[];
  subject: string;
  topic?: string;
}

/* ------------------------------------------------------------------ */
/*  Subject & Topic Detection                                          */
/* ------------------------------------------------------------------ */

interface TopicMatch {
  subject: string;
  topic: string;
  confidence: number;
}

const SUBJECT_KEYWORDS: Record<string, string[]> = {
  Math: [
    "solve", "equation", "calculate", "derivative", "integral", "factor",
    "quadratic", "algebra", "geometry", "area", "volume", "perimeter",
    "angle", "triangle", "circle", "sine", "cosine", "tangent", "log",
    "logarithm", "matrix", "determinant", "probability", "statistics",
    "mean", "median", "mode", "standard deviation", "fraction", "decimal",
    "percent", "ratio", "proportion", "slope", "intercept", "graph",
    "polynomial", "exponent", "root", "square root", "limit", "sum",
    "series", "arithmetic", "geometric", "linear", "function", "domain",
    "range", "asymptote", "differentiate", "integrate", "pi", "radius",
    "diameter", "circumference", "pythagorean", "hypotenuse", "vertex",
    "parabola", "ellipse", "hyperbola", "vector", "scalar", "binomial",
    "permutation", "combination", "factorial", "inequality", "absolute value",
    "simplify", "expand", "x =", "y =", "f(x)", "sin", "cos", "tan",
    "+", "-", "*", "/", "^", "=",
  ],
  Science: [
    "force", "energy", "velocity", "acceleration", "momentum", "gravity",
    "newton", "mass", "weight", "friction", "circuit", "voltage", "current",
    "resistance", "ohm", "wave", "frequency", "wavelength", "amplitude",
    "atom", "molecule", "element", "compound", "reaction", "chemical",
    "balance", "equation", "mole", "molarity", "acid", "base", "ph",
    "periodic table", "electron", "proton", "neutron", "isotope",
    "bond", "ionic", "covalent", "cell", "mitosis", "meiosis", "dna",
    "rna", "protein", "enzyme", "photosynthesis", "respiration",
    "evolution", "natural selection", "genetics", "gene", "allele",
    "phenotype", "genotype", "punnett", "ecosystem", "food chain",
    "biome", "biodiversity", "organ", "tissue", "thermodynamics",
    "entropy", "enthalpy", "kinetic", "potential", "work", "power",
    "pressure", "density", "buoyancy", "optics", "lens", "mirror",
    "refraction", "reflection", "magnetism", "electromagnetic",
    "physics", "chemistry", "biology",
  ],
  English: [
    "grammar", "essay", "paragraph", "thesis", "metaphor", "simile",
    "alliteration", "personification", "irony", "symbolism", "tone",
    "mood", "theme", "protagonist", "antagonist", "narrator", "plot",
    "setting", "conflict", "climax", "resolution", "foreshadowing",
    "flashback", "imagery", "hyperbole", "onomatopoeia", "oxymoron",
    "paradox", "allegory", "satire", "sonnet", "haiku", "stanza",
    "rhyme", "meter", "prose", "fiction", "nonfiction", "persuasive",
    "argumentative", "expository", "narrative", "descriptive",
    "verb", "noun", "adjective", "adverb", "pronoun", "preposition",
    "conjunction", "interjection", "clause", "phrase", "sentence",
    "subject", "predicate", "object", "tense", "passive", "active",
    "comma", "semicolon", "colon", "apostrophe", "quotation",
    "write", "writing", "literary", "literature", "poem", "poetry",
    "novel", "short story", "author", "character", "analysis",
  ],
  History: [
    "war", "revolution", "civilization", "empire", "dynasty", "king",
    "queen", "president", "democracy", "republic", "constitution",
    "amendment", "treaty", "colony", "independence", "civil rights",
    "industrial revolution", "renaissance", "reformation", "enlightenment",
    "medieval", "ancient", "modern", "world war", "cold war",
    "roman", "greek", "egyptian", "mesopotamia", "ottoman", "british",
    "french", "american", "chinese", "indian", "african",
    "slave", "slavery", "abolition", "suffrage", "migration",
    "imperialism", "colonialism", "nationalism", "communism",
    "capitalism", "socialism", "feudalism", "crusade", "exploration",
    "discovery", "invention", "historical", "century", "era", "period",
    "bc", "ad", "bce", "ce", "timeline", "cause", "effect",
    "consequence", "significance", "primary source", "secondary source",
  ],
  "Computer Science": [
    "algorithm", "data structure", "array", "linked list", "stack",
    "queue", "tree", "graph", "hash", "sort", "search", "binary",
    "loop", "recursion", "function", "variable", "class", "object",
    "inheritance", "polymorphism", "encapsulation", "abstraction",
    "big o", "complexity", "time complexity", "space complexity",
    "python", "javascript", "java", "html", "css", "sql",
    "database", "api", "server", "client", "frontend", "backend",
    "debug", "compile", "runtime", "syntax", "error", "exception",
    "if", "else", "while", "for", "switch", "boolean", "string",
    "integer", "float", "list", "dictionary", "tuple", "set",
    "programming", "code", "coding", "software", "program",
    "web", "app", "application", "framework", "library",
    "git", "version control", "terminal", "command line",
    "machine learning", "artificial intelligence", "neural network",
    "operating system", "memory", "cpu", "process", "thread",
  ],
  Languages: [
    "translate", "translation", "spanish", "french", "german",
    "italian", "portuguese", "chinese", "japanese", "korean",
    "arabic", "hindi", "russian", "latin", "greek",
    "conjugate", "conjugation", "tense", "masculine", "feminine",
    "plural", "singular", "definite", "indefinite", "article",
    "vocabulary", "pronunciation", "accent", "dialect",
    "subjunctive", "imperative", "indicative", "infinitive",
    "participle", "gerund", "preterite", "imperfect",
    "language", "foreign", "bilingual", "multilingual",
    "how do you say", "what does", "mean in",
  ],
};

function detectSubject(question: string, selectedSubject: string): TopicMatch {
  const lower = question.toLowerCase();
  const scores: Record<string, number> = {};

  for (const [subject, keywords] of Object.entries(SUBJECT_KEYWORDS)) {
    let score = 0;
    for (const kw of keywords) {
      if (lower.includes(kw.toLowerCase())) {
        score += kw.length > 3 ? 2 : 1;
      }
    }
    scores[subject] = score;
  }

  // Boost the user-selected subject
  if (scores[selectedSubject] !== undefined) {
    scores[selectedSubject] += 3;
  }

  let bestSubject = selectedSubject;
  let bestScore = 0;
  for (const [subject, score] of Object.entries(scores)) {
    if (score > bestScore) {
      bestScore = score;
      bestSubject = subject;
    }
  }

  const topic = detectTopic(lower, bestSubject);

  return {
    subject: bestSubject,
    topic,
    confidence: Math.min(bestScore / 10, 1),
  };
}

function detectTopic(question: string, subject: string): string {
  const topicMap: Record<string, [string, string[]][]> = {
    Math: [
      ["Quadratic Equations", ["quadratic", "x^2", "x²", "ax^2", "factoring quadratic"]],
      ["Linear Equations", ["linear", "slope", "intercept", "y = mx", "straight line"]],
      ["Derivatives", ["derivative", "differentiate", "d/dx", "rate of change"]],
      ["Integrals", ["integral", "integrate", "antiderivative", "area under"]],
      ["Geometry", ["area", "volume", "perimeter", "angle", "triangle", "circle", "rectangle", "sphere", "cylinder", "cone"]],
      ["Trigonometry", ["sin", "cos", "tan", "sine", "cosine", "tangent", "trig"]],
      ["Probability", ["probability", "chance", "odds", "random", "expected value"]],
      ["Statistics", ["mean", "median", "mode", "standard deviation", "variance"]],
      ["Algebra", ["solve", "equation", "simplify", "expand", "factor", "expression"]],
      ["Arithmetic", ["add", "subtract", "multiply", "divide", "fraction", "decimal", "percent"]],
    ],
    Science: [
      ["Newton's Laws", ["newton", "force", "f=ma", "f = ma", "action reaction", "inertia"]],
      ["Energy", ["energy", "kinetic", "potential", "conservation", "work", "power", "joule"]],
      ["Circuits", ["circuit", "voltage", "current", "resistance", "ohm", "series", "parallel"]],
      ["Waves", ["wave", "frequency", "wavelength", "amplitude", "sound", "light"]],
      ["Chemical Reactions", ["reaction", "balance", "equation", "product", "reactant"]],
      ["Stoichiometry", ["mole", "molarity", "concentration", "stoichiometry"]],
      ["Acids & Bases", ["acid", "base", "ph", "neutralization", "buffer"]],
      ["Cell Biology", ["cell", "mitosis", "meiosis", "organelle", "membrane"]],
      ["Genetics", ["gene", "dna", "rna", "allele", "punnett", "heredity", "mutation"]],
      ["Ecology", ["ecosystem", "food chain", "biome", "biodiversity", "population"]],
      ["Photosynthesis", ["photosynthesis", "chlorophyll", "chloroplast", "light reaction"]],
    ],
    English: [
      ["Essay Writing", ["essay", "thesis", "introduction", "conclusion", "paragraph", "argument"]],
      ["Grammar", ["grammar", "verb", "noun", "tense", "comma", "semicolon", "clause", "sentence structure"]],
      ["Literary Devices", ["metaphor", "simile", "alliteration", "personification", "imagery", "symbolism"]],
      ["Poetry Analysis", ["poem", "poetry", "stanza", "rhyme", "meter", "sonnet", "haiku"]],
      ["Reading Comprehension", ["theme", "tone", "mood", "protagonist", "conflict", "plot"]],
    ],
    History: [
      ["World War I", ["world war i", "wwi", "ww1", "1914", "1918", "archduke", "trench"]],
      ["World War II", ["world war ii", "wwii", "ww2", "1939", "1945", "holocaust", "nazi", "pearl harbor"]],
      ["American Revolution", ["american revolution", "1776", "declaration of independence", "boston tea party"]],
      ["French Revolution", ["french revolution", "bastille", "louis xvi", "robespierre", "napoleon"]],
      ["Civil Rights", ["civil rights", "mlk", "martin luther king", "segregation", "rosa parks"]],
      ["Ancient Civilizations", ["roman", "greek", "egyptian", "mesopotamia", "ancient"]],
      ["Industrial Revolution", ["industrial revolution", "factory", "steam engine", "urbanization"]],
      ["Cold War", ["cold war", "soviet", "ussr", "communism", "berlin wall", "cuba"]],
    ],
    "Computer Science": [
      ["Sorting Algorithms", ["sort", "bubble sort", "merge sort", "quick sort", "insertion sort", "selection sort"]],
      ["Data Structures", ["array", "linked list", "stack", "queue", "tree", "graph", "hash"]],
      ["Big O Notation", ["big o", "complexity", "time complexity", "space complexity", "o(n)", "o(1)"]],
      ["Recursion", ["recursion", "recursive", "base case", "call stack"]],
      ["OOP", ["class", "object", "inheritance", "polymorphism", "encapsulation", "abstraction"]],
      ["Web Development", ["html", "css", "javascript", "web", "frontend", "backend", "api"]],
      ["Databases", ["sql", "database", "query", "table", "join", "index"]],
      ["Python Basics", ["python", "def", "print(", "import", "pip"]],
    ],
    Languages: [
      ["Spanish", ["spanish", "español", "hola", "ser", "estar"]],
      ["French", ["french", "français", "bonjour", "être", "avoir"]],
      ["German", ["german", "deutsch", "sein", "haben"]],
      ["Latin", ["latin", "amo", "veni", "vidi"]],
      ["Japanese", ["japanese", "nihongo", "kanji", "hiragana", "katakana"]],
    ],
  };

  const topics = topicMap[subject] ?? [];
  for (const [topicName, keywords] of topics) {
    for (const kw of keywords) {
      if (question.includes(kw)) {
        return topicName;
      }
    }
  }

  return "General";
}

/** Safely get a regex match group, returning fallback if undefined */
function mg(match: RegExpMatchArray, index: number, fallback = ""): string {
  return match[index] ?? fallback;
}

/* ------------------------------------------------------------------ */
/*  Math Solvers                                                       */
/* ------------------------------------------------------------------ */

function solveQuadratic(question: string): AIResponse | null {
  // Match patterns like "x^2 + 5x + 6", "2x² - 3x + 1", "solve x^2 - 9 = 0"
  const patterns = [
    /(-?\d*)x[\^²]2?\s*([+-]\s*\d*)x\s*([+-]\s*\d+)/i,
    /(-?\d*)x\^2\s*([+-]\s*\d*)x\s*([+-]\s*\d+)/i,
  ];

  let a = 0, b = 0, c = 0;
  let matched = false;

  for (const pat of patterns) {
    const match = question.replace(/\s+/g, " ").match(pat);
    if (match) {
      const m1 = mg(match, 1);
      a = m1 === "" || m1 === "+" ? 1 : m1 === "-" ? -1 : parseInt(m1);
      b = parseInt(mg(match, 2).replace(/\s/g, "")) || 0;
      c = parseInt(mg(match, 3).replace(/\s/g, "")) || 0;
      matched = true;
      break;
    }
  }

  if (!matched) return null;

  const discriminant = b * b - 4 * a * c;
  const steps: Step[] = [
    {
      number: 1,
      title: "Identify the coefficients",
      explanation: `From the equation, we identify: a = ${a}, b = ${b}, c = ${c}. This is in the standard form ax² + bx + c = 0.`,
      formula: `${a}x^2 ${b >= 0 ? "+" : ""} ${b}x ${c >= 0 ? "+" : ""} ${c} = 0`,
    },
    {
      number: 2,
      title: "Calculate the discriminant",
      explanation: `The discriminant tells us how many real solutions exist. We use D = b² - 4ac.`,
      formula: `D = (${b})^2 - 4(${a})(${c}) = ${b * b} - ${4 * a * c} = ${discriminant}`,
    },
  ];

  let solutionText: string;
  if (discriminant > 0) {
    const sqrtD = Math.sqrt(discriminant);
    const x1 = (-b + sqrtD) / (2 * a);
    const x2 = (-b - sqrtD) / (2 * a);
    steps.push({
      number: 3,
      title: "Apply the quadratic formula",
      explanation: `Since D > 0, there are two distinct real solutions.`,
      formula: `x = \\frac{-b \\pm \\sqrt{D}}{2a} = \\frac{${-b} \\pm \\sqrt{${discriminant}}}{${2 * a}}`,
    });
    steps.push({
      number: 4,
      title: "Calculate both solutions",
      explanation: `Plugging in the values, we get two answers.`,
      formula: `x_1 = ${Number.isInteger(x1) ? x1 : x1.toFixed(4)}, \\quad x_2 = ${Number.isInteger(x2) ? x2 : x2.toFixed(4)}`,
    });
    solutionText = `The solutions are **x = ${formatNum(x1)}** and **x = ${formatNum(x2)}**.`;
  } else if (discriminant === 0) {
    const x = -b / (2 * a);
    steps.push({
      number: 3,
      title: "Apply the quadratic formula",
      explanation: `Since D = 0, there is exactly one real solution (a repeated root).`,
      formula: `x = \\frac{-b}{2a} = \\frac{${-b}}{${2 * a}} = ${formatNum(x)}`,
    });
    solutionText = `There is one repeated solution: **x = ${formatNum(x)}**.`;
  } else {
    const realPart = -b / (2 * a);
    const imagPart = Math.sqrt(-discriminant) / (2 * a);
    steps.push({
      number: 3,
      title: "Apply the quadratic formula",
      explanation: `Since D < 0, the solutions are complex (imaginary) numbers.`,
      formula: `x = \\frac{${-b} \\pm \\sqrt{${discriminant}}}{${2 * a}} = ${formatNum(realPart)} \\pm ${formatNum(imagPart)}i`,
    });
    solutionText = `The solutions are complex: **x = ${formatNum(realPart)} + ${formatNum(imagPart)}i** and **x = ${formatNum(realPart)} - ${formatNum(imagPart)}i**.`;
  }

  steps.push({
    number: steps.length + 1,
    title: "Verify (optional)",
    explanation: `You can check by plugging the solutions back into the original equation. Both sides should equal zero.`,
  });

  return {
    content: `Great question! Let's solve this quadratic equation step by step.\n\n## Solving: $${a}x^2 ${b >= 0 ? "+" : ""}${b}x ${c >= 0 ? "+" : ""}${c} = 0$\n\n${solutionText}\n\nI've broken down each step below so you can follow the process. The quadratic formula is one of the most useful tools in algebra -- keep practicing and it will become second nature!`,
    steps,
    subject: "Math",
    topic: "Quadratic Equations",
  };
}

function formatNum(n: number): string {
  return Number.isInteger(n) ? n.toString() : n.toFixed(4).replace(/0+$/, "").replace(/\.$/, "");
}

function solveLinearEquation(question: string): AIResponse | null {
  // Match "solve 2x + 3 = 7" or "3x - 5 = 10"
  const match = question.match(/(-?\d*)x\s*([+-]\s*\d+)\s*=\s*(-?\d+)/);
  if (!match) return null;

  const m1 = mg(match, 1);
  const a = m1 === "" || m1 === "+" ? 1 : m1 === "-" ? -1 : parseInt(m1);
  const b = parseInt(mg(match, 2).replace(/\s/g, ""));
  const c = parseInt(mg(match, 3));

  const x = (c - b) / a;

  const steps: Step[] = [
    {
      number: 1,
      title: "Identify the equation",
      explanation: `We have ${a}x + ${b} = ${c}. Our goal is to isolate x on one side.`,
      formula: `${a}x + ${b} = ${c}`,
    },
    {
      number: 2,
      title: `Subtract ${b} from both sides`,
      explanation: `Move the constant term to the right side by subtracting ${b}.`,
      formula: `${a}x = ${c} - ${b >= 0 ? b : `(${b})`} = ${c - b}`,
    },
    {
      number: 3,
      title: `Divide both sides by ${a}`,
      explanation: `Isolate x by dividing both sides by the coefficient ${a}.`,
      formula: `x = \\frac{${c - b}}{${a}} = ${formatNum(x)}`,
    },
    {
      number: 4,
      title: "Verify the solution",
      explanation: `Plug x = ${formatNum(x)} back in: ${a}(${formatNum(x)}) + ${b} = ${a * x + b} = ${c}. It checks out!`,
    },
  ];

  return {
    content: `Let's solve this linear equation together!\n\n## Solving: $${a}x + ${b} = ${c}$\n\nThe answer is **x = ${formatNum(x)}**.\n\nFollow the steps below to see exactly how we got there. Remember, the key idea is to isolate x by doing the same operation to both sides!`,
    steps,
    subject: "Math",
    topic: "Linear Equations",
  };
}

function handleArithmetic(question: string): AIResponse | null {
  // Match basic arithmetic: "what is 25 * 4", "calculate 156 / 12", "15 + 27"
  const match = question.match(/(\d+(?:\.\d+)?)\s*([+\-*/×÷])\s*(\d+(?:\.\d+)?)/);
  if (!match) return null;

  const a = parseFloat(mg(match, 1, "0"));
  const op = mg(match, 2);
  const b = parseFloat(mg(match, 3, "0"));

  let result: number;
  let opName: string;
  let opSymbol: string;

  switch (op) {
    case "+":
      result = a + b; opName = "Addition"; opSymbol = "+"; break;
    case "-":
      result = a - b; opName = "Subtraction"; opSymbol = "-"; break;
    case "*": case "×":
      result = a * b; opName = "Multiplication"; opSymbol = "\\times"; break;
    case "/": case "÷":
      if (b === 0) {
        return {
          content: "Oops! Division by zero is undefined. You can't divide any number by zero -- it's one of the fundamental rules of mathematics. Think of it this way: if you have 10 cookies and want to divide them among 0 friends, how many does each friend get? The question doesn't make sense!\n\nTry a different divisor and I'll help you solve it.",
          subject: "Math",
          topic: "Arithmetic",
        };
      }
      result = a / b; opName = "Division"; opSymbol = "\\div"; break;
    default:
      return null;
  }

  const steps: Step[] = [
    {
      number: 1,
      title: `Set up the ${opName.toLowerCase()} problem`,
      explanation: `We need to compute ${a} ${op} ${b}.`,
      formula: `${a} ${opSymbol} ${b}`,
    },
    {
      number: 2,
      title: "Calculate the result",
      explanation: `Performing the ${opName.toLowerCase()}: ${a} ${op} ${b} = ${formatNum(result)}.`,
      formula: `${a} ${opSymbol} ${b} = ${formatNum(result)}`,
    },
  ];

  return {
    content: `Here's your ${opName.toLowerCase()} solved!\n\n$$${a} ${opSymbol} ${b} = ${formatNum(result)}$$\n\nThe answer is **${formatNum(result)}**.`,
    steps,
    subject: "Math",
    topic: "Arithmetic",
  };
}

function handleDerivative(question: string): AIResponse | null {
  const lower = question.toLowerCase();
  if (!lower.includes("derivative") && !lower.includes("differentiate") && !lower.includes("d/dx")) return null;

  // Match "derivative of x^n" patterns
  const powerMatchD = question.match(/(?:of\s+)?(\d*)x\^(\d+)/i);
  if (powerMatchD) {
    const coeffStr = mg(powerMatchD, 1);
    const coeff = coeffStr === "" ? 1 : parseInt(coeffStr);
    const power = parseInt(mg(powerMatchD, 2, "1"));
    const newCoeff = coeff * power;
    const newPower = power - 1;

    const steps: Step[] = [
      {
        number: 1,
        title: "Identify the function",
        explanation: `We have f(x) = ${coeff === 1 ? "" : coeff}x^${power}. This is a power function.`,
        formula: `f(x) = ${coeff === 1 ? "" : coeff}x^{${power}}`,
      },
      {
        number: 2,
        title: "Apply the power rule",
        explanation: `The power rule states: if f(x) = ax^n, then f'(x) = n * a * x^(n-1). Bring the exponent down as a multiplier and reduce the exponent by 1.`,
        formula: `\\frac{d}{dx}[ax^n] = n \\cdot a \\cdot x^{n-1}`,
      },
      {
        number: 3,
        title: "Calculate the derivative",
        explanation: `Multiply the coefficient ${coeff} by the exponent ${power} to get ${newCoeff}, and reduce the exponent from ${power} to ${newPower}.`,
        formula: `f'(x) = ${power} \\cdot ${coeff === 1 ? "" : coeff + " \\cdot "}x^{${power}-1} = ${newCoeff}${newPower === 0 ? "" : newPower === 1 ? "x" : `x^{${newPower}}`}`,
      },
    ];

    const resultStr = newPower === 0 ? `${newCoeff}` : newPower === 1 ? `${newCoeff}x` : `${newCoeff}x^{${newPower}}`;

    return {
      content: `Let's find this derivative using the power rule!\n\n## $\\frac{d}{dx}[${coeff === 1 ? "" : coeff}x^{${power}}] = ${resultStr}$\n\nThe power rule is one of the most fundamental rules in calculus. Once you master it, derivatives of polynomials become straightforward!`,
      steps,
      subject: "Math",
      topic: "Derivatives",
    };
  }

  // Generic derivative help
  return {
    content: `## Derivatives -- Key Rules\n\nHere are the most important derivative rules:\n\n| Rule | Function | Derivative |\n|------|----------|------------|\n| **Power Rule** | $x^n$ | $nx^{n-1}$ |\n| **Constant** | $c$ | $0$ |\n| **Sum Rule** | $f(x) + g(x)$ | $f'(x) + g'(x)$ |\n| **Product Rule** | $f(x) \\cdot g(x)$ | $f'(x)g(x) + f(x)g'(x)$ |\n| **Chain Rule** | $f(g(x))$ | $f'(g(x)) \\cdot g'(x)$ |\n| **Quotient Rule** | $\\frac{f(x)}{g(x)}$ | $\\frac{f'(x)g(x) - f(x)g'(x)}{[g(x)]^2}$ |\n\n### Common Derivatives\n- $\\frac{d}{dx}[\\sin x] = \\cos x$\n- $\\frac{d}{dx}[\\cos x] = -\\sin x$\n- $\\frac{d}{dx}[e^x] = e^x$\n- $\\frac{d}{dx}[\\ln x] = \\frac{1}{x}$\n\nFeel free to give me a specific function and I'll walk you through finding its derivative step by step!`,
    subject: "Math",
    topic: "Derivatives",
  };
}

function handleIntegral(question: string): AIResponse | null {
  const lower = question.toLowerCase();
  if (!lower.includes("integral") && !lower.includes("integrate") && !lower.includes("antiderivative")) return null;

  const powerMatchI = question.match(/(?:of\s+)?(\d*)x\^(\d+)/i);
  if (powerMatchI) {
    const coeffStrI = mg(powerMatchI, 1);
    const coeff = coeffStrI === "" ? 1 : parseInt(coeffStrI);
    const power = parseInt(mg(powerMatchI, 2, "1"));
    const newPower = power + 1;
    const newCoeff = coeff / newPower;

    const steps: Step[] = [
      {
        number: 1,
        title: "Identify the function",
        explanation: `We need to integrate f(x) = ${coeff === 1 ? "" : coeff}x^${power}.`,
        formula: `\\int ${coeff === 1 ? "" : coeff}x^{${power}} \\, dx`,
      },
      {
        number: 2,
        title: "Apply the reverse power rule",
        explanation: `The power rule for integration says: increase the exponent by 1, then divide by the new exponent.`,
        formula: `\\int x^n \\, dx = \\frac{x^{n+1}}{n+1} + C`,
      },
      {
        number: 3,
        title: "Calculate the integral",
        explanation: `The exponent goes from ${power} to ${newPower}, and we divide the coefficient ${coeff} by ${newPower}.`,
        formula: `\\int ${coeff === 1 ? "" : coeff}x^{${power}} \\, dx = \\frac{${coeff}}{${newPower}}x^{${newPower}} + C = ${Number.isInteger(newCoeff) ? newCoeff : `\\frac{${coeff}}{${newPower}}`}x^{${newPower}} + C`,
      },
      {
        number: 4,
        title: "Don't forget the constant!",
        explanation: `Always add + C (the constant of integration) for indefinite integrals. This represents any constant that would vanish when differentiating.`,
      },
    ];

    const coeffStr = Number.isInteger(newCoeff) ? `${newCoeff}` : `\\frac{${coeff}}{${newPower}}`;

    return {
      content: `Let's integrate this step by step!\n\n## $\\int ${coeff === 1 ? "" : coeff}x^{${power}} \\, dx = ${coeffStr}x^{${newPower}} + C$\n\nIntegration is the reverse of differentiation. You can always check your answer by taking the derivative of the result -- it should give you back the original function!`,
      steps,
      subject: "Math",
      topic: "Integrals",
    };
  }

  return {
    content: `## Integration -- Key Rules\n\nHere are the essential integration formulas:\n\n| Function | Integral |\n|----------|----------|\n| $x^n$ | $\\frac{x^{n+1}}{n+1} + C$ (for $n \\neq -1$) |\n| $\\frac{1}{x}$ | $\\ln|x| + C$ |\n| $e^x$ | $e^x + C$ |\n| $\\sin x$ | $-\\cos x + C$ |\n| $\\cos x$ | $\\sin x + C$ |\n| $\\sec^2 x$ | $\\tan x + C$ |\n\n### Key Techniques\n1. **u-substitution** -- for compositions of functions\n2. **Integration by parts** -- $\\int u \\, dv = uv - \\int v \\, du$\n3. **Partial fractions** -- for rational functions\n\nGive me a specific function and I'll show you the step-by-step integration!`,
    subject: "Math",
    topic: "Integrals",
  };
}

function handleGeometry(question: string): AIResponse | null {
  const lower = question.toLowerCase();

  // Area of circle
  if ((lower.includes("area") && lower.includes("circle")) || lower.includes("area of a circle")) {
    const radiusMatch = question.match(/radius\s*(?:=|is|of)?\s*(\d+(?:\.\d+)?)/i);
    if (radiusMatch) {
      const r = parseFloat(mg(radiusMatch, 1, "0"));
      const area = Math.PI * r * r;
      return {
        content: `## Area of a Circle\n\nWith radius **r = ${r}**, the area is:\n\n$$A = \\pi r^2 = \\pi \\times ${r}^2 = ${formatNum(area)}$$\n\nThe answer is approximately **${area.toFixed(2)} square units**.`,
        steps: [
          { number: 1, title: "Recall the formula", explanation: "The area of a circle is A = pi * r^2.", formula: "A = \\pi r^2" },
          { number: 2, title: "Substitute the radius", explanation: `Plug in r = ${r}.`, formula: `A = \\pi \\times (${r})^2 = \\pi \\times ${r * r}` },
          { number: 3, title: "Calculate", explanation: `Multiply by pi to get the final answer.`, formula: `A = ${area.toFixed(4)}` },
        ],
        subject: "Math",
        topic: "Geometry",
      };
    }
  }

  // Area of triangle
  if (lower.includes("area") && lower.includes("triangle")) {
    const dims = question.match(/base\s*(?:=|is)?\s*(\d+(?:\.\d+)?)\s*(?:and|,)?\s*height\s*(?:=|is)?\s*(\d+(?:\.\d+)?)/i);
    if (dims) {
      const base = parseFloat(mg(dims, 1, "0"));
      const height = parseFloat(mg(dims, 2, "0"));
      const area = 0.5 * base * height;
      return {
        content: `## Area of a Triangle\n\nWith base **${base}** and height **${height}**:\n\n$$A = \\frac{1}{2} \\times b \\times h = \\frac{1}{2} \\times ${base} \\times ${height} = ${formatNum(area)}$$\n\nThe area is **${formatNum(area)} square units**.`,
        steps: [
          { number: 1, title: "Recall the formula", explanation: "Area = (1/2) * base * height.", formula: "A = \\frac{1}{2}bh" },
          { number: 2, title: "Substitute values", explanation: `Base = ${base}, Height = ${height}.`, formula: `A = \\frac{1}{2} \\times ${base} \\times ${height}` },
          { number: 3, title: "Calculate", explanation: `Multiply to find the area.`, formula: `A = ${formatNum(area)}` },
        ],
        subject: "Math",
        topic: "Geometry",
      };
    }
  }

  // Pythagorean theorem
  if (lower.includes("pythagorean") || lower.includes("hypotenuse")) {
    const sides = question.match(/(\d+(?:\.\d+)?)\s*(?:and|,)\s*(\d+(?:\.\d+)?)/);
    if (sides) {
      const a = parseFloat(mg(sides, 1, "0"));
      const b = parseFloat(mg(sides, 2, "0"));
      const c = Math.sqrt(a * a + b * b);
      return {
        content: `## Pythagorean Theorem\n\nWith sides **a = ${a}** and **b = ${b}**:\n\n$$c = \\sqrt{a^2 + b^2} = \\sqrt{${a}^2 + ${b}^2} = \\sqrt{${a * a + b * b}} = ${formatNum(c)}$$\n\nThe hypotenuse is approximately **${c.toFixed(4)}**.`,
        steps: [
          { number: 1, title: "Recall the Pythagorean Theorem", explanation: "For a right triangle: a^2 + b^2 = c^2.", formula: "a^2 + b^2 = c^2" },
          { number: 2, title: "Square each side", explanation: `Calculate a^2 and b^2.`, formula: `${a}^2 + ${b}^2 = ${a * a} + ${b * b} = ${a * a + b * b}` },
          { number: 3, title: "Take the square root", explanation: `Find c by taking the square root of the sum.`, formula: `c = \\sqrt{${a * a + b * b}} = ${c.toFixed(4)}` },
        ],
        subject: "Math",
        topic: "Geometry",
      };
    }
  }

  return null;
}

/* ------------------------------------------------------------------ */
/*  Science Handlers                                                   */
/* ------------------------------------------------------------------ */

function handlePhysics(question: string): AIResponse | null {
  const lower = question.toLowerCase();

  // F = ma
  if ((lower.includes("force") && (lower.includes("mass") || lower.includes("acceleration"))) || lower.includes("f=ma") || lower.includes("f = ma") || lower.includes("newton's second")) {
    const massMatch = question.match(/mass\s*(?:=|is|of)?\s*(\d+(?:\.\d+)?)\s*(?:kg)?/i);
    const accelMatch = question.match(/acceleration\s*(?:=|is|of)?\s*(\d+(?:\.\d+)?)\s*(?:m\/s)?/i);

    if (massMatch && accelMatch) {
      const m = parseFloat(mg(massMatch, 1, "0"));
      const a = parseFloat(mg(accelMatch, 1, "0"));
      const F = m * a;
      return {
        content: `## Newton's Second Law: F = ma\n\nWith mass **${m} kg** and acceleration **${a} m/s²**:\n\n$$F = ma = ${m} \\times ${a} = ${formatNum(F)} \\text{ N}$$\n\nThe force is **${formatNum(F)} Newtons**.`,
        steps: [
          { number: 1, title: "Identify the law", explanation: "Newton's Second Law: Force equals mass times acceleration.", formula: "F = ma" },
          { number: 2, title: "Plug in values", explanation: `Mass m = ${m} kg, Acceleration a = ${a} m/s².`, formula: `F = ${m} \\times ${a}` },
          { number: 3, title: "Calculate", explanation: `Multiply to find force in Newtons.`, formula: `F = ${formatNum(F)} \\text{ N}` },
        ],
        subject: "Science",
        topic: "Newton's Laws",
      };
    }

    return {
      content: `## Newton's Second Law of Motion\n\n$$F = ma$$\n\nWhere:\n- **F** = Force (in Newtons, N)\n- **m** = Mass (in kilograms, kg)\n- **a** = Acceleration (in m/s²)\n\n### Key Points\n1. Force and acceleration are in the **same direction**\n2. If F = 0, then a = 0 (object stays at rest or moves at constant velocity)\n3. Greater mass requires greater force for the same acceleration\n\n### Example\nA 5 kg object accelerating at 3 m/s²:\n$$F = 5 \\times 3 = 15 \\text{ N}$$\n\nTry giving me specific values and I'll calculate the force for you!`,
      subject: "Science",
      topic: "Newton's Laws",
    };
  }

  // Ohm's Law
  if (lower.includes("ohm") || (lower.includes("voltage") && lower.includes("current")) || (lower.includes("voltage") && lower.includes("resistance"))) {
    return {
      content: `## Ohm's Law\n\n$$V = IR$$\n\nWhere:\n- **V** = Voltage (Volts, V)\n- **I** = Current (Amperes, A)\n- **R** = Resistance (Ohms, $\\Omega$)\n\n### The Three Forms\n| Find | Formula |\n|------|---------|\n| Voltage | $V = IR$ |\n| Current | $I = \\frac{V}{R}$ |\n| Resistance | $R = \\frac{V}{I}$ |\n\n### Memory Tip\nThink of the "VIR" triangle: cover what you want to find, and the remaining two letters show you the formula!\n\nGive me specific values and I'll solve the circuit problem for you!`,
      subject: "Science",
      topic: "Circuits",
    };
  }

  // Energy
  if (lower.includes("kinetic energy") || lower.includes("potential energy")) {
    return {
      content: `## Energy in Physics\n\n### Kinetic Energy (energy of motion)\n$$KE = \\frac{1}{2}mv^2$$\n\nWhere m = mass (kg) and v = velocity (m/s)\n\n### Potential Energy (gravitational)\n$$PE = mgh$$\n\nWhere m = mass (kg), g = 9.8 m/s² (gravity), h = height (m)\n\n### Conservation of Energy\n$$KE_i + PE_i = KE_f + PE_f$$\n\nEnergy cannot be created or destroyed -- it only transforms from one form to another. At the top of a hill, you have maximum PE. At the bottom, maximum KE!\n\nGive me specific values and I'll calculate the energy for you.`,
      subject: "Science",
      topic: "Energy",
    };
  }

  return null;
}

function handleChemistry(question: string): AIResponse | null {
  const lower = question.toLowerCase();

  if (lower.includes("balance") && (lower.includes("equation") || lower.includes("reaction"))) {
    return {
      content: `## Balancing Chemical Equations\n\nHere's a systematic approach:\n\n### Steps to Balance\n1. **Write** the unbalanced equation\n2. **Count** atoms of each element on both sides\n3. **Add coefficients** (start with the most complex molecule)\n4. **Check** that all elements are balanced\n5. **Verify** coefficients are the smallest whole numbers\n\n### Example: Combustion of Methane\n**Unbalanced:** $CH_4 + O_2 \\rightarrow CO_2 + H_2O$\n\n| Step | Equation | Reason |\n|------|----------|--------|\n| 1 | $CH_4 + O_2 \\rightarrow CO_2 + H_2O$ | Start |\n| 2 | $CH_4 + O_2 \\rightarrow CO_2 + 2H_2O$ | Balance H: 4 on each side |\n| 3 | $CH_4 + 2O_2 \\rightarrow CO_2 + 2H_2O$ | Balance O: 4 on each side |\n\n**Balanced:** $CH_4 + 2O_2 \\rightarrow CO_2 + 2H_2O$\n\n### Tip\nBalance metals first, then non-metals, and save oxygen and hydrogen for last!\n\nShare your specific equation and I'll walk you through balancing it.`,
      subject: "Science",
      topic: "Chemical Reactions",
    };
  }

  if (lower.includes("periodic table") || lower.includes("element")) {
    return {
      content: `## The Periodic Table\n\n### Organization\n- **Rows (Periods)**: 7 periods, elements get heavier going down\n- **Columns (Groups)**: 18 groups, elements in same group have similar properties\n\n### Key Groups\n| Group | Name | Properties | Examples |\n|-------|------|------------|----------|\n| 1 | Alkali Metals | Very reactive, soft, +1 charge | Li, Na, K |\n| 2 | Alkaline Earth | Reactive, +2 charge | Be, Mg, Ca |\n| 17 | Halogens | Very reactive non-metals, -1 charge | F, Cl, Br |\n| 18 | Noble Gases | Unreactive, full outer shell | He, Ne, Ar |\n\n### Reading an Element Box\n- **Atomic Number** (top) = number of protons\n- **Symbol** (center) = 1-2 letter abbreviation\n- **Atomic Mass** (bottom) = average mass\n\n### Trends\n- **Electronegativity** increases going right and up\n- **Atomic radius** increases going left and down\n- **Ionization energy** increases going right and up\n\nAsk me about a specific element and I'll tell you all about it!`,
      subject: "Science",
      topic: "Periodic Table",
    };
  }

  if (lower.includes("mole") || lower.includes("molarity") || lower.includes("avogadro")) {
    return {
      content: `## The Mole Concept\n\n### What is a Mole?\nA mole is a counting unit: **1 mole = 6.022 × 10²³ particles** (Avogadro's number)\n\n### Key Formulas\n\n$$n = \\frac{m}{M}$$\n\nWhere: n = moles, m = mass (g), M = molar mass (g/mol)\n\n$$\\text{Molarity} = \\frac{\\text{moles of solute}}{\\text{liters of solution}} = \\frac{n}{V}$$\n\n### Example\nHow many moles in 36g of water (H₂O)?\n- Molar mass of H₂O = 2(1) + 16 = 18 g/mol\n- n = 36 / 18 = **2 moles**\n- That's 2 × 6.022 × 10²³ = **1.204 × 10²⁴ molecules!**\n\nGive me a specific problem and I'll work through it with you!`,
      subject: "Science",
      topic: "Stoichiometry",
    };
  }

  return null;
}

function handleBiology(question: string): AIResponse | null {
  const lower = question.toLowerCase();

  if (lower.includes("photosynthesis")) {
    return {
      content: `## Photosynthesis\n\n### Overall Equation\n$$6CO_2 + 6H_2O \\xrightarrow{\\text{light}} C_6H_{12}O_6 + 6O_2$$\n\n### The Two Stages\n\n**1. Light-Dependent Reactions** (in thylakoid membranes)\n- Water is split (photolysis): $2H_2O \\rightarrow 4H^+ + 4e^- + O_2$\n- Light energy is captured by chlorophyll\n- ATP and NADPH are produced\n- Oxygen is released as a byproduct\n\n**2. Calvin Cycle / Light-Independent Reactions** (in stroma)\n- CO₂ is fixed by RuBisCO enzyme\n- Uses ATP and NADPH from stage 1\n- Produces G3P (glyceraldehyde 3-phosphate)\n- G3P is used to build glucose\n\n### Key Factors Affecting Rate\n- Light intensity\n- CO₂ concentration\n- Temperature\n- Water availability\n\nPhotosynthesis is the foundation of almost all life on Earth -- it converts light energy into chemical energy that feeds entire ecosystems!`,
      subject: "Science",
      topic: "Photosynthesis",
    };
  }

  if (lower.includes("mitosis") || lower.includes("meiosis") || lower.includes("cell division")) {
    return {
      content: `## Cell Division\n\n### Mitosis (body cells)\nProduces **2 identical** daughter cells\n\n| Phase | What Happens |\n|-------|--------------|\n| **Prophase** | Chromosomes condense, spindle forms |\n| **Metaphase** | Chromosomes line up at the middle |\n| **Anaphase** | Sister chromatids pull apart |\n| **Telophase** | Nuclear envelopes reform |\n| **Cytokinesis** | Cell membrane divides the cell |\n\n### Meiosis (sex cells / gametes)\nProduces **4 unique** daughter cells with half the chromosomes\n\n- **Meiosis I**: Homologous pairs separate (crossing over occurs!)\n- **Meiosis II**: Sister chromatids separate (like mitosis)\n\n### Key Differences\n| Feature | Mitosis | Meiosis |\n|---------|---------|--------|\n| Daughter cells | 2 | 4 |\n| Chromosome # | Same (2n) | Half (n) |\n| Genetic variation | No | Yes |\n| Purpose | Growth/repair | Gamete production |\n\n**Memory Tip**: "Mitosis Makes Two" (identical), "Meiosis Makes... gametes!"`,
      subject: "Science",
      topic: "Cell Biology",
    };
  }

  if (lower.includes("punnett") || lower.includes("genetics") || lower.includes("allele") || lower.includes("genotype") || lower.includes("phenotype")) {
    return {
      content: `## Genetics & Punnett Squares\n\n### Key Terms\n- **Gene**: A segment of DNA that codes for a trait\n- **Allele**: A version of a gene (e.g., B for brown, b for blue eyes)\n- **Dominant** (uppercase): Shows even with one copy (B)\n- **Recessive** (lowercase): Only shows with two copies (bb)\n- **Genotype**: The alleles you have (BB, Bb, bb)\n- **Phenotype**: What you look like (brown eyes, blue eyes)\n\n### Punnett Square Example\nCross: Bb × Bb (both heterozygous)\n\n|  | **B** | **b** |\n|--|-------|-------|\n| **B** | BB | Bb |\n| **b** | Bb | bb |\n\n**Results**:\n- **Genotype ratio**: 1 BB : 2 Bb : 1 bb\n- **Phenotype ratio**: 3 dominant : 1 recessive (75% : 25%)\n\nGive me specific alleles and I'll draw the Punnett square for you!`,
      subject: "Science",
      topic: "Genetics",
    };
  }

  return null;
}

/* ------------------------------------------------------------------ */
/*  English Handler                                                    */
/* ------------------------------------------------------------------ */

function handleEnglish(question: string): AIResponse | null {
  const lower = question.toLowerCase();

  if (lower.includes("essay") || lower.includes("write an essay") || lower.includes("essay structure") || lower.includes("thesis")) {
    return {
      content: `## Essay Writing Guide\n\n### The 5-Paragraph Essay Structure\n\n**1. Introduction**\n- Start with a **hook** (question, quote, surprising fact, or anecdote)\n- Provide **background context** (2-3 sentences)\n- End with your **thesis statement** (your main argument)\n\n**2-4. Body Paragraphs** (one for each main point)\n- **Topic sentence**: States the main point of the paragraph\n- **Evidence**: Facts, quotes, examples, or data\n- **Analysis**: Explain HOW the evidence supports your thesis\n- **Transition**: Connect to the next paragraph\n\n**5. Conclusion**\n- Restate thesis in new words\n- Summarize key points\n- End with a thought-provoking final statement\n\n### Thesis Statement Formula\n**[Topic]** + **[Your Position]** + **[Because Reasons 1, 2, 3]**\n\nExample: "Social media is harmful to teenagers because it increases anxiety, reduces face-to-face communication, and creates unrealistic expectations."\n\n### Pro Tips\n- Use strong verbs (avoid "is," "was," "has")\n- Vary sentence length for rhythm\n- Always proofread for grammar and spelling!\n\nWant me to help you outline a specific essay topic?`,
      subject: "English",
      topic: "Essay Writing",
    };
  }

  if (lower.includes("literary device") || lower.includes("metaphor") || lower.includes("simile") || lower.includes("personification") || lower.includes("alliteration")) {
    return {
      content: `## Literary Devices\n\nMastering these will level up your reading and writing!\n\n### Figurative Language\n| Device | Definition | Example |\n|--------|------------|--------|\n| **Simile** | Comparison using "like" or "as" | "Her smile was like sunshine" |\n| **Metaphor** | Direct comparison (X is Y) | "Time is money" |\n| **Personification** | Giving human traits to non-human things | "The wind whispered through the trees" |\n| **Hyperbole** | Extreme exaggeration | "I've told you a million times" |\n| **Onomatopoeia** | Words that sound like what they mean | "buzz," "crash," "sizzle" |\n\n### Sound Devices\n| Device | Definition | Example |\n|--------|------------|--------|\n| **Alliteration** | Same consonant sound at start | "Peter Piper picked..." |\n| **Assonance** | Repeated vowel sounds | "The rain in Spain" |\n| **Consonance** | Repeated consonant sounds | "Pitter patter" |\n\n### Narrative Devices\n| Device | Definition | Example |\n|--------|------------|--------|\n| **Foreshadowing** | Hints at future events | Dark clouds before a tragedy |\n| **Irony** | Opposite of what's expected | A fire station burning down |\n| **Symbolism** | Object represents an idea | A dove symbolizing peace |\n| **Imagery** | Vivid sensory descriptions | "The warm, golden light..." |\n\nWant me to help you identify devices in a specific passage?`,
      subject: "English",
      topic: "Literary Devices",
    };
  }

  if (lower.includes("grammar") || lower.includes("comma") || lower.includes("semicolon") || lower.includes("tense") || lower.includes("sentence")) {
    return {
      content: `## Grammar Essentials\n\n### Common Comma Rules\n1. **Lists**: "I bought apples, bananas, and grapes."\n2. **Before conjunctions** (FANBOYS): "I studied hard, but the test was difficult."\n3. **After introductory elements**: "However, the results were surprising."\n4. **Around non-essential info**: "My dog, a golden retriever, loves swimming."\n\n### Semicolon vs. Comma\n- **Semicolon**: Joins two complete, related sentences\n  - "I love reading; my sister prefers movies."\n- **Comma + conjunction**: Also joins complete sentences\n  - "I love reading, but my sister prefers movies."\n\n### Common Mistakes to Avoid\n- **Their/There/They're**: possession / location / "they are"\n- **Its/It's**: possession / "it is"\n- **Your/You're**: possession / "you are"\n- **Affect/Effect**: verb (to influence) / noun (result)\n- **Then/Than**: time sequence / comparison\n\n### Active vs. Passive Voice\n- **Active** (preferred): "The dog chased the cat."\n- **Passive**: "The cat was chased by the dog."\n\nUse active voice for clearer, stronger writing!`,
      subject: "English",
      topic: "Grammar",
    };
  }

  return null;
}

/* ------------------------------------------------------------------ */
/*  History Handler                                                    */
/* ------------------------------------------------------------------ */

function handleHistory(question: string): AIResponse | null {
  const lower = question.toLowerCase();

  if (lower.includes("world war") && (lower.includes("1") || lower.includes("i") || lower.includes("first"))) {
    return {
      content: `## World War I (1914-1918)\n\n### Causes (M.A.I.N.)\n- **M**ilitarism: Arms race between European powers\n- **A**lliances: Complex web of treaties pulled nations into war\n- **I**mperialism: Competition for colonies and resources\n- **N**ationalism: Intense pride and rivalry between nations\n\n**Spark**: Assassination of Archduke Franz Ferdinand of Austria-Hungary (June 28, 1914)\n\n### Key Alliances\n| Allied Powers | Central Powers |\n|---------------|----------------|\n| Britain | Germany |\n| France | Austria-Hungary |\n| Russia | Ottoman Empire |\n| USA (1917) | Bulgaria |\n\n### Major Events\n1. **1914**: War begins, trench warfare develops on Western Front\n2. **1915**: Gallipoli Campaign, Italy joins Allies\n3. **1916**: Battle of the Somme, Battle of Verdun\n4. **1917**: US enters war, Russian Revolution\n5. **1918**: Armistice (November 11)\n\n### Aftermath\n- **Treaty of Versailles** (1919) punished Germany\n- ~17 million dead, ~20 million wounded\n- Collapse of 4 empires (Russian, Ottoman, Austro-Hungarian, German)\n- Seeds planted for World War II\n\nWant to know more about any specific aspect?`,
      subject: "History",
      topic: "World War I",
    };
  }

  if (lower.includes("world war") && (lower.includes("2") || lower.includes("ii") || lower.includes("second"))) {
    return {
      content: `## World War II (1939-1945)\n\n### Causes\n- Treaty of Versailles left Germany humiliated and economically devastated\n- Rise of fascism (Hitler in Germany, Mussolini in Italy)\n- Appeasement policy failed to stop Hitler's expansion\n- Japan's imperial ambitions in Asia-Pacific\n\n### Key Events Timeline\n| Year | Event |\n|------|-------|\n| 1939 | Germany invades Poland; war begins |\n| 1940 | Fall of France; Battle of Britain |\n| 1941 | Germany invades USSR; Japan attacks Pearl Harbor; US enters war |\n| 1942 | Battle of Stalingrad; Battle of Midway |\n| 1943 | Allies invade Italy |\n| 1944 | D-Day (June 6) -- Allied invasion of Normandy |\n| 1945 | Hitler's suicide; V-E Day (May 8); Atomic bombs on Hiroshima & Nagasaki; V-J Day (Aug 15) |\n\n### Aftermath\n- ~70-85 million dead (deadliest conflict in human history)\n- United Nations established (1945)\n- Cold War begins between US and USSR\n- Decolonization movements accelerate\n- Nuremberg Trials hold Nazi leaders accountable\n\nAsk me about any specific battle, event, or aspect of WWII!`,
      subject: "History",
      topic: "World War II",
    };
  }

  if (lower.includes("civil rights") || lower.includes("mlk") || lower.includes("martin luther king") || lower.includes("segregation")) {
    return {
      content: `## The Civil Rights Movement (1954-1968)\n\n### Background\n- After the Civil War, the 13th, 14th, and 15th Amendments promised equality\n- But "Jim Crow" laws enforced racial segregation in the South\n- **Plessy v. Ferguson** (1896) upheld "separate but equal"\n\n### Key Events\n| Year | Event | Significance |\n|------|-------|-------------|\n| 1954 | Brown v. Board of Education | Supreme Court rules school segregation unconstitutional |\n| 1955 | Montgomery Bus Boycott | Rosa Parks' arrest sparks 381-day boycott |\n| 1957 | Little Rock Nine | Federal troops escort Black students into school |\n| 1960 | Greensboro Sit-Ins | Students protest segregated lunch counters |\n| 1963 | March on Washington | MLK delivers "I Have a Dream" speech |\n| 1964 | Civil Rights Act | Outlaws discrimination based on race, color, religion, sex |\n| 1965 | Voting Rights Act | Prohibits racial discrimination in voting |\n| 1968 | MLK assassinated | April 4 in Memphis, Tennessee |\n\n### Key Figures\n- **Martin Luther King Jr.** -- Nonviolent resistance, SCLC leader\n- **Rosa Parks** -- "Mother of the Civil Rights Movement"\n- **Malcolm X** -- Advocated Black empowerment\n- **John Lewis** -- Freedom Rider, later U.S. Congressman\n\nThe movement transformed America and inspired civil rights struggles worldwide.`,
      subject: "History",
      topic: "Civil Rights",
    };
  }

  if (lower.includes("american revolution") || lower.includes("1776") || lower.includes("declaration of independence")) {
    return {
      content: `## The American Revolution (1765-1783)\n\n### Causes\n- **Taxation without representation** (Stamp Act, Tea Act, Townshend Acts)\n- British troops quartered in colonial homes\n- Boston Massacre (1770) inflamed tensions\n- Boston Tea Party (1773) protested tea taxes\n\n### Key Events\n| Year | Event |\n|------|-------|\n| 1775 | Battles of Lexington & Concord ("shot heard round the world") |\n| 1776 | Declaration of Independence (July 4) |\n| 1777 | Battle of Saratoga (turning point, France joins) |\n| 1778 | France formally allies with the colonies |\n| 1781 | Battle of Yorktown (decisive victory) |\n| 1783 | Treaty of Paris (Britain recognizes independence) |\n\n### Key Figures\n- **George Washington** -- Commander-in-Chief, 1st President\n- **Thomas Jefferson** -- Wrote the Declaration of Independence\n- **Benjamin Franklin** -- Diplomat who secured French alliance\n- **John Adams** -- Advocate for independence, 2nd President\n\n### Legacy\nThe Revolution established the first modern democratic republic and inspired revolutionary movements around the world, from France to Latin America.`,
      subject: "History",
      topic: "American Revolution",
    };
  }

  return null;
}

/* ------------------------------------------------------------------ */
/*  CS Handler                                                         */
/* ------------------------------------------------------------------ */

function handleCS(question: string): AIResponse | null {
  const lower = question.toLowerCase();

  if (lower.includes("big o") || lower.includes("time complexity") || lower.includes("space complexity")) {
    return {
      content: `## Big O Notation\n\nBig O describes how an algorithm's performance scales with input size.\n\n### Common Complexities (fastest to slowest)\n\n| Notation | Name | Example |\n|----------|------|---------|\n| O(1) | Constant | Array access by index |\n| O(log n) | Logarithmic | Binary search |\n| O(n) | Linear | Simple loop through array |\n| O(n log n) | Linearithmic | Merge sort, Quick sort (avg) |\n| O(n²) | Quadratic | Nested loops, Bubble sort |\n| O(2ⁿ) | Exponential | Recursive Fibonacci |\n| O(n!) | Factorial | Permutations |\n\n### How to Determine Big O\n1. **Single loop** over n elements = O(n)\n2. **Nested loops** (both over n) = O(n²)\n3. **Halving** the input each step = O(log n)\n4. **Drop constants**: O(2n) becomes O(n)\n5. **Keep the dominant term**: O(n² + n) becomes O(n²)\n\n### Example\n\`\`\`python\n# O(n) - linear time\nfor item in array:\n    print(item)\n\n# O(n^2) - quadratic time\nfor i in array:\n    for j in array:\n        print(i, j)\n\n# O(log n) - logarithmic\nwhile n > 1:\n    n = n // 2\n\`\`\`\n\nWant me to analyze the complexity of a specific algorithm?`,
      subject: "Computer Science",
      topic: "Big O Notation",
    };
  }

  if (lower.includes("sort") && (lower.includes("bubble") || lower.includes("merge") || lower.includes("quick") || lower.includes("insertion") || lower.includes("selection") || lower.includes("algorithm"))) {
    return {
      content: `## Sorting Algorithms Comparison\n\n### At a Glance\n| Algorithm | Best | Average | Worst | Space | Stable? |\n|-----------|------|---------|-------|-------|---------|\n| Bubble Sort | O(n) | O(n²) | O(n²) | O(1) | Yes |\n| Selection Sort | O(n²) | O(n²) | O(n²) | O(1) | No |\n| Insertion Sort | O(n) | O(n²) | O(n²) | O(1) | Yes |\n| Merge Sort | O(n log n) | O(n log n) | O(n log n) | O(n) | Yes |\n| Quick Sort | O(n log n) | O(n log n) | O(n²) | O(log n) | No |\n\n### Bubble Sort (simplest)\n\`\`\`python\ndef bubble_sort(arr):\n    n = len(arr)\n    for i in range(n):\n        for j in range(n - i - 1):\n            if arr[j] > arr[j + 1]:\n                arr[j], arr[j + 1] = arr[j + 1], arr[j]\n    return arr\n\`\`\`\n\n### Merge Sort (efficient, divide & conquer)\n\`\`\`python\ndef merge_sort(arr):\n    if len(arr) <= 1:\n        return arr\n    mid = len(arr) // 2\n    left = merge_sort(arr[:mid])\n    right = merge_sort(arr[mid:])\n    return merge(left, right)\n\ndef merge(left, right):\n    result = []\n    i = j = 0\n    while i < len(left) and j < len(right):\n        if left[i] <= right[j]:\n            result.append(left[i])\n            i += 1\n        else:\n            result.append(right[j])\n            j += 1\n    result.extend(left[i:])\n    result.extend(right[j:])\n    return result\n\`\`\`\n\n### When to Use What?\n- **Small data**: Insertion sort (fast for nearly-sorted data)\n- **General purpose**: Merge sort (guaranteed O(n log n))\n- **In-place needed**: Quick sort (average case O(n log n))\n\nWant me to trace through a specific sort with your own numbers?`,
      subject: "Computer Science",
      topic: "Sorting Algorithms",
    };
  }

  if (lower.includes("data structure") || lower.includes("array") || lower.includes("linked list") || lower.includes("stack") || lower.includes("queue") || lower.includes("hash")) {
    return {
      content: `## Common Data Structures\n\n### Overview\n| Structure | Access | Search | Insert | Delete | Use Case |\n|-----------|--------|--------|--------|--------|-----------|\n| **Array** | O(1) | O(n) | O(n) | O(n) | Random access |\n| **Linked List** | O(n) | O(n) | O(1) | O(1) | Frequent insert/delete |\n| **Stack** | O(n) | O(n) | O(1) | O(1) | LIFO (undo, parsing) |\n| **Queue** | O(n) | O(n) | O(1) | O(1) | FIFO (scheduling) |\n| **Hash Table** | - | O(1)* | O(1)* | O(1)* | Fast lookup |\n| **Binary Tree** | O(log n) | O(log n) | O(log n) | O(log n) | Sorted data |\n\n*Average case\n\n### Stack (LIFO - Last In, First Out)\n\`\`\`python\nstack = []\nstack.append(1)   # push\nstack.append(2)   # push\ntop = stack.pop() # pop -> 2\n\`\`\`\n\n### Queue (FIFO - First In, First Out)\n\`\`\`python\nfrom collections import deque\nqueue = deque()\nqueue.append(1)       # enqueue\nqueue.append(2)       # enqueue\nfront = queue.popleft() # dequeue -> 1\n\`\`\`\n\n### Hash Table (Dictionary)\n\`\`\`python\nphone_book = {}\nphone_book["Alice"] = "555-0123"  # O(1) insert\nprint(phone_book["Alice"])         # O(1) lookup\n\`\`\`\n\nWant a deep dive into any specific data structure?`,
      subject: "Computer Science",
      topic: "Data Structures",
    };
  }

  if (lower.includes("recursion") || lower.includes("recursive")) {
    return {
      content: `## Recursion\n\nA function that calls itself to solve smaller subproblems.\n\n### The Two Essential Parts\n1. **Base case**: When to stop (prevents infinite recursion)\n2. **Recursive case**: Break the problem into smaller pieces\n\n### Classic Example: Factorial\n\`\`\`python\ndef factorial(n):\n    # Base case\n    if n <= 1:\n        return 1\n    # Recursive case\n    return n * factorial(n - 1)\n\n# factorial(5) = 5 * 4 * 3 * 2 * 1 = 120\n\`\`\`\n\n### How It Works (Call Stack)\n\`\`\`\nfactorial(5)\n  -> 5 * factorial(4)\n    -> 4 * factorial(3)\n      -> 3 * factorial(2)\n        -> 2 * factorial(1)\n          -> 1  (base case!)\n        -> 2 * 1 = 2\n      -> 3 * 2 = 6\n    -> 4 * 6 = 24\n  -> 5 * 24 = 120\n\`\`\`\n\n### Fibonacci (another classic)\n\`\`\`python\ndef fibonacci(n):\n    if n <= 1:\n        return n\n    return fibonacci(n - 1) + fibonacci(n - 2)\n\`\`\`\n\n### Tips\n- Always define a base case first\n- Each recursive call must move toward the base case\n- Think about what one "step" of the problem looks like\n- If stuck, solve it iteratively first, then convert\n\nWant to practice with a specific recursive problem?`,
      subject: "Computer Science",
      topic: "Recursion",
    };
  }

  return null;
}

/* ------------------------------------------------------------------ */
/*  Languages Handler                                                  */
/* ------------------------------------------------------------------ */

function handleLanguages(question: string): AIResponse | null {
  const lower = question.toLowerCase();

  if (lower.includes("spanish") || lower.includes("español")) {
    if (lower.includes("conjugat")) {
      return {
        content: `## Spanish Verb Conjugation\n\n### Present Tense Regular Verbs\n\n#### -AR verbs (hablar = to speak)\n| Pronoun | Conjugation |\n|---------|-------------|\n| Yo | habl**o** |\n| Tu | habl**as** |\n| El/Ella/Ud. | habl**a** |\n| Nosotros | habl**amos** |\n| Ellos/Uds. | habl**an** |\n\n#### -ER verbs (comer = to eat)\n| Pronoun | Conjugation |\n|---------|-------------|\n| Yo | com**o** |\n| Tu | com**es** |\n| El/Ella/Ud. | com**e** |\n| Nosotros | com**emos** |\n| Ellos/Uds. | com**en** |\n\n#### -IR verbs (vivir = to live)\n| Pronoun | Conjugation |\n|---------|-------------|\n| Yo | viv**o** |\n| Tu | viv**es** |\n| El/Ella/Ud. | viv**e** |\n| Nosotros | viv**imos** |\n| Ellos/Uds. | viv**en** |\n\n### Common Irregular Verbs\n- **Ser** (to be): soy, eres, es, somos, son\n- **Estar** (to be): estoy, estas, esta, estamos, estan\n- **Ir** (to go): voy, vas, va, vamos, van\n- **Tener** (to have): tengo, tienes, tiene, tenemos, tienen\n\nWant me to conjugate a specific verb?`,
        subject: "Languages",
        topic: "Spanish",
      };
    }

    return {
      content: `## Spanish Basics\n\n### Essential Phrases\n| Spanish | English |\n|---------|--------|\n| Hola | Hello |\n| Buenos dias | Good morning |\n| Buenas tardes | Good afternoon |\n| Buenas noches | Good night |\n| Por favor | Please |\n| Gracias | Thank you |\n| De nada | You're welcome |\n| Lo siento | I'm sorry |\n| No entiendo | I don't understand |\n| Habla ingles? | Do you speak English? |\n\n### Key Grammar Rules\n1. **Nouns have gender**: el libro (m), la mesa (f)\n2. **Adjectives agree** with nouns: libro rojo, mesa roja\n3. **Adjectives usually follow** the noun (opposite of English)\n4. **Two verbs for "to be"**: ser (permanent) vs estar (temporary)\n\n### Numbers 1-10\nuno, dos, tres, cuatro, cinco, seis, siete, ocho, nueve, diez\n\nAsk me about conjugation, vocabulary, or any specific topic!`,
      subject: "Languages",
      topic: "Spanish",
    };
  }

  if (lower.includes("french") || lower.includes("français")) {
    return {
      content: `## French Basics\n\n### Essential Phrases\n| French | English |\n|--------|--------|\n| Bonjour | Hello / Good morning |\n| Bonsoir | Good evening |\n| Merci (beaucoup) | Thank you (very much) |\n| S'il vous plait | Please (formal) |\n| Excusez-moi | Excuse me |\n| Je ne comprends pas | I don't understand |\n| Parlez-vous anglais? | Do you speak English? |\n| Comment allez-vous? | How are you? (formal) |\n| Ca va? | How's it going? (informal) |\n| Au revoir | Goodbye |\n\n### Key Grammar\n1. **Nouns have gender**: le livre (m), la table (f)\n2. **Articles**: le/la/les (the), un/une/des (a/some)\n3. **Adjectives agree** in gender and number\n4. **Verb groups**: -er, -ir, -re\n\n### Common Verb: Etre (to be)\n| Pronoun | Conjugation |\n|---------|-------------|\n| Je | suis |\n| Tu | es |\n| Il/Elle | est |\n| Nous | sommes |\n| Vous | etes |\n| Ils/Elles | sont |\n\nWhat aspect of French would you like to explore?`,
      subject: "Languages",
      topic: "French",
    };
  }

  if (lower.includes("translate") || lower.includes("how do you say") || lower.includes("what does") || lower.includes("mean in")) {
    return {
      content: `## Translation Help\n\nI can help you with basic translations! Here are some approaches:\n\n### Tips for Translation\n1. **Don't translate word-for-word** -- languages have different structures\n2. **Learn common phrases** as whole units\n3. **Pay attention to word order** -- it varies by language\n4. **Watch for false cognates** (words that look similar but mean different things)\n\n### Common Greetings Across Languages\n| English | Spanish | French | German |\n|---------|---------|--------|--------|\n| Hello | Hola | Bonjour | Hallo |\n| Goodbye | Adios | Au revoir | Auf Wiedersehen |\n| Thank you | Gracias | Merci | Danke |\n| Please | Por favor | S'il vous plait | Bitte |\n| Yes/No | Si/No | Oui/Non | Ja/Nein |\n\nTell me which language you're studying and what you'd like to translate, and I'll help you break it down!`,
      subject: "Languages",
      topic: "Translation",
    };
  }

  return null;
}

/* ------------------------------------------------------------------ */
/*  Generic Subject Responses                                          */
/* ------------------------------------------------------------------ */

function getGenericMathResponse(question: string): AIResponse {
  return {
    content: `Great math question! Let me help you work through this.\n\nI can see you're working on a math problem. Here's how I'd approach it:\n\n### Problem Analysis\n"${question.slice(0, 100)}${question.length > 100 ? "..." : ""}"\n\n### General Approach\n1. **Identify** what you're asked to find\n2. **List** the given information\n3. **Choose** the right formula or method\n4. **Solve** step by step (show your work!)\n5. **Check** your answer makes sense\n\n### Tips\n- Always write down what you know and what you need to find\n- Draw a diagram if the problem involves shapes or motion\n- Check units throughout your calculation\n- Plug your answer back in to verify\n\nCould you share the specific equation or problem? I'll give you a detailed step-by-step solution!\n\n**Try asking me things like:**\n- "Solve x^2 + 5x + 6 = 0"\n- "Find the derivative of 3x^4"\n- "What is the area of a circle with radius 5?"\n- "Calculate 156 * 23"`,
    subject: "Math",
    topic: "General",
  };
}

function getGenericScienceResponse(question: string): AIResponse {
  return {
    content: `Interesting science question! Let me break this down for you.\n\n### Analyzing Your Question\n"${question.slice(0, 100)}${question.length > 100 ? "..." : ""}"\n\n### How to Approach Science Problems\n1. **Identify** the scientific concept involved\n2. **Recall** the relevant law, formula, or principle\n3. **List** given values and unknowns\n4. **Apply** the formula step by step\n5. **Verify** your answer with correct units\n\n### I Can Help With\n- **Physics**: Newton's laws, energy, circuits, waves\n- **Chemistry**: Balancing equations, moles, periodic table, acids/bases\n- **Biology**: Cell division, genetics, photosynthesis, ecology\n\n**Try asking me:**\n- "What is Newton's Second Law?"\n- "How do I balance a chemical equation?"\n- "Explain photosynthesis"\n- "How does a Punnett square work?"`,
    subject: "Science",
    topic: "General",
  };
}

function getGenericResponse(question: string, subject: string): AIResponse {
  const subjectTips: Record<string, string> = {
    English: `### I Can Help With English\n- **Essay writing** -- structure, thesis statements, paragraphs\n- **Grammar** -- comma rules, sentence structure, common mistakes\n- **Literary devices** -- metaphors, similes, symbolism\n- **Poetry analysis** -- rhyme, meter, tone\n\n**Try asking:**\n- "How do I write a thesis statement?"\n- "What are the main literary devices?"\n- "Explain comma rules"`,
    History: `### I Can Help With History\n- **Major wars** -- WWI, WWII, Civil War, Revolution\n- **Movements** -- Civil Rights, Industrial Revolution, Renaissance\n- **Cause & Effect** analysis\n- **Key figures** and their significance\n\n**Try asking:**\n- "What caused World War I?"\n- "Tell me about the Civil Rights Movement"\n- "What was the American Revolution about?"`,
    "Computer Science": `### I Can Help With CS\n- **Algorithms** -- sorting, searching, Big O notation\n- **Data Structures** -- arrays, linked lists, trees, stacks, queues\n- **Recursion** -- base cases, recursive thinking\n- **Code examples** in Python and JavaScript\n\n**Try asking:**\n- "Explain Big O notation"\n- "How does merge sort work?"\n- "What is recursion?"\n- "Compare data structures"`,
    Languages: `### I Can Help With Languages\n- **Spanish, French, German** basics\n- **Verb conjugation** tables\n- **Common phrases** and vocabulary\n- **Grammar rules** for different languages\n\n**Try asking:**\n- "How do you conjugate Spanish verbs?"\n- "French basics"\n- "Common greetings in different languages"`,
  };

  const tips = subjectTips[subject] ?? `### General Study Tips\n- Break the problem into smaller parts\n- Look for keywords that hint at the method\n- Practice with similar examples\n- Don't be afraid to ask for a hint!`;

  return {
    content: `I'd love to help with your ${subject} question!\n\n### Your Question\n"${question.slice(0, 120)}${question.length > 120 ? "..." : ""}"\n\n${tips}\n\nCould you be a bit more specific? The more detail you give me, the better step-by-step solution I can provide!`,
    subject,
    topic: "General",
  };
}

/* ------------------------------------------------------------------ */
/*  Main Engine                                                        */
/* ------------------------------------------------------------------ */

export function generateResponse(question: string, selectedSubject: string): AIResponse {
  const { subject } = detectSubject(question, selectedSubject);
  const lower = question.toLowerCase();

  // Try specific math solvers first
  if (subject === "Math" || selectedSubject === "Math") {
    const quadResult = solveQuadratic(question);
    if (quadResult) return quadResult;

    const linearResult = solveLinearEquation(question);
    if (linearResult) return linearResult;

    const arithResult = handleArithmetic(question);
    if (arithResult) return arithResult;

    const derivResult = handleDerivative(question);
    if (derivResult) return derivResult;

    const integralResult = handleIntegral(question);
    if (integralResult) return integralResult;

    const geoResult = handleGeometry(question);
    if (geoResult) return geoResult;
  }

  // Try science handlers
  if (subject === "Science" || selectedSubject === "Science") {
    const physicsResult = handlePhysics(lower);
    if (physicsResult) return physicsResult;

    const chemResult = handleChemistry(lower);
    if (chemResult) return chemResult;

    const bioResult = handleBiology(lower);
    if (bioResult) return bioResult;
  }

  // Try English handler
  if (subject === "English" || selectedSubject === "English") {
    const engResult = handleEnglish(lower);
    if (engResult) return engResult;
  }

  // Try History handler
  if (subject === "History" || selectedSubject === "History") {
    const histResult = handleHistory(lower);
    if (histResult) return histResult;
  }

  // Try CS handler
  if (subject === "Computer Science" || selectedSubject === "Computer Science") {
    const csResult = handleCS(lower);
    if (csResult) return csResult;
  }

  // Try Languages handler
  if (subject === "Languages" || selectedSubject === "Languages") {
    const langResult = handleLanguages(lower);
    if (langResult) return langResult;
  }

  // Cross-subject fallback: try ALL handlers regardless of detected subject
  const allHandlers = [
    () => solveQuadratic(question),
    () => solveLinearEquation(question),
    () => handleArithmetic(question),
    () => handleDerivative(question),
    () => handleIntegral(question),
    () => handleGeometry(question),
    () => handlePhysics(lower),
    () => handleChemistry(lower),
    () => handleBiology(lower),
    () => handleEnglish(lower),
    () => handleHistory(lower),
    () => handleCS(lower),
    () => handleLanguages(lower),
  ];

  for (const handler of allHandlers) {
    const result = handler();
    if (result) return result;
  }

  // Generic fallback by subject
  if (subject === "Math") return getGenericMathResponse(question);
  if (subject === "Science") return getGenericScienceResponse(question);
  return getGenericResponse(question, subject);
}

/**
 * Calculate a realistic typing delay based on response length.
 * Returns a delay in ms between 800 and 2000.
 */
export function getTypingDelay(responseLength: number): number {
  const base = 800;
  const scaled = Math.min(responseLength / 2, 1200);
  return Math.round(base + scaled);
}

/**
 * Generate a session title from the first question.
 */
export function generateSessionTitle(question: string, _subject?: string): string {
  const trimmed = question.trim();
  if (trimmed.length <= 40) return trimmed;

  // Try to cut at a word boundary
  const cut = trimmed.slice(0, 40);
  const lastSpace = cut.lastIndexOf(" ");
  if (lastSpace > 20) {
    return cut.slice(0, lastSpace) + "...";
  }
  return cut + "...";
}
