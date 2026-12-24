# ComputeCalc PR Cost Estimator (GitHub Action)

Automatically scans pull request diffs for GPU SKUs (`H100`, `H200`, `B200`, `A100`, `RTX 4090`), LLM model IDs (`Claude`, `GPT`, `Gemini`), and high-cost AWS Terraform resources (`aws_nat_gateway`, `aws_s3_bucket`) and posts an instant cost table powered by [ComputeCalc](https://computecalc.dev).

## Usage
```yaml
name: PR Cost Estimate
on: [pull_request]
permissions:
  pull-requests: write
jobs:
  cost:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
      - uses: tvdyb/computecalc-pr-cost-action@main
```
