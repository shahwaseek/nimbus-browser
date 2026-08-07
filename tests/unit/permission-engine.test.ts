import { describe, it, expect, beforeEach } from 'vitest';
import { checkPermission } from '../../src/main/permission-engine/engine';
import { createGrant, revokeGrant } from '../../src/main/permission-engine/grants-store';
import { matchSitePattern } from '../../src/main/permission-engine/scopes';

describe('Permission Engine & Scope Security', () => {
  it('statically classifies submit_form as irreversible and requires approval', async () => {
    const res = await checkPermission(
      'form_fill',
      { toolName: 'submit_form', permissionType: 'submit_form' },
      'https://example.com'
    );

    expect(res.decision).toBe('requires_approval');
    expect(res.reason).toBe('irreversible_tier');
  });

  it('rejects creation of standing grants for irreversible permission types', () => {
    expect(() => {
      createGrant({
        agentType: 'form_fill',
        sitePattern: 'https://example.com',
        permissionType: 'submit_form',
        scope: 'standing'
      });
    }).toThrow('Standing scope is strictly prohibited for irreversible permission type: submit_form');
  });

  it('correctly matches eTLD+1 site patterns', () => {
    expect(matchSitePattern('https://example.com', 'https://example.com')).toBe(true);
    expect(matchSitePattern('*.example.com', 'https://sub.example.com')).toBe(true);
    expect(matchSitePattern('*.example.com', 'https://example.com')).toBe(true);
    expect(matchSitePattern('https://example.com', 'https://other.com')).toBe(false);

    // Security test: Host suffix matching bypass prevention
    expect(matchSitePattern('*.example.com', 'https://fake-example.com')).toBe(false);
    expect(matchSitePattern('*.example.com', 'https://attacker-example.com')).toBe(false);
    expect(matchSitePattern('*.example.com', 'https://not-example.com')).toBe(false);
  });

  it('blocks tool calls when no active grant exists', async () => {
    const res = await checkPermission(
      'research',
      { toolName: 'search', permissionType: 'read_page' },
      'https://unknown-domain.com'
    );

    expect(res.decision).toBe('blocked');
    expect(res.reason).toBe('no_grant');
  });
});
