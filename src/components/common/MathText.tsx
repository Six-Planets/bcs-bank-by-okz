/**
 * MathText — tiny, dependency-free renderer for the LaTeX that appears in the
 * BCS question bank (\frac, \sqrt, ^, _, \times, \pi, \Rightarrow ...).
 * Plain text (the vast majority of questions) takes a zero-cost fast path.
 */
import React, { memo } from 'react';

const SYMBOLS: Record<string, string> = {
  times: '×', div: '÷', cdot: '·', pm: '±', mp: '∓',
  pi: 'π', theta: 'θ', alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', Delta: 'Δ',
  lambda: 'λ', mu: 'μ', sigma: 'σ', Sigma: 'Σ', omega: 'ω', phi: 'φ', varphi: 'φ',
  infty: '∞', le: '≤', leq: '≤', ge: '≥', geq: '≥', neq: '≠', ne: '≠', approx: '≈',
  propto: '∝', cup: '∪', cap: '∩', subset: '⊂', subseteq: '⊆', in: '∈', notin: '∉',
  angle: '∠', degree: '°', circ: '°', because: '∵', therefore: '∴',
  Rightarrow: '⇒', rightarrow: '→', to: '→', Leftarrow: '⇐', leftarrow: '←',
  Leftrightarrow: '⇔', leftrightarrow: '↔', implies: '⇒',
  log: 'log', ln: 'ln', sin: 'sin', cos: 'cos', tan: 'tan', cot: 'cot', sec: 'sec', cosec: 'cosec', csc: 'csc',
  left: '', right: '', displaystyle: '', quad: ' ', qquad: '  ',
  ',': ' ', ';': ' ', ':': ' ', '!': '', ' ': ' ',
  '%': '%', '{': '{', '}': '}', $: '$', '&': '&', '#': '#', _: '_',
};

const DIGIT_OR_WORD = /[0-9০-৯A-Za-z.]/;

/** Quick check: does this string contain anything we need to typeset? */
function needsMath(s: string): boolean {
  return /\\|\^|_\{|[A-Za-z0-9০-৯)]_[A-Za-z0-9০-৯]/.test(s);
}

type Node = React.ReactNode;

class Parser {
  private i = 0;
  private key = 0;
  constructor(private s: string) {}

  private k() {
    return this.key++;
  }

  /** Parse until end or until a closing '}' (consumed by caller). */
  parseSeq(stopAtBrace = false): Node[] {
    const out: Node[] = [];
    let buf = '';
    const flush = () => {
      if (buf) {
        out.push(buf);
        buf = '';
      }
    };
    while (this.i < this.s.length) {
      const c = this.s[this.i];
      if (c === '}' && stopAtBrace) break;
      if (c === '\\') {
        flush();
        out.push(this.parseCommand());
        continue;
      }
      if (c === '{') {
        // bare group
        this.i++;
        const inner = this.parseSeq(true);
        if (this.s[this.i] === '}') this.i++;
        flush();
        out.push(<React.Fragment key={this.k()}>{inner}</React.Fragment>);
        continue;
      }
      if (c === '^') {
        flush();
        this.i++;
        out.push(<sup key={this.k()} className="mx-sup">{this.parseScript()}</sup>);
        continue;
      }
      if (c === '_' && this.isSubscript()) {
        flush();
        this.i++;
        out.push(<sub key={this.k()} className="mx-sub">{this.parseScript()}</sub>);
        continue;
      }
      if (c === '$') {
        // inline math delimiters: drop them
        this.i++;
        continue;
      }
      buf += c;
      this.i++;
    }
    flush();
    return out;
  }

  /** '_' is a subscript only when it is clearly math (x_1, a_{n}), never a fill-in blank "____". */
  private isSubscript(): boolean {
    const prev = this.s[this.i - 1] ?? '';
    const next = this.s[this.i + 1] ?? '';
    if (next === '{') return true;
    if (next === '_' || prev === '_') return false;
    return DIGIT_OR_WORD.test(prev) && /[0-9০-৯A-Za-z]/.test(next);
  }

  /** Argument after ^ or _: {group}, \command, or a short run like 2, -1, n, 10. */
  private parseScript(): Node[] {
    const c = this.s[this.i];
    if (c === '{') return this.parseGroup();
    if (c === '\\') return [this.parseCommand()];
    let run = '';
    if (c === '-' || c === '+' || c === '−') {
      run += c;
      this.i++;
    }
    if (/[0-9০-৯]/.test(this.s[this.i] ?? '')) {
      while (this.i < this.s.length && /[0-9০-৯.]/.test(this.s[this.i])) run += this.s[this.i++];
    } else if (this.i < this.s.length && !/\s/.test(this.s[this.i])) {
      run += this.s[this.i++];
    }
    return [run];
  }

  /** {...} group (or a single token if no brace). */
  private parseGroup(): Node[] {
    if (this.s[this.i] === '{') {
      this.i++;
      const inner = this.parseSeq(true);
      if (this.s[this.i] === '}') this.i++;
      return inner;
    }
    while (this.s[this.i] === ' ') this.i++;
    if (this.s[this.i] === '\\') return [this.parseCommand()];
    return this.i < this.s.length ? [this.s[this.i++]] : [];
  }

  private parseCommand(): Node {
    this.i++; // skip backslash
    let name = '';
    if (/[A-Za-z]/.test(this.s[this.i] ?? '')) {
      while (this.i < this.s.length && /[A-Za-z]/.test(this.s[this.i])) name += this.s[this.i++];
    } else if (this.i < this.s.length) {
      name = this.s[this.i++];
    }

    switch (name) {
      case 'frac':
      case 'dfrac':
      case 'tfrac': {
        const num = this.parseGroup();
        const den = this.parseGroup();
        return (
          <span key={this.k()} className="mx-frac" role="math">
            <span className="mx-num">{num}</span>
            <span className="mx-den">{den}</span>
          </span>
        );
      }
      case 'sqrt': {
        let index: Node[] | null = null;
        if (this.s[this.i] === '[') {
          const end = this.s.indexOf(']', this.i);
          if (end > this.i) {
            index = [this.s.slice(this.i + 1, end)];
            this.i = end + 1;
          }
        }
        const body = this.parseGroup();
        return (
          <span key={this.k()} className="mx-sqrt">
            {index && <sup className="mx-root-index">{index}</sup>}
            <span className="mx-radical">√</span>
            <span className="mx-radicand">{body}</span>
          </span>
        );
      }
      case 'text':
      case 'mathrm':
      case 'mathbf':
      case 'textbf':
      case 'operatorname':
        return <React.Fragment key={this.k()}>{this.parseGroup()}</React.Fragment>;
      case 'overline':
      case 'bar':
        return (
          <span key={this.k()} className="mx-overline">
            {this.parseGroup()}
          </span>
        );
      default: {
        if (name in SYMBOLS) {
          const sym = SYMBOLS[name];
          // function names read better with a thin space before their argument
          return /^[a-z]{2,}$/.test(sym) ? `${sym} ` : sym;
        }
        // Unknown command: show its name rather than a stray backslash
        return name;
      }
    }
  }
}

function normalize(s: string): string {
  return s
    .replace(/\\n(?![a-z])/g, '\n') // literal "\n" stored as text
    .replace(/\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
}

export const MathText = memo(function MathText({ text }: { text: string | null | undefined }) {
  if (!text) return null;
  const s = normalize(String(text));
  if (!needsMath(s)) return <>{s}</>;
  try {
    return <>{new Parser(s).parseSeq()}</>;
  } catch {
    return <>{s}</>;
  }
});

export default MathText;
