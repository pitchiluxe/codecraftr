export type DesignSource = 'figma' | 'sketch' | 'xd';
export type Framework   = 'react' | 'vue' | 'svelte';
export type JobStatus   = 'queued' | 'extracting' | 'generating' | 'done' | 'error';
export type ComponentType = 'frame' | 'component' | 'icon' | 'text' | 'image' | 'group';

// ─── Database row types ──────────────────────────────────────────────────────

export interface DesignFile {
  id: string;
  user_id: string;
  filename: string;
  file_type: DesignSource;
  content: Record<string, unknown> | null;
  storage_path: string | null;
  job_status: JobStatus;
  uploaded_at: string;
}

export interface Component {
  id: string;
  design_file_id: string;
  name: string;
  type: ComponentType;
  props: Record<string, unknown>;
  styles: Record<string, string>;
  tailwind_classes: string[];
  accessibility_notes: string[];
  nested_component_ids: string[];
  created_at: string;
}

export interface CodeSnippet {
  id: string;
  componentId: string;
  designFileId: string;
  framework: Framework;
  code: string;
  versionHash: string;
  generatedAt: string | Date;
  metadata: SnippetMetadata;
  component?: { name?: string; type?: string; tailwindClasses?: string[] };
}

export interface SnippetMetadata {
  accessibility_violations: AccessibilityViolation[];
  token_usage: number;
  model: string;
}

export interface DiffLog {
  id: string;
  design_file_id: string;
  framework: Framework;
  prev_snippet_id: string | null;
  next_snippet_id: string;
  diff: DiffHunk[];
  author_id: string;
  created_at: string;
}

// ─── AI pipeline types ───────────────────────────────────────────────────────

export interface ExtractedComponent {
  name: string;
  type: ComponentType;
  props: Record<string, unknown>;
  styles: Record<string, string>;
  tailwind_classes: string[];
  children: ExtractedComponent[];
  accessibility_notes: string[];
}

export interface DesignTokens {
  colors: Record<string, string>;
  spacing: Record<string, string>;
  fonts: Record<string, string>;
  shadows: Record<string, string>;
  borderRadius: Record<string, string>;
}

export interface AccessibilityViolation {
  id: string;
  impact: 'critical' | 'serious' | 'moderate' | 'minor';
  description: string;
  suggestion: string;
  selector?: string;
}

export interface DiffHunk {
  type: 'added' | 'removed' | 'unchanged';
  value: string;
  count: number;
}

// ─── API request / response schemas ──────────────────────────────────────────

export interface UploadResponse {
  designFileId: string;
  provider: DesignSource;
  message: string;
}

export interface GenerateRequest {
  designFileId: string;
  framework: Framework;
}

export interface GenerateResponse {
  snippets: CodeSnippet[];
  tokensUsed: number;
}

export interface DiffRequest {
  designFileId: string;
  framework: Framework;
}

export interface DiffResponse {
  diffLog: DiffLog;
  hasDiff: boolean;
}

export interface GitHubPushRequest {
  designFileId: string;
  framework: Framework;
  repo: string;
  branch: string;
  accessToken: string;
}

export interface GitHubPushResponse {
  url: string;
  sha: string;
  prUrl?: string;
}

export interface JobEvent {
  designFileId: string;
  status: JobStatus;
  message: string;
  progress?: number;
}

// ─── Figma API types (partial) ───────────────────────────────────────────────

export interface FigmaNode {
  id: string;
  name: string;
  type: string;
  children?: FigmaNode[];
  fills?: FigmaFill[];
  strokes?: FigmaStroke[];
  absoluteBoundingBox?: FigmaBoundingBox;
  style?: FigmaTextStyle;
  backgroundColor?: FigmaColor;
  cornerRadius?: number;
  paddingLeft?: number;
  paddingRight?: number;
  paddingTop?: number;
  paddingBottom?: number;
  layoutMode?: 'HORIZONTAL' | 'VERTICAL' | 'NONE';
  primaryAxisAlignItems?: string;
  counterAxisAlignItems?: string;
  itemSpacing?: number;
  opacity?: number;
  effects?: FigmaEffect[];
}

export interface FigmaColor { r: number; g: number; b: number; a: number }
export interface FigmaFill  { type: string; color?: FigmaColor; opacity?: number }
export interface FigmaStroke { type: string; color?: FigmaColor; weight?: number }
export interface FigmaBoundingBox { x: number; y: number; width: number; height: number }
export interface FigmaTextStyle { fontFamily?: string; fontSize?: number; fontWeight?: number; letterSpacing?: number; lineHeightPx?: number; textAlignHorizontal?: string }
export interface FigmaEffect { type: string; radius?: number; color?: FigmaColor; offset?: { x: number; y: number } }

export interface FigmaFile {
  name: string;
  version: string;
  document: FigmaNode;
  components: Record<string, FigmaNode>;
  styles: Record<string, unknown>;
}

// ─── UI state types ──────────────────────────────────────────────────────────

export interface UploadState {
  status: 'idle' | 'uploading' | 'processing' | 'done' | 'error';
  progress: number;
  designFileId?: string;
  error?: string;
}

export interface PreviewTab {
  framework: Framework;
  label: string;
  snippets: CodeSnippet[];
}
