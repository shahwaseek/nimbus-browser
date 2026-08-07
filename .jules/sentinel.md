## 2026-03-05 - Host Suffix Wildcard Matching Bypass in Permission Engine
**Vulnerability:** Insecure site pattern matching allowed unauthorized domain matching (e.g., `*.example.com` matching `attacker-example.com`) through a simple `.endsWith()` check on hostnames.
**Learning:** Naive suffix matching of hostnames is extremely prone to origin/same-origin policy bypasses. When resolving wildcards like `*.domain.com`, verifying that the target domain ends with `domain.com` is insufficient as it includes sibling/attacker domains that share a suffix but have a completely different registered domain.
**Prevention:** Always parse hostnames fully and verify either exact equivalence (`targetHost === domain`) or matching subdomain boundaries (`targetHost.endsWith('.' + domain)`).
