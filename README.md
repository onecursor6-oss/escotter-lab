# EscOtter · Cryptography research review kit 0.3

Run `node tests.cjs` with Node 20 or newer. No dependencies, network access, keys or cryptographic operations are needed.
Run `node -e "console.log(require('./policy.js').evaluate(require('./example.json')))"` for a local report.
An exported JSON file includes the eight declarations in its policy field and six rule outcomes. P1 checks signer and verifier support, P2 adds recovery, P3 records rollback. A1 checks an inventory and a matching version, A2 independent review, and A3 ownership of follow-up.
The five fictional examples in evidence.js illustrate why scope and independent assessment matter. Results are editorial prompts, never proof of a cryptographic break or of safety.

Contributors can propose synthetic regression tests, public source annotations or migration documentation via https://escotter.pages.dev/#contribute. Include an expected outcome and a short rationale. No private material, exploit code or real targets. Tasks are voluntary. There is no funded reward program.

## Quiz and public review
The quiz is live at https://escotter.pages.dev/quiz and https://escotter.pages.dev/quiz-ko. The quiz script scores five editorial questions locally and draws a card only when requested. The included HTML files are templates from the deployed site. Navigation and artwork use the production website layout. The character artwork, wallets and deployment settings are excluded from this code bundle. See CONTRIBUTING.md and HISTORY.md.
