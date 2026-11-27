import type { ReactNode } from 'react';
import { withAppLocale } from '@/lib/appLinks';

/**
 * Minimalny renderer Markdowna dla release notes z GitHuba (pole `body`
 * dokumentu `release`). Obsluguje to, czego uzywa sekcja publiczna release'u:
 * naglowki, listy (takze zagniezdzone i numerowane), akapity, cytaty, linie
 * poziome, bloki kodu oraz inline: **pogrubienie**, *kursywe*, ~~skreslenie~~,
 * `kod`, [linki](https://...) i gole adresy http(s).
 *
 * Bezpieczenstwo: wynik to wylacznie elementy Reacta - surowy HTML z tresci
 * renderuje sie jako tekst, a linki przechodza tylko z http(s), mailto i
 * sciezkami wzglednymi (bez `javascript:` itp.). Dlatego bez zaleznosci typu
 * react-markdown i bez dangerouslySetInnerHTML.
 */

type ListItem = { text: string; children: ListBlock[] };
type ListBlock = { type: 'list'; ordered: boolean; start: number; items: ListItem[] };
type Block =
  | { type: 'heading'; level: number; text: string }
  | { type: 'paragraph'; lines: string[] }
  | { type: 'quote'; lines: string[] }
  | { type: 'code'; text: string }
  | { type: 'rule' }
  | ListBlock;

const HEADING = /^ {0,3}(#{1,6})\s+(.*?)(?:\s+#+)?\s*$/;
const RULE = /^ {0,3}([-*_])(?:\s*\1){2,}\s*$/;
const FENCE = /^ {0,3}(`{3,}|~{3,})/;
const QUOTE = /^ {0,3}>\s?(.*)$/;
const LIST_ITEM = /^(\s*)([-*+]|\d{1,9}[.)])\s+(.*)$/;

function startsBlock(line: string): boolean {
  return HEADING.test(line) || RULE.test(line) || FENCE.test(line) || QUOTE.test(line) || LIST_ITEM.test(line);
}

function parseList(lines: string[], from: number): { block: ListBlock; next: number } {
  const first = LIST_ITEM.exec(lines[from])!;
  const root: ListBlock = {
    type: 'list',
    ordered: /\d/.test(first[2]),
    start: Number.parseInt(first[2], 10) || 1,
    items: [],
  };
  // Stos otwartych list: wcieciem rozstrzygamy, czy element jest zagniezdzony
  const stack: { indent: number; list: ListBlock }[] = [{ indent: first[1].length, list: root }];

  let i = from;
  while (i < lines.length) {
    const line = lines[i];

    if (line.trim() === '') {
      // Pusta linia konczy liste, chyba ze dalej jest kolejny element albo wciete kontynuowanie
      const nextLine = lines[i + 1];
      if (nextLine !== undefined && (LIST_ITEM.test(nextLine) || /^\s{2,}\S/.test(nextLine))) {
        i += 1;
        continue;
      }
      break;
    }

    const item = LIST_ITEM.exec(line);
    if (item) {
      const indent = item[1].length;
      while (stack.length > 1 && indent < stack[stack.length - 1].indent) stack.pop();

      const top = stack[stack.length - 1];
      const parentItem = top.list.items[top.list.items.length - 1];
      const isNested = indent >= top.indent + 2 && parentItem;
      // Zmiana "-" <-> "1." na najwyzszym poziomie zaczyna nowa liste
      if (!isNested && stack.length === 1 && /\d/.test(item[2]) !== root.ordered) break;
      if (isNested) {
        const nested: ListBlock = {
          type: 'list',
          ordered: /\d/.test(item[2]),
          start: Number.parseInt(item[2], 10) || 1,
          items: [{ text: item[3], children: [] }],
        };
        parentItem.children.push(nested);
        stack.push({ indent, list: nested });
      } else {
        top.list.items.push({ text: item[3], children: [] });
      }
      i += 1;
      continue;
    }

    // Nowy blok (naglowek, cytat...) bez wciecia konczy liste
    if (!/^\s/.test(line) && startsBlock(line)) break;

    // Kontynuacja tekstu ostatniego elementu (wcieta albo "leniwa")
    const top = stack[stack.length - 1].list;
    const last = top.items[top.items.length - 1];
    last.text += `\n${line.trim()}`;
    i += 1;
  }

  return { block: root, next: i };
}

function parseBlocks(markdown: string): Block[] {
  // Tab = 4 spacje: wciecia list licza sie w znakach
  const lines = markdown.replace(/\r\n?/g, '\n').replace(/\t/g, '    ').split('\n');
  const blocks: Block[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (line.trim() === '') {
      i += 1;
      continue;
    }

    const fence = FENCE.exec(line);
    if (fence) {
      const code: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trimStart().startsWith(fence[1])) {
        code.push(lines[i]);
        i += 1;
      }
      blocks.push({ type: 'code', text: code.join('\n') });
      i += 1;
      continue;
    }

    const heading = HEADING.exec(line);
    if (heading) {
      blocks.push({ type: 'heading', level: heading[1].length, text: heading[2] });
      i += 1;
      continue;
    }

    if (RULE.test(line)) {
      blocks.push({ type: 'rule' });
      i += 1;
      continue;
    }

    if (LIST_ITEM.test(line)) {
      const { block, next } = parseList(lines, i);
      blocks.push(block);
      i = next;
      continue;
    }

    if (QUOTE.test(line)) {
      const quote: string[] = [];
      let match: RegExpExecArray | null;
      while (i < lines.length && (match = QUOTE.exec(lines[i]))) {
        quote.push(match[1]);
        i += 1;
      }
      blocks.push({ type: 'quote', lines: quote });
      continue;
    }

    const paragraph: string[] = [];
    while (i < lines.length && lines[i].trim() !== '' && !startsBlock(lines[i])) {
      paragraph.push(lines[i].trim());
      i += 1;
    }
    blocks.push({ type: 'paragraph', lines: paragraph });
  }

  return blocks;
}

function safeHref(raw: string): string | null {
  const href = raw.trim();
  if (/^(https?:|mailto:)/i.test(href)) return href;
  if (/^[/#](?!\/)/.test(href)) return href;
  return null;
}

// Kolejnosc alternatyw = priorytet: escape, kod, link, pogrubienie, skreslenie, kursywa, goly URL
const INLINE =
  /\\([\\`*_{}[\]()#+\-.!~>|])|(`+)([^`]|[^`][\s\S]*?[^`])\2(?!`)|!?\[([^\]]+)\]\(\s*<?([^)\s>]+)>?(?:\s+["'][^"']*["'])?\s*\)|(\*\*|__)(?=\S)([\s\S]*?\S)\6|~~(?=\S)([\s\S]*?\S)~~|([*_])(?=\S)([\s\S]*?\S)\9|(https?:\/\/[^\s<]*[^\s<.,:;"')\]!?])/g;

const linkClass =
  'text-dark font-medium underline decoration-accent decoration-2 underline-offset-[3px] hover:opacity-60 transition-opacity break-words';

function renderLink(href: string, children: ReactNode, key: string, locale: string): ReactNode {
  const isExternal = /^https?:/i.test(href);
  return (
    <a
      key={key}
      href={withAppLocale(href, locale)}
      target={isExternal ? '_blank' : undefined}
      rel={isExternal ? 'noopener noreferrer' : undefined}
      className={linkClass}
    >
      {children}
    </a>
  );
}

function renderInline(text: string, locale: string, keyPrefix = 'i'): ReactNode[] {
  const out: ReactNode[] = [];
  const re = new RegExp(INLINE.source, 'g');
  let cursor = 0;
  let match: RegExpExecArray | null;

  const pushText = (value: string) => {
    if (!value) return;
    // GitHub renderuje pojedynczy znak nowej linii w release notes jako <br>
    value.split('\n').forEach((part, idx) => {
      if (idx > 0) out.push(<br key={`${keyPrefix}-br-${out.length}`} />);
      if (part) out.push(part);
    });
  };

  while ((match = re.exec(text))) {
    const [whole] = match;
    const start = match.index;
    const key = `${keyPrefix}-${start}`;

    // `_` wewnatrz slowa (snake_case) to nie kursywa
    if (match[9] === '_' || match[6] === '__') {
      const before = text[start - 1] ?? '';
      const after = text[start + whole.length] ?? '';
      if (/\w/.test(before) || /\w/.test(after)) {
        re.lastIndex = start + 1;
        continue;
      }
    }

    pushText(text.slice(cursor, start));
    cursor = start + whole.length;

    if (match[1] !== undefined) {
      out.push(match[1]);
    } else if (match[3] !== undefined) {
      out.push(
        <code key={key} className="bg-surface-2 text-dark px-1.5 py-0.5 rounded text-[0.875em] font-mono">
          {match[3].trim()}
        </code>,
      );
    } else if (match[4] !== undefined) {
      const href = safeHref(match[5]);
      const label = renderInline(match[4], locale, key);
      out.push(href ? renderLink(href, label, key, locale) : <span key={key}>{label}</span>);
    } else if (match[7] !== undefined) {
      out.push(
        <strong key={key} className="font-semibold text-dark">
          {renderInline(match[7], locale, key)}
        </strong>,
      );
    } else if (match[8] !== undefined) {
      out.push(<del key={key}>{renderInline(match[8], locale, key)}</del>);
    } else if (match[10] !== undefined) {
      out.push(
        <em key={key} className="italic text-dark/80">
          {renderInline(match[10], locale, key)}
        </em>,
      );
    } else if (match[11] !== undefined) {
      out.push(renderLink(match[11], match[11], key, locale));
    }
  }

  pushText(text.slice(cursor));
  return out;
}

function renderList(list: ListBlock, locale: string, key: string): ReactNode {
  const items = list.items.map((item, idx) => {
    const itemKey = `${key}-${idx}`;
    const children = item.children.map((child, cIdx) => renderList(child, locale, `${itemKey}-${cIdx}`));
    if (list.ordered) {
      return (
        <li key={itemKey} className="text-dark/75 leading-[1.8] pl-1">
          {renderInline(item.text, locale, itemKey)}
          {children}
        </li>
      );
    }
    return (
      <li key={itemKey} className="flex items-start gap-3 text-dark/75 leading-[1.8]">
        <span className="mt-[0.7em] w-1.5 h-1.5 rounded-full bg-accent shrink-0" aria-hidden="true" />
        <div className="min-w-0">
          {renderInline(item.text, locale, itemKey)}
          {children}
        </div>
      </li>
    );
  });

  return list.ordered ? (
    <ol
      key={key}
      start={list.start !== 1 ? list.start : undefined}
      className="my-4 space-y-2 list-decimal list-outside pl-6"
    >
      {items}
    </ol>
  ) : (
    <ul key={key} className="my-4 space-y-2">
      {items}
    </ul>
  );
}

export function ReleaseNotesMarkdown({ markdown, locale }: { markdown: string; locale: string }) {
  const blocks = parseBlocks(markdown);

  return (
    <>
      {blocks.map((block, idx) => {
        const key = `b${idx}`;
        switch (block.type) {
          // Tytul release'u to H2 strony - naglowki z tresci schodza nizej
          case 'heading':
            return block.level <= 3 ? (
              <h3 key={key} className="font-display text-xl md:text-2xl text-dark mt-8 mb-3 leading-snug first:mt-0">
                {renderInline(block.text, locale, key)}
              </h3>
            ) : (
              <h4 key={key} className="font-semibold text-base text-dark mt-6 mb-2 first:mt-0">
                {renderInline(block.text, locale, key)}
              </h4>
            );
          case 'paragraph':
            return (
              <p key={key} className="text-base text-dark/75 leading-[1.8] my-4 first:mt-0">
                {renderInline(block.lines.join('\n'), locale, key)}
              </p>
            );
          case 'quote':
            return (
              <blockquote key={key} className="border-l-[3px] border-accent pl-5 my-6 text-dark/65 leading-relaxed">
                {renderInline(block.lines.join('\n'), locale, key)}
              </blockquote>
            );
          case 'code':
            return (
              <pre key={key} className="my-6 overflow-x-auto rounded-xl bg-surface-2 p-4 text-sm text-dark">
                <code>{block.text}</code>
              </pre>
            );
          case 'rule':
            return <hr key={key} className="my-8 border-dark/8" />;
          case 'list':
            return renderList(block, locale, key);
        }
      })}
    </>
  );
}
