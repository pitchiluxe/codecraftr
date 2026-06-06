import { ai, MODEL }        from './openaiClient';
import { createHash }        from 'crypto';
import type {
  ExtractedComponent,
  DesignTokens,
  Framework,
  FigmaFile,
  FigmaNode,
  AccessibilityViolation,
} from '@/types';

// ─── Design token extraction ─────────────────────────────────────────────────

export function extractTokensFromFigma(file: FigmaFile): DesignTokens {
  const tokens: DesignTokens = {
    colors:       {},
    spacing:      { '1': '4px', '2': '8px', '3': '12px', '4': '16px', '6': '24px', '8': '32px', '12': '48px', '16': '64px' },
    fonts:        {},
    shadows:      {},
    borderRadius: {},
  };

  Object.entries(file.styles ?? {}).forEach(([id, style]: [string, unknown]) => {
    const s = style as Record<string, unknown>;
    if (s.styleType === 'FILL' && typeof s.name === 'string') {
      tokens.colors[s.name.replace(/\//g, '-').toLowerCase().replace(/\s+/g, '-')] = id;
    }
    if (s.styleType === 'TEXT' && typeof s.name === 'string') {
      tokens.fonts[s.name.replace(/\s+/g, '-').toLowerCase()] = id;
    }
    if (s.styleType === 'EFFECT' && typeof s.name === 'string') {
      tokens.shadows[s.name.replace(/\s+/g, '-').toLowerCase()] = id;
    }
  });

  return tokens;
}

// ─── Figma node → ExtractedComponent ─────────────────────────────────────────

function rgbaToHex(r: number, g: number, b: number, a: number): string {
  const toHex = (n: number) => Math.round(n * 255).toString(16).padStart(2, '0');
  return a < 1 ? `rgba(${Math.round(r*255)},${Math.round(g*255)},${Math.round(b*255)},${a.toFixed(2)})` : `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function nodeToComponent(node: FigmaNode, depth = 0): ExtractedComponent {
  const styles: Record<string, string> = {};
  const tailwindClasses: string[] = [];

  if (node.absoluteBoundingBox) {
    const { width, height } = node.absoluteBoundingBox;
    if (width)  styles.width  = `${Math.round(width)}px`;
    if (height) styles.height = `${Math.round(height)}px`;
  }

  if (node.fills?.length) {
    const fill = node.fills[0];
    if (fill.color) {
      const hex = rgbaToHex(fill.color.r, fill.color.g, fill.color.b, fill.color.a ?? 1);
      styles.backgroundColor = hex;
    }
  }

  if (node.opacity !== undefined && node.opacity < 1) {
    tailwindClasses.push(`opacity-${Math.round(node.opacity * 100)}`);
  }

  if (node.cornerRadius) {
    const r = node.cornerRadius;
    const cls = r >= 999 ? 'rounded-full' : r >= 16 ? 'rounded-2xl' : r >= 12 ? 'rounded-xl' : r >= 8 ? 'rounded-lg' : r >= 4 ? 'rounded' : 'rounded-sm';
    tailwindClasses.push(cls);
  }

  if (node.layoutMode === 'HORIZONTAL') tailwindClasses.push('flex', 'flex-row');
  if (node.layoutMode === 'VERTICAL')   tailwindClasses.push('flex', 'flex-col');

  const mapPadding = (px?: number) => {
    if (!px) return null;
    if (px <= 4)  return '1';
    if (px <= 8)  return '2';
    if (px <= 12) return '3';
    if (px <= 16) return '4';
    if (px <= 24) return '6';
    if (px <= 32) return '8';
    return '12';
  };
  const pt = mapPadding(node.paddingTop);
  const pr = mapPadding(node.paddingRight);
  const pb = mapPadding(node.paddingBottom);
  const pl = mapPadding(node.paddingLeft);
  if (pt && pt === pb && pr && pr === pl) {
    if (pt === pr) tailwindClasses.push(`p-${pt}`);
    else           tailwindClasses.push(`py-${pt}`, `px-${pr}`);
  } else {
    if (pt) tailwindClasses.push(`pt-${pt}`);
    if (pr) tailwindClasses.push(`pr-${pr}`);
    if (pb) tailwindClasses.push(`pb-${pb}`);
    if (pl) tailwindClasses.push(`pl-${pl}`);
  }

  const type = (() => {
    const t = node.type?.toUpperCase();
    if (t === 'COMPONENT' || t === 'COMPONENT_SET') return 'component' as const;
    if (t === 'VECTOR' || t === 'ELLIPSE' || t === 'POLYGON') return 'icon' as const;
    if (t === 'TEXT') return 'text' as const;
    if (t === 'RECTANGLE' || t === 'FRAME' || t === 'GROUP') return 'frame' as const;
    return 'frame' as const;
  })();

  const props: Record<string, unknown> = {};
  if (node.style?.fontSize)    props.fontSize    = node.style.fontSize;
  if (node.style?.fontWeight)  props.fontWeight  = node.style.fontWeight;
  if (node.style?.fontFamily)  props.fontFamily  = node.style.fontFamily;

  return {
    name:               node.name.replace(/[^a-zA-Z0-9]/g, ''),
    type,
    props,
    styles,
    tailwind_classes:   [...new Set(tailwindClasses)],
    children:           depth < 5 ? (node.children ?? []).map(c => nodeToComponent(c, depth + 1)) : [],
    accessibility_notes: [],
  };
}

export function parseFigmaToComponents(figmaFile: FigmaFile): ExtractedComponent[] {
  const doc = figmaFile.document;
  const pages = doc.children ?? [];
  const components: ExtractedComponent[] = [];

  for (const page of pages) {
    for (const frame of (page.children ?? [])) {
      components.push(nodeToComponent(frame));
    }
  }

  return components;
}

// ─── AI code generation ──────────────────────────────────────────────────────

const SYSTEM_PROMPT = `You are an expert UI engineer. Convert component definitions into production-ready code using TypeScript and Tailwind CSS. Return ONLY the component code block. No explanations. No imports beyond what's listed. Ensure ARIA attributes are included.`;

function buildReactPrompt(component: ExtractedComponent): string {
  return `Generate a React functional component (TSX) named "${component.name}".
Props: ${JSON.stringify(component.props)}
Tailwind classes: ${component.tailwind_classes.join(' ')}
Styles: ${JSON.stringify(component.styles)}
Children count: ${component.children.length}
Accessibility notes: ${component.accessibility_notes.join('; ') || 'none'}

Rules:
- Use TypeScript with proper Props interface
- Use Tailwind CSS only (no inline styles)
- Include appropriate ARIA attributes
- Export as named export AND default export
- Wrap in \`\`\`tsx ... \`\`\``;
}

function buildVuePrompt(component: ExtractedComponent): string {
  return `Generate a Vue 3 Single File Component (.vue) named "${component.name}".
Props: ${JSON.stringify(component.props)}
Tailwind classes: ${component.tailwind_classes.join(' ')}
Styles: ${JSON.stringify(component.styles)}
Children count: ${component.children.length}

Rules:
- Use <script setup lang="ts">
- Use defineProps with TypeScript generics
- Use Tailwind CSS only
- Include ARIA attributes
- Wrap in \`\`\`vue ... \`\`\``;
}

function buildSveltePrompt(component: ExtractedComponent): string {
  return `Generate a Svelte component (.svelte) named "${component.name}".
Props: ${JSON.stringify(component.props)}
Tailwind classes: ${component.tailwind_classes.join(' ')}
Styles: ${JSON.stringify(component.styles)}
Children count: ${component.children.length}

Rules:
- Use <script lang="ts">
- Export props with TypeScript types
- Use Tailwind CSS only
- Include ARIA attributes
- Wrap in \`\`\`svelte ... \`\`\``;
}

function extractCodeBlock(text: string): string {
  const match = text.match(/```(?:tsx|vue|svelte|typescript|ts)?\n([\s\S]*?)```/);
  return match ? match[1].trim() : text.trim();
}

export async function generateComponentCode(
  component: ExtractedComponent,
  framework: Framework,
): Promise<{ code: string; tokensUsed: number }> {
  const prompt = framework === 'react'
    ? buildReactPrompt(component)
    : framework === 'vue'
    ? buildVuePrompt(component)
    : buildSveltePrompt(component);

  const resp = await ai.chat.completions.create({
    model:       MODEL,
    max_tokens:  2048,
    temperature: 0.2,
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user',   content: prompt },
    ],
  });

  const raw   = resp.choices[0]?.message?.content ?? '';
  const code  = extractCodeBlock(raw);
  const usage = resp.usage?.total_tokens ?? 0;

  return { code, tokensUsed: usage };
}

// ─── Accessibility audit ──────────────────────────────────────────────────────

export async function runAccessibilityAudit(
  html: string,
): Promise<AccessibilityViolation[]> {
  const resp = await ai.chat.completions.create({
    model:       MODEL,
    max_tokens:  1024,
    temperature: 0,
    messages: [
      {
        role:    'system',
        content: 'You are a WCAG 2.1 accessibility auditor. Analyze HTML and return a JSON array of violations. Each violation has: id (string), impact (critical|serious|moderate|minor), description (string), suggestion (string). Return ONLY the JSON array.',
      },
      {
        role:    'user',
        content: `Audit this HTML for WCAG 2.1 compliance:\n\n${html.slice(0, 4000)}`,
      },
    ],
  });

  const raw = resp.choices[0]?.message?.content ?? '[]';
  try {
    const match = raw.match(/\[[\s\S]*\]/);
    return match ? (JSON.parse(match[0]) as AccessibilityViolation[]) : [];
  } catch {
    return [];
  }
}

// ─── Design analysis for unknown formats ─────────────────────────────────────

export async function analyzeDesignJson(
  designJson: Record<string, unknown>,
  maxComponents = 10,
): Promise<ExtractedComponent[]> {
  const preview = JSON.stringify(designJson).slice(0, 6000);

  const resp = await ai.chat.completions.create({
    model:       MODEL,
    max_tokens:  3000,
    temperature: 0.1,
    messages: [
      {
        role:    'system',
        content: `You are a UI parser. Extract UI components from a design file JSON. Return a JSON array of components matching this TypeScript type:
interface ExtractedComponent {
  name: string;
  type: 'frame'|'component'|'icon'|'text'|'image'|'group';
  props: Record<string, unknown>;
  styles: Record<string, string>;
  tailwind_classes: string[];
  children: ExtractedComponent[];
  accessibility_notes: string[];
}
Return ONLY the JSON array, no explanation.`,
      },
      {
        role:    'user',
        content: `Extract up to ${maxComponents} top-level components from this design JSON:\n\n${preview}`,
      },
    ],
  });

  const raw = resp.choices[0]?.message?.content ?? '[]';
  try {
    const match = raw.match(/\[[\s\S]*\]/);
    return match ? (JSON.parse(match[0]) as ExtractedComponent[]) : [];
  } catch {
    return [];
  }
}

// ─── Version hash ────────────────────────────────────────────────────────────

export function hashCode(code: string): string {
  return createHash('sha256').update(code).digest('hex').slice(0, 12);
}
