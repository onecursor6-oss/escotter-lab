# EscOtter · Signature lab

[Run the comparison](https://escotter.pages.dev/benchmark) · [한국어](https://escotter.pages.dev/benchmark-ko) · [Volunteer tasks](https://github.com/onecursor6-oss/escotter-lab/issues)

Compare Ed25519 with ML-DSA-44 and ML-DSA-65 on synthetic messages. Each run creates temporary keys locally. The browser accepts no wallet inputs. There is no token requirement.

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
