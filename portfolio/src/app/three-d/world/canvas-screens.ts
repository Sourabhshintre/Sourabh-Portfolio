import { CanvasTexture, SRGBColorSpace } from 'three';
import { SceneContent, Updatable } from '../engine/types';

/**
 * Everything drawn onto in-scene screens and paper uses 2D canvases turned into
 * textures. Animated screens redraw at most ~15 fps and only when something
 * changed, so they cost almost nothing per frame.
 */

const MONO = '"Geist Mono Variable", "Geist Mono", ui-monospace, Consolas, monospace';
const SANS = '"Geist Variable", "Geist", system-ui, -apple-system, sans-serif';

const C = {
  bg: '#090e1b',
  bar: '#0d1426',
  line: '#18223a',
  text: '#c9d3e3',
  dim: '#56627a',
  keyword: '#6f9dff',
  type: '#4fdcf3',
  string: '#9ee6c4',
  number: '#f0b86e',
  comment: '#56627a',
  punct: '#8c98ae',
  accent: '#3d7bff',
  cyan: '#3fd8f2',
  violet: '#8a6cff',
  success: '#34d399',
} as const;

interface Surface {
  readonly canvas: HTMLCanvasElement;
  readonly ctx: CanvasRenderingContext2D;
  readonly texture: CanvasTexture;
}

function createSurface(width: number, height: number): Surface {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas is unavailable');
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return { canvas, ctx, texture };
}

function upload(surface: Surface): void {
  surface.texture.needsUpdate = true;
}

// ── Code editor ─────────────────────────────────────────────

/** Illustrative only (shown as such in the editor tab), modelled on the Smart Notes project. */
const SNIPPET = `// AskNotesFunction.cs  (illustrative demo)
public class AskNotesFunction
{
    private readonly IAmazonBedrockRuntime _bedrock;
    private readonly INoteSearch _search;

    public async Task<APIGatewayProxyResponse> Handler(
        APIGatewayProxyRequest request, ILambdaContext context)
    {
        var ask = JsonSerializer.Deserialize<AskRequest>(request.Body)!;
        var notes = await _search.FindRelevantAsync(ask.Question, top: 5);

        var reply = await _bedrock.ConverseAsync(new ConverseRequest
        {
            ModelId = Config.ModelId,
            Messages = Prompt.Build(ask.Question, notes)
        });

        return Http.Ok(new { answer = reply.Output.Message.Content[0].Text });
    }
}`;

type TokenKind = 'keyword' | 'type' | 'string' | 'number' | 'comment' | 'punct' | 'text';

interface Token {
  readonly text: string;
  readonly kind: TokenKind;
}

const KEYWORDS = new Set([
  'public', 'private', 'readonly', 'class', 'async', 'await', 'var', 'new', 'return', 'static', 'true', 'false', 'null',
]);

function tokenize(line: string): Token[] {
  const tokens: Token[] = [];
  const re = /(\/\/.*$)|("(?:[^"\\]|\\.)*")|(\b\d+\b)|([A-Za-z_][A-Za-z0-9_]*)|(\s+)|([^\sA-Za-z0-9_])/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(line))) {
    const [text, comment, str, num, word, space] = match;
    let kind: TokenKind = 'punct';
    if (comment) kind = 'comment';
    else if (str) kind = 'string';
    else if (num) kind = 'number';
    else if (word) kind = KEYWORDS.has(word) ? 'keyword' : /^[A-Z]/.test(word) ? 'type' : 'text';
    else if (space) kind = 'text';
    tokens.push({ text, kind });
  }
  return tokens;
}

export class CodeEditorScreen implements Updatable {
  private static readonly W = 1024;
  private static readonly H = 432;
  private static readonly CHARS_PER_SECOND = 30;

  readonly texture: CanvasTexture;
  /** True while characters are being typed: the avatar's hands follow this. */
  typing = false;

  private readonly surface = createSurface(CodeEditorScreen.W, CodeEditorScreen.H);
  private readonly lines = SNIPPET.split('\n');
  private readonly tokens = this.lines.map(tokenize);
  private readonly lineStarts: number[] = [];

  private typed = 0;
  private carry = 0;
  private pause = 0.9;
  private blink = 0;
  private cursorOn = true;
  private dirty = true;
  private sinceDraw = 1;

  constructor() {
    this.texture = this.surface.texture;
    let offset = 0;
    for (const line of this.lines) {
      this.lineStarts.push(offset);
      offset += line.length + 1;
    }
    this.draw();
  }

  update(dt: number): void {
    if (this.pause > 0) {
      this.pause -= dt;
      this.typing = false;
      if (this.pause <= 0 && this.typed >= SNIPPET.length) {
        this.typed = 0; // restart the loop after a finished pass
        this.dirty = true;
        this.pause = 0.6;
      }
    } else if (this.typed < SNIPPET.length) {
      this.typing = true;
      this.carry += dt * CodeEditorScreen.CHARS_PER_SECOND;
      while (this.carry >= 1 && this.typed < SNIPPET.length) {
        this.carry -= 1;
        const ch = SNIPPET[this.typed++];
        if (ch === '\n') {
          // Editors auto-indent: jump over leading spaces, then "think" briefly.
          while (SNIPPET[this.typed] === ' ') this.typed++;
          this.pause = 0.12 + Math.random() * 0.5;
          this.carry = 0;
          break;
        }
      }
      this.dirty = true;
    } else {
      this.typing = false;
      this.pause = 3.4;
    }

    this.blink += dt;
    if (this.blink > 0.53) {
      this.blink = 0;
      this.cursorOn = !this.cursorOn;
      this.dirty = true;
    }

    this.sinceDraw += dt;
    if (this.dirty && this.sinceDraw >= 1 / 15) {
      this.draw();
      this.sinceDraw = 0;
      this.dirty = false;
    }
  }

  redraw(): void {
    this.draw();
  }

  private currentLine(): number {
    let line = 0;
    while (line + 1 < this.lineStarts.length && this.lineStarts[line + 1] <= this.typed) line++;
    return line;
  }

  private draw(): void {
    const { ctx } = this.surface;
    const W = CodeEditorScreen.W;
    const H = CodeEditorScreen.H;

    ctx.fillStyle = C.bg;
    ctx.fillRect(0, 0, W, H);

    // Title bar + tab
    ctx.fillStyle = C.bar;
    ctx.fillRect(0, 0, W, 40);
    ['#2a3550', '#2a3550', '#2a3550'].forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(22 + i * 18, 20, 5, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = C.bg;
    ctx.fillRect(96, 6, 236, 34);
    ctx.fillStyle = C.accent;
    ctx.fillRect(96, 6, 236, 2);
    ctx.font = `500 15px ${MONO}`;
    ctx.fillStyle = C.text;
    ctx.textBaseline = 'middle';
    ctx.fillText('AskNotesFunction.cs', 114, 24);
    ctx.textAlign = 'right';
    ctx.fillStyle = C.dim;
    ctx.fillText('illustrative demo · C#', W - 18, 22);
    ctx.textAlign = 'left';

    // Code area
    const top = 56;
    const lh = 22;
    const left = 70;
    const visible = Math.floor((H - top - 34) / lh);
    const current = this.currentLine();
    const scroll = Math.max(0, current - (visible - 3));
    ctx.font = `400 16px ${MONO}`;
    const charW = ctx.measureText('M').width;
    let cursorX = left;
    let cursorY = top;

    for (let row = 0; row < visible; row++) {
      const i = scroll + row;
      if (i >= this.lines.length || i > current) break;
      const y = top + row * lh + lh / 2;

      if (i === current) {
        ctx.fillStyle = 'rgba(61, 123, 255, 0.08)';
        ctx.fillRect(0, y - lh / 2, W, lh);
      }

      ctx.textAlign = 'right';
      ctx.fillStyle = i === current ? C.text : C.dim;
      ctx.fillText(String(i + 1), 46, y);
      ctx.textAlign = 'left';

      const limit = i === current ? this.typed - this.lineStarts[i] : Infinity;
      let x = left;
      let drawn = 0;
      for (const token of this.tokens[i]) {
        if (drawn >= limit) break;
        const text = token.text.slice(0, Math.max(0, limit - drawn));
        ctx.fillStyle = C[token.kind === 'text' ? 'text' : token.kind];
        ctx.fillText(text, x, y);
        x += text.length * charW;
        drawn += text.length;
      }
      if (i === current) {
        cursorX = x;
        cursorY = y;
      }
    }

    if (this.cursorOn) {
      ctx.fillStyle = C.cyan;
      ctx.fillRect(cursorX + 1, cursorY - 9, 2, 18);
    }

    // Status bar
    ctx.fillStyle = '#0b1324';
    ctx.fillRect(0, H - 28, W, 28);
    ctx.font = `400 13px ${MONO}`;
    ctx.fillStyle = C.success;
    ctx.fillText('●', 16, H - 14);
    ctx.fillStyle = C.dim;
    ctx.fillText('AWS Lambda · Amazon Bedrock', 34, H - 14);
    ctx.textAlign = 'right';
    const col = this.typed - this.lineStarts[current] + 1;
    ctx.fillText(`Ln ${current + 1}, Col ${col}`, W - 16, H - 14);
    ctx.textAlign = 'left';

    upload(this.surface);
  }
}

// ── Terminal ────────────────────────────────────────────────

const TERMINAL_SCRIPT: readonly { readonly kind: 'cmd' | 'out' | 'ok' | 'gap'; readonly text: string }[] = [
  { kind: 'cmd', text: 'dotnet build -c Release' },
  { kind: 'out', text: 'Restore complete' },
  { kind: 'ok', text: 'Build succeeded.' },
  { kind: 'gap', text: '' },
  { kind: 'cmd', text: 'dotnet test' },
  { kind: 'ok', text: 'Passed! All tests green.' },
  { kind: 'gap', text: '' },
  { kind: 'cmd', text: 'ng build' },
  { kind: 'out', text: 'Building...' },
  { kind: 'ok', text: 'Bundle generation complete.' },
  { kind: 'gap', text: '' },
  { kind: 'cmd', text: 'serverless deploy --stage dev' },
  { kind: 'out', text: 'Packaging service...' },
  { kind: 'out', text: 'Updating CloudFormation stack' },
  { kind: 'ok', text: 'Service deployed' },
  { kind: 'out', text: 'POST /ask  →  lambda: ask-notes' },
];

export class TerminalScreen implements Updatable {
  private static readonly W = 512;
  private static readonly H = 880;

  readonly texture: CanvasTexture;
  private readonly surface = createSurface(TerminalScreen.W, TerminalScreen.H);
  private shown = 0;
  private timer = 1.2;
  private blink = 0;
  private cursorOn = true;

  constructor() {
    this.texture = this.surface.texture;
    this.draw();
  }

  update(dt: number): void {
    this.timer -= dt;
    let dirty = false;
    if (this.timer <= 0) {
      if (this.shown < TERMINAL_SCRIPT.length) {
        const next = TERMINAL_SCRIPT[this.shown];
        this.shown++;
        this.timer = next.kind === 'cmd' ? 0.9 : next.kind === 'gap' ? 0.4 : 0.45 + Math.random() * 0.5;
      } else {
        this.shown = 0;
        this.timer = 1.2;
      }
      if (this.shown === TERMINAL_SCRIPT.length) this.timer = 4.5;
      dirty = true;
    }
    this.blink += dt;
    if (this.blink > 0.55) {
      this.blink = 0;
      this.cursorOn = !this.cursorOn;
      dirty = true;
    }
    if (dirty) this.draw();
  }

  redraw(): void {
    this.draw();
  }

  private draw(): void {
    const { ctx } = this.surface;
    const W = TerminalScreen.W;
    const H = TerminalScreen.H;
    ctx.fillStyle = '#070b16';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = C.bar;
    ctx.fillRect(0, 0, W, 44);
    ctx.font = `500 15px ${MONO}`;
    ctx.textBaseline = 'middle';
    ctx.fillStyle = C.dim;
    ctx.fillText('TERMINAL', 20, 23);
    ctx.fillStyle = C.success;
    ctx.fillText('●', W - 32, 23);

    ctx.font = `400 17px ${MONO}`;
    let y = 76;
    for (let i = 0; i < this.shown; i++) {
      const line = TERMINAL_SCRIPT[i];
      if (line.kind === 'cmd') {
        ctx.fillStyle = C.cyan;
        ctx.fillText('$', 20, y);
        ctx.fillStyle = C.text;
        ctx.fillText(line.text, 40, y);
      } else if (line.kind === 'ok') {
        ctx.fillStyle = C.success;
        ctx.fillText(`✔ ${line.text}`, 20, y);
      } else if (line.kind === 'out') {
        ctx.fillStyle = C.dim;
        ctx.fillText(line.text, 20, y);
      }
      y += line.kind === 'gap' ? 14 : 30;
    }
    if (this.cursorOn) {
      ctx.fillStyle = C.cyan;
      ctx.fillText('$', 20, y);
      ctx.fillRect(40, y - 9, 10, 18);
    }
    upload(this.surface);
  }
}

// ── Static surfaces ─────────────────────────────────────────

/** Laptop: a personal "about" card. */
export function createLaptopScreen(content: SceneContent): { texture: CanvasTexture; redraw(): void } {
  const s = createSurface(640, 400);
  const draw = () => {
    const { ctx } = s;
    const g = ctx.createLinearGradient(0, 0, 640, 400);
    g.addColorStop(0, '#0d1630');
    g.addColorStop(1, '#05080f');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 640, 400);
    ctx.textBaseline = 'alphabetic';
    ctx.font = `800 120px ${SANS}`;
    ctx.fillStyle = '#e9eef7';
    ctx.fillText(content.initials, 48, 190);
    const w = ctx.measureText(content.initials).width;
    ctx.fillStyle = C.accent;
    ctx.fillRect(48 + w + 8, 168, 22, 22);
    ctx.font = `700 34px ${SANS}`;
    ctx.fillStyle = '#e9eef7';
    ctx.fillText(content.name, 48, 252);
    ctx.font = `400 20px ${SANS}`;
    ctx.fillStyle = '#8c98ae';
    ctx.fillText(`${content.role} · ${content.company}`, 48, 288);
    ctx.font = `500 16px ${MONO}`;
    ctx.fillStyle = C.cyan;
    ctx.fillText('ABOUT ME  →', 48, 352);
    upload(s);
  };
  draw();
  return { texture: s.texture, redraw: draw };
}

/** Phone: lock screen, or a "new message" notification while hovered. */
export function createPhoneScreen(): { texture: CanvasTexture; setAwake(awake: boolean): void; redraw(): void } {
  const s = createSurface(256, 540);
  let awake = false;
  const draw = () => {
    const { ctx } = s;
    const g = ctx.createLinearGradient(0, 0, 0, 540);
    g.addColorStop(0, '#0c1530');
    g.addColorStop(1, '#04060b');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 540);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `300 64px ${SANS}`;
    ctx.fillStyle = awake ? '#e9eef7' : '#7d8aa3';
    ctx.fillText('09:41', 128, 128);
    if (awake) {
      ctx.fillStyle = 'rgba(20, 30, 56, 0.95)';
      ctx.beginPath();
      ctx.roundRect(16, 196, 224, 110, 18);
      ctx.fill();
      ctx.fillStyle = C.accent;
      ctx.beginPath();
      ctx.arc(46, 232, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.textAlign = 'left';
      ctx.font = `600 16px ${SANS}`;
      ctx.fillStyle = '#e9eef7';
      ctx.fillText('New message', 70, 237);
      ctx.font = `400 15px ${SANS}`;
      ctx.fillStyle = '#b4bfd1';
      ctx.fillText("Let's build something", 30, 274);
      ctx.fillText('together.', 30, 294);
      ctx.textAlign = 'center';
    }
    ctx.font = `500 13px ${MONO}`;
    ctx.fillStyle = awake ? C.cyan : '#3c465c';
    ctx.fillText('TAP TO SAY HELLO', 128, 500);
    ctx.textAlign = 'left';
    upload(s);
  };
  draw();
  return {
    texture: s.texture,
    setAwake: (next: boolean) => {
      if (next === awake) return;
      awake = next;
      draw();
    },
    redraw: draw,
  };
}

/** Wall task board: one card per role (transparent background, sits on glass). */
export function createBoardTexture(content: SceneContent): { texture: CanvasTexture; redraw(): void } {
  const s = createSurface(720, 460);
  const draw = () => {
    const { ctx } = s;
    ctx.clearRect(0, 0, 720, 460);
    ctx.textBaseline = 'alphabetic';
    ctx.font = `500 18px ${MONO}`;
    ctx.fillStyle = C.cyan;
    ctx.fillText('EXPERIENCE', 36, 52);
    ctx.fillStyle = 'rgba(148,170,210,0.35)';
    ctx.fillRect(36, 66, 648, 1);
    content.experience.slice(0, 2).forEach((job, i) => {
      const y = 92 + i * 172;
      ctx.fillStyle = 'rgba(16, 26, 48, 0.88)';
      ctx.beginPath();
      ctx.roundRect(36, y, 648, 148, 16);
      ctx.fill();
      ctx.strokeStyle = i === 0 ? 'rgba(61,123,255,0.8)' : 'rgba(148,170,210,0.3)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.font = `500 16px ${MONO}`;
      ctx.fillStyle = i === 0 ? C.cyan : '#8c98ae';
      ctx.fillText(job.period.toUpperCase(), 64, y + 42);
      ctx.font = `700 34px ${SANS}`;
      ctx.fillStyle = '#e9eef7';
      ctx.fillText(job.role, 64, y + 90);
      ctx.font = `400 20px ${SANS}`;
      ctx.fillStyle = '#8c98ae';
      ctx.fillText(job.company, 64, y + 124);
    });
    upload(s);
  };
  draw();
  return { texture: s.texture, redraw: draw };
}

/** The résumé sheet on the clipboard. */
export function createPaperTexture(content: SceneContent): { texture: CanvasTexture; redraw(): void } {
  const s = createSurface(420, 580);
  const draw = () => {
    const { ctx } = s;
    ctx.fillStyle = '#e6eaf1';
    ctx.fillRect(0, 0, 420, 580);
    ctx.textBaseline = 'alphabetic';
    ctx.font = `800 30px ${SANS}`;
    ctx.fillStyle = '#0d1426';
    ctx.fillText(content.name.toUpperCase(), 32, 64);
    ctx.font = `400 16px ${SANS}`;
    ctx.fillStyle = '#4a556b';
    ctx.fillText(`${content.role} · ${content.company}`, 32, 92);
    ctx.fillStyle = C.accent;
    ctx.fillRect(32, 110, 48, 4);
    let y = 150;
    for (let block = 0; block < 4; block++) {
      ctx.fillStyle = '#9aa5ba';
      ctx.fillRect(32, y, 120, 9);
      y += 26;
      for (let line = 0; line < 4; line++) {
        ctx.fillStyle = '#c3cad8';
        ctx.fillRect(32, y, 356 - ((line * 47 + block * 31) % 110), 6);
        y += 16;
      }
      y += 18;
    }
    // Download badge
    ctx.fillStyle = C.accent;
    ctx.beginPath();
    ctx.arc(352, 520, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(352, 502);
    ctx.lineTo(352, 532);
    ctx.moveTo(340, 520);
    ctx.lineTo(352, 532);
    ctx.lineTo(364, 520);
    ctx.stroke();
    ctx.font = `600 16px ${MONO}`;
    ctx.fillStyle = '#0d1426';
    ctx.fillText('PDF', 32, 528);
    upload(s);
  };
  draw();
  return { texture: s.texture, redraw: draw };
}

/** A framed certificate on the bookshelf (text only, no issuer logos). */
export function createCertificateTexture(title: string, issuer: string): { texture: CanvasTexture; redraw(): void } {
  const s = createSurface(340, 250);
  const draw = () => {
    const { ctx } = s;
    ctx.fillStyle = '#0d1426';
    ctx.fillRect(0, 0, 340, 250);
    ctx.strokeStyle = 'rgba(200,160,76,0.75)';
    ctx.lineWidth = 3;
    ctx.strokeRect(14, 14, 312, 222);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `500 13px ${MONO}`;
    ctx.fillStyle = '#c8a04c';
    ctx.fillText('CERTIFICATE', 170, 58);
    ctx.font = `700 22px ${SANS}`;
    ctx.fillStyle = '#e9eef7';
    wrap(ctx, title, 170, 104, 270, 28);
    ctx.font = `400 15px ${SANS}`;
    ctx.fillStyle = '#8c98ae';
    ctx.fillText(issuer, 170, 206);
    ctx.textAlign = 'left';
    upload(s);
  };
  draw();
  return { texture: s.texture, redraw: draw };
}

/** Soft radial glow used for the light spill on the wall. */
export function createGlowTexture(color: string): CanvasTexture {
  const s = createSurface(256, 256);
  const g = s.ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  s.ctx.fillStyle = g;
  s.ctx.fillRect(0, 0, 256, 256);
  upload(s);
  return s.texture;
}

function wrap(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, max: number, lh: number): void {
  const words = text.split(' ');
  let line = '';
  let row = 0;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > max && line) {
      ctx.fillText(line, x, y + row * lh);
      line = word;
      row++;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, y + row * lh);
}
