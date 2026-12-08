/**
 * elevationExporter.test.ts
 *
 * Unit tests for 2D vector SVG rack elevation generation and XML escaping.
 */

import { describe, it, expect } from 'vitest';
import { generateRackElevationSVG } from '../elevationExporter';
import type { RackInstance } from '../../../types/rack.types';

describe('elevationExporter — SVG Generation & XML Escaping', () => {
  it('generates a valid SVG with title block and hardware chassis', () => {
    const rack: RackInstance = {
      id: 'rack-1',
      name: 'Core Rack A',
      capacity: 42,
      rackType: 'cabinet',
      isDoorOpen: false,
      position: [0, 0, 0],
      installedHardware: [
        {
          id: 'srv-1',
          type: 'server',
          rackUnits: 2,
          powerDraw: 650,
          depth: 0.7,
          position: [0, 0.04445, 0],
        },
      ],
    };

    const svg = generateRackElevationSVG(rack);
    expect(svg).toContain('<svg xmlns="http://www.w3.org/2000/svg"');
    expect(svg).toContain('CORE RACK A — 2D ELEVATION');
    expect(svg).toContain('id="chassis-srv-1"');
    expect(svg).toContain('650W');
    expect(svg).toContain('</svg>');
  });

  it('escapes XML special characters in rack title and hardware IDs', () => {
    const rack: RackInstance = {
      id: 'rack-xss',
      name: 'Rack A & B <Prod> "Primary"',
      capacity: 42,
      rackType: 'cabinet',
      isDoorOpen: false,
      position: [0, 0, 0],
      installedHardware: [
        {
          id: 'srv-"1"&<tag>',
          type: 'server',
          rackUnits: 2,
          powerDraw: 400,
          depth: 0.6,
          position: [0, 0.04445, 0],
        },
      ],
    };

    const svg = generateRackElevationSVG(rack);
    expect(svg).toContain('RACK A &amp; B &lt;PROD&gt; &quot;PRIMARY&quot;');
    expect(svg).toContain('id="chassis-srv-&quot;1&quot;&amp;&lt;tag&gt;"');
    expect(svg).not.toContain('<PROD>');
    expect(svg).not.toContain('<tag>');
  });
});
