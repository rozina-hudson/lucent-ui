import { describe, expect, test } from 'vitest';
import { EXAMPLES } from '../demo/examples.js';
import { validateSpec } from '../src/protocol.js';

const check = (components: Record<string, unknown>[]) => validateSpec({ components }).join('\n');
const label = { id: 'a', component: 'Text', text: 'Hi' };

describe('validateSpec', () => {
  test.each(Object.entries(EXAMPLES))('accepts the %s example', (_, spec) => {
    expect(validateSpec(spec)).toEqual([]);
  });

  test.each([
    ['unknown component', [{ id: 'root', component: 'Carousel' }], 'no component "Carousel"'],
    ['bad enum value', [{ id: 'root', component: 'Badge', text: 'x', variant: 'purple' }], "'purple'"],
    ['unknown prop', [{ id: 'root', component: 'Badge', text: 'x', colour: 'red' }], "'colour'"],
    ['missing prop', [{ id: 'root', component: 'Badge' }], 'text: required, string'],
    ['wrong type', [{ id: 'root', component: 'Badge', text: 5 }], 'text: expected string'],
    ['missing child', [{ id: 'root', component: 'Stack', children: ['nope'] }], 'nope'],
    ['no root', [label], '"root"'],
    ['duplicate id', [{ ...label, id: 'root' }, { ...label, id: 'root' }], 'root'],
    ['unreachable component', [{ id: 'root', component: 'Stack', children: [] }, label], 'a'],
    [
      'cycle',
      [
        { id: 'root', component: 'Stack', children: ['s'] },
        { id: 's', component: 'Stack', children: ['root'] },
      ],
      'root',
    ],
  ])('rejects: %s', (_, components, message) => {
    expect(check(components)).toContain(message);
  });

  test('accepts hyphenated ids, but not two that become the same', () => {
    const root = { id: 'root', component: 'Stack', children: ['a-b'] };
    expect(check([root, { ...label, id: 'a-b' }])).toBe('');
    expect(check([root, { ...label, id: 'a-b' }, { ...label, id: 'a_b' }])).toContain('a_b');
  });

  test('reports every bad component at once', () => {
    const problems = validateSpec({
      components: [
        { id: 'root', component: 'Stack', children: ['b', 'c'] },
        { id: 'b', component: 'Badge' },
        { id: 'c', component: 'Carousel' },
      ],
    });
    expect(problems).toHaveLength(2);
  });
});
