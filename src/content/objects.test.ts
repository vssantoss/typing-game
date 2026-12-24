import { describe, expect, it } from 'vitest';
import { TypingEngine } from '../game/typing-engine';
import { en } from './en';
import { es } from './es';
import { ptBr } from './pt-br';

const packs = { en, 'pt-br': ptBr, es };

describe.each(Object.entries(packs))('objects in %s', (_lang, pack) => {
  it('has 24 objects', () => {
    expect(pack.objects).toHaveLength(24);
  });

  it('gives every object an emoji and a lowercase, trimmed name', () => {
    for (const { emoji, name } of pack.objects) {
      expect(emoji.trim()).not.toBe('');
      expect(name).toBe(name.trim().toLowerCase());
      expect(name).not.toBe('');
    }
  });

  it('never repeats an emoji or a name', () => {
    const emojis = pack.objects.map((o) => o.emoji);
    const names = pack.objects.map((o) => o.name);
    expect(new Set(emojis).size).toBe(emojis.length);
    expect(new Set(names).size).toBe(names.length);
  });

  it('lets every name be typed to the end with strict settings', () => {
    for (const { name } of pack.objects) {
      const engine = new TypingEngine(name, { accentLenient: false, autoPunctuation: false });
      for (const c of name) engine.input(c);
      expect(engine.done, name).toBe(true);
    }
  });
});

describe('objects across languages', () => {
  it('lists the same emoji in the same order, so translations line up', () => {
    const order = en.objects.map((o) => o.emoji);
    expect(ptBr.objects.map((o) => o.emoji)).toEqual(order);
    expect(es.objects.map((o) => o.emoji)).toEqual(order);
  });
});
