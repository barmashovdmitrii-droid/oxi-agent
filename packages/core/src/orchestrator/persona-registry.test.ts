import { describe, expect, it } from 'vitest';

import {
  getPersonaDefinition,
  normalizePersonaId,
  personaSystemPrompt,
} from './persona-registry.js';

describe('persona registry', () => {
  it('normalizes persona ids for config and paths', () => {
    expect(normalizePersonaId('Oxi Friend!')).toBe('oxi_friend');
    expect(normalizePersonaId('')).toBe('default');
  });

  it('returns concise built-in persona instructions', () => {
    const lawyer = getPersonaDefinition('lawyer');

    expect(lawyer.title).toBe('Oxi Lawyer');
    expect(lawyer.prompt).toContain('legal assistant');
    expect(personaSystemPrompt('friend')).toContain('id="friend"');
  });
});
