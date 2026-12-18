# EscOtter · Signature lab

[Run the comparison](https://escotter.pages.dev/benchmark) · [한국어](https://escotter.pages.dev/benchmark-ko) · [Volunteer tasks](https://github.com/onecursor6-oss/escotter-lab/issues)

Compare Ed25519 with ML-DSA-44 and ML-DSA-65 on synthetic messages. Each run creates temporary keys locally. The browser accepts no wallet inputs. There is no token requirement.

## ESC-R02 · Signature sizes

[Compare signature lengths](https://escotter.pages.dev/sizes) · [한국어](https://escotter.pages.dev/sizes-ko) · [Review a primary source](https://escotter.pages.dev/research#card)

Run `node check-sizes.cjs` offline. It checks 160 combinations and compares the lengths and self-checks in the 18 archived ESC-R01 runs. No installation is needed. For example, `node -e "console.log(require('./sizes.js').compute('eth','44',2))"` compares two 65-byte representations with two 2,420-byte signatures. Adding the two forms counts both signatures in full.

The model counts one encoded signature per signer for each chosen format. A reference entry is one of Solana Ed25519, an Ethereum three-field or ERC-2098 compact signature, a BIP 340 signature or a Taproot example with the explicit hash-type byte. The browser measures Ed25519 and ML-DSA only. Ethereum and Bitcoin lengths come from the specifications. The Solana capacity examples subtract only ML-DSA signature bytes from published whole-transaction ceilings. They cannot establish transaction validity, cost, security or network support. See [methods and references](https://escotter.pages.dev/sizes#method). This is internal work awaiting independent review.

## ESC-R01 · 18 December 2026

[Read the report](https://escotter.pages.dev/report) · [한국어 보고서](https://escotter.pages.dev/report-ko) · [Independent review record](REVIEWS.md)

One machine ran 18 internal comparisons. Each algorithm accepted its original message and rejected the modified one in all 18 runs. Timings and storage sizes describe this implementation. The experiment estimates neither the security of a wallet nor the cost of a network transaction.

Run `node report.cjs` to validate the frozen dataset and check its aggregates offline. Use `node report.cjs --json` for the computed summaries. The original [benchmark source](https://github.com/onecursor6-oss/escotter-lab/tree/9784058f899fc448e40a292e6fa931b2e1f6a24f) and the version recorded in run-01.json identify the measurement. The worker code is unchanged in this release.

## Reproduce ESC-R01

[Browser runner](https://escotter.pages.dev/report#reproduce) · [한국어](https://escotter.pages.dev/report-ko#reproduce)

Select **Run all 9 tests** to run 32, 128 and 1,024 bytes in that order, three times. Each comparison starts a fresh worker. The current tab processes the measurements locally. A language switch waits for a running series and transfers only validated result fields through this tab's temporary session storage.

Save the JSON to inspect it locally. An imported file or a passing test cannot establish independence. The preview lets you inspect the draft before opening GitHub. Opening the draft transfers its aggregate text to GitHub. Submit only after removing any private information and filling in the runtime, limitations, conflicts and credit preference.

To repeat in Node.js, install the dependencies below, then run

```sh
node repeat.mjs > repeat.json
node check-repeat.cjs repeat.json
```

The checker uses no dependencies. It validates the exact nine-run order, sizes, algorithm checks and per-run medians, then prints a review draft. It accepts a full browser or Node export up to 128 KiB. Use the single-file checker on the report page for individual lab runs. For a failed run, use the blank [review form](https://escotter.pages.dev/report#review) and note the step that failed. Keep the reference data unchanged. These measurements are voluntary. No payment is offered.

## Reproduce the measurement

Use Node.js 22.23 or a compatible newer release with npm. From this directory run

```sh
npm ci --ignore-scripts
npm test
npm run bench --silent
npm run build
```

The last step bundles the worker into `signature-worker.js`. The public page loads this file from the same origin. The site scripts and styles are included here for review. The homepage layout, artwork and server settings are separate.

The default payload is 128 bytes with byte i equal to i modulo 256. Each algorithm uses its default JavaScript implementation from the pinned Noble packages. First we verify a signature on the message and require verification to fail on a changed byte. The timed phase excludes key generation, the initial checks, browser rendering and worker startup. Each of nine batches measures four signatures and four verifications. Reported latency is the median of the per-operation batch means. Results include normal implementation costs such as signing randomness. Both algorithms and devices vary. Use the same browser and settings for comparisons. These measurements cannot establish security, chain support, transaction fees or protection for a wallet.

| Algorithm | Public key bytes | Signature bytes |
| --- | ---: | ---: |
| Ed25519 | 32 | 64 |
| ML-DSA-44 | 1,312 | 2,420 |
| ML-DSA-65 | 1,952 | 3,309 |

See [NIST FIPS 204](https://csrc.nist.gov/pubs/fips/204/final), [RFC 8032](https://www.rfc-editor.org/rfc/rfc8032), the [implementation](https://github.com/paulmillr/noble-post-quantum) and THIRD-PARTY.txt. This educational demonstration has no independent security certification. Never use benchmark keys or timing numbers for production decisions.

## Readiness checklist, evidence review and quiz

Run `node tests.cjs` for the separate six-rule declaration checker, all 256 switch combinations, five fictional reports and two quiz templates. No cryptography is involved in the checklist. Try `node -e "console.log(require('./policy.js').evaluate(require('./example.json')))"`. P1 checks declared signer and verifier support, P2 adds recovery and P3 records rollback. A1 checks inventory and scope, A2 independent review and A3 follow-up ownership. The quiz draws a share card locally on request.

See CONTRIBUTING.md and HISTORY.md. The three current issues are voluntary. No payout, allocation or retroactive compensation is promised.

## License scope

The [MIT License](LICENSE) applies only to original EscOtter lab code in this repository, including scripts, tests, styles and template code. It does not grant rights to branding, the otter logo, artwork, comics, video, music, fonts, editorial material or third-party code. Dependencies retain their own licenses. See [third-party notices](THIRD-PARTY.txt). Please contribute only code you can release under these terms.
