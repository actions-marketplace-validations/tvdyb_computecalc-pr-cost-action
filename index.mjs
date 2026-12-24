import fs from "node:fs";
import { execSync } from "node:child_process";

const PATTERNS = [
  { key: "H100", regex: /\bh100\b/i, est: "$1.99–$3.90/hr (~$1,450–$2,850/mo 24/7)", url: "https://computecalc.dev/tools/h100-vs-h200-vs-b200-inference-cost" },
  { key: "H200", regex: /\bh200\b/i, est: "$2.80–$4.50/hr (~$2,040–$3,285/mo 24/7)", url: "https://computecalc.dev/tools/h100-vs-h200-vs-b200-inference-cost" },
  { key: "B200", regex: /\bb200\b/i, est: "$4.50–$6.90/hr (~$3,285–$5,037/mo 24/7)", url: "https://computecalc.dev/tools/h100-vs-h200-vs-b200-inference-cost" },
  { key: "A100", regex: /\ba100\b/i, est: "$1.10–$2.20/hr (~$800–$1,600/mo 24/7)", url: "https://computecalc.dev/tools/rtx-4090-vs-5090-vs-a100-cost-calculator" },
  { key: "RTX 4090", regex: /\b(rtx[-_ ]?4090)\b/i, est: "$0.34–$0.69/hr (~$248–$504/mo 24/7)", url: "https://computecalc.dev/tools/rtx-4090-vs-5090-vs-a100-cost-calculator" },
  { key: "Claude API", regex: /claude-(opus|sonnet|haiku|3|4|5)/i, est: "$0.80–$15+/1M tokens (use prompt caching for up to 90% savings)", url: "https://computecalc.dev/tools/claude-api-pricing-calculator" },
  { key: "OpenAI GPT API", regex: /\b(gpt-4o|gpt-4\.1|o3-mini|o3|gpt-5)\b/i, est: "$2.00–$10+/1M tokens", url: "https://computecalc.dev/tools/openai-gpt-api-cost-calculator" },
  { key: "Gemini API", regex: /\bgemini-[123]\.[05]-(pro|flash)\b/i, est: "$0.10–$10/1M tokens", url: "https://computecalc.dev/tools/gemini-api-pricing-calculator" },
  { key: "AWS NAT Gateway", regex: /aws_nat_gateway/i, est: "$32.85/mo base + $0.045/GB processed", url: "https://computecalc.dev/tools/aws-nat-gateway-cost-calculator" },
  { key: "AWS S3 Egress", regex: /aws_s3_bucket/i, est: "$0.09/GB internet egress (compare vs $0 on Cloudflare R2)", url: "https://computecalc.dev/tools/aws-s3-vs-cloudflare-r2-egress-calculator" },
];

async function run() {
  let diff = "";
  try {
    diff = execSync("git diff origin/main...HEAD 2>/dev/null || git diff HEAD~1...HEAD 2>/dev/null || true", { encoding: "utf-8", maxBuffer: 5 * 1024 * 1024 });
  } catch {}

  const hits = PATTERNS.filter((p) => p.regex.test(diff));
  if (hits.length === 0) {
    console.log("ComputeCalc: No GPU, LLM, or cloud cost triggers detected in PR diff.");
    return;
  }

  const rows = hits.map((h) => `| **${h.key}** | ${h.est} | [Open Calculator →](${h.url}) |`).join("\n");
  const body = [
    "### ComputeCalc PR Cost Estimate",
    "",
    "| Detected Resource | Typical Cost Range | Interactive Breakdown |",
    "| --- | --- | --- |",
    rows,
    "",
    "_Powered by [ComputeCalc](https://computecalc.dev) — live GPU & LLM pricing API._",
  ].join("\n");

  const token = process.env["INPUT_GITHUB-TOKEN"] || process.env.GITHUB_TOKEN;
  const repo = process.env.GITHUB_REPOSITORY;
  const evPath = process.env.GITHUB_EVENT_PATH;
  if (!token || !repo || !evPath || !fs.existsSync(evPath)) {
    console.log(body);
    return;
  }
  const ev = JSON.parse(fs.readFileSync(evPath, "utf-8"));
  const prNum = ev.pull_request?.number;
  if (!prNum) { console.log(body); return; }

  await fetch(`https://api.github.com/repos/${repo}/issues/${prNum}/comments`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "Content-Type": "application/json" },
    body: JSON.stringify({ body }),
  });
  console.log(`Posted ComputeCalc estimate for ${hits.length} resources on PR #${prNum}.`);
}
run();
