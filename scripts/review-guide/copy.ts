// Reads the words a student can see (or hear, with a screen reader) straight
// out of the app's source, so the guide's on-screen text can't go stale.

import ts from 'typescript';

export interface Copy {
  kind: 'text' | 'label'; // a label names a control or a picture
  text: string;
}

// props and keys whose value names something
const LABELS = new Set([
  'alt',
  'aria-label',
  'ariaLabel',
  'header',
  'label',
  'placeholder',
  'title',
]);
const NAMES = new Set([...LABELS, 'action', 'description', 'name', 'topic']);
// never words for a student
const SKIPPED_PROPS = new Set([
  'as',
  'className',
  'd',
  'fill',
  'href',
  'id',
  'key',
  'match',
  'menuClassName',
  'panelClassName',
  'points',
  'rel',
  'stroke',
  'style',
  'transform',
  'viewBox',
]);
const SKIPPED_CALLS = new Set(['cn', 'matchAll', 'querySelector', 'require']);

const tidy = (text: string) => text.replace(/\s+/g, ' ').trim();
const hasWords = (text: string) =>
  /\p{L}/u.test(text.replace(/\{[^}]*\}/g, ''));

// a sentence or phrase rather than an id, a class list or a color
const isProse = (text: string) =>
  /\s/.test(text.trim()) &&
  /^[\p{Lu}{“‘…(]/u.test(text) &&
  /\p{Ll}{2}/u.test(text.replace(/\{[^}]*\}/g, '')) &&
  !/(^|\s)[a-z]+-(\[|\d)|[<>]|;\S|px\b|^\(prefers-/.test(text);

// a line of working, e.g. n = {v} mol
const isEquation = (text: string) =>
  / = /.test(text) && /\{[^}]+\}/.test(text) && !/[<>;&|]/.test(text);

const isText = (n: ts.Node): n is ts.StringLiteralLike =>
  ts.isStringLiteralLike(n);

/** A value in a sentence, as a readable placeholder: {electrode}, {villain name} */
function placeholder(e: ts.Expression): string {
  if (isText(e)) return e.text;
  if (ts.isTemplateExpression(e)) return template(e);
  if (ts.isParenthesizedExpression(e)) return placeholder(e.expression);
  if (ts.isNonNullExpression(e) || ts.isAsExpression(e))
    return placeholder(e.expression);
  if (ts.isConditionalExpression(e)) {
    const [yes, no] = [placeholder(e.whenTrue), placeholder(e.whenFalse)];
    if (!yes || !no) return `(${yes || no})`;
    return `(${yes} / ${no})`;
  }
  if (ts.isCallExpression(e)) {
    // format(x) is about x; x.toFixed(2) is too
    if (ts.isPropertyAccessExpression(e.expression))
      return placeholder(e.expression.expression);
    return e.arguments.length
      ? placeholder(e.arguments[0])
      : placeholder(e.expression);
  }
  if (ts.isBinaryExpression(e)) {
    const op = e.operatorToken.kind;
    if (
      op === ts.SyntaxKind.AmpersandAmpersandToken ||
      op === ts.SyntaxKind.BarBarToken
    )
      return `(${placeholder(e.right)})`;
    return placeholder(ts.isNumericLiteral(e.left) ? e.right : e.left);
  }
  const words = (name: string) =>
    name
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .replace(/_/g, ' ')
      .toLowerCase();
  if (ts.isPropertyAccessExpression(e)) {
    const last = words(e.name.text);
    const owner = e.expression;
    // "name" alone says little: whose?
    if (['name', 'text', 'length', 'value'].includes(last)) {
      const of = ts.isPropertyAccessExpression(owner)
        ? owner.name.text
        : ts.isIdentifier(owner)
          ? owner.text
          : '';
      if (of.length > 1) return `{${words(of)} ${last}}`;
    }
    return `{${last}}`;
  }
  if (ts.isElementAccessExpression(e)) return placeholder(e.expression);
  if (ts.isIdentifier(e)) return `{${words(e.text)}}`;
  return '{…}';
}

const template = (e: ts.TemplateExpression) =>
  e.head.text +
  e.templateSpans
    .map((s) => placeholder(s.expression) + s.literal.text)
    .join('');

/** 'a' + b + 'c' as one sentence, or null if it isn't one */
function joined(e: ts.Expression): string | null {
  if (ts.isParenthesizedExpression(e)) return joined(e.expression);
  if (
    !ts.isBinaryExpression(e) ||
    e.operatorToken.kind !== ts.SyntaxKind.PlusToken
  )
    return null;
  const side = (s: ts.Expression) => joined(s) ?? placeholder(s);
  const text = side(e.left) + side(e.right);
  return isProse(text) ? text : null;
}

const wordsOf = (e: ts.Expression) =>
  isText(e) ? e.text : ts.isTemplateExpression(e) ? template(e) : null;

type JsxParent = ts.JsxElement | ts.JsxFragment;
const isParent = (n: ts.Node): n is JsxParent =>
  ts.isJsxElement(n) || ts.isJsxFragment(n);

/** An element's children as one line, inline elements and all */
function line(parent: JsxParent): string {
  return parent.children
    .map((c) => {
      if (ts.isJsxText(c)) return c.text.replace(/\s*\n\s*/g, '\n');
      if (ts.isJsxExpression(c)) {
        if (!c.expression) return '';
        // JSX nested in an expression is read on its own
        return containsJsx(c.expression) ? '' : placeholder(c.expression);
      }
      return isParent(c) ? line(c) : '';
    })
    .join('');
}

function containsJsx(n: ts.Node): boolean {
  if (isParent(n) || ts.isJsxSelfClosingElement(n)) return true;
  return !!ts.forEachChild(n, (c) => containsJsx(c) || undefined);
}

const decode = (text: string) =>
  text.replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&amp;/g, '&');

const propertyName = (n: ts.PropertyName) =>
  ts.isIdentifier(n) || ts.isStringLiteral(n) ? n.text : '';

export function extractCopy(
  code: string,
  name = 'copy.tsx',
  { errors = false } = {}, // keep thrown messages, where a page shows them
): Copy[] {
  const file = ts.createSourceFile(
    name,
    code,
    ts.ScriptTarget.Latest,
    true,
    // a plain .ts file's <T> is a type, not an element
    name.endsWith('.ts') ? ts.ScriptKind.TS : ts.ScriptKind.TSX,
  );
  const found: Copy[] = [];
  const add = (kind: Copy['kind'], raw: string) => {
    const text = tidy(decode(raw));
    if (hasWords(text) && !found.some((f) => f.text === text))
      found.push({ kind, text });
  };

  // strings inside a value that's certainly words: each branch of a choice
  const addValue = (kind: Copy['kind'], e: ts.Node) => {
    if (ts.isConditionalExpression(e)) {
      addValue(kind, e.whenTrue);
      addValue(kind, e.whenFalse);
      return;
    }
    if (ts.isParenthesizedExpression(e)) return addValue(kind, e.expression);
    const words = ts.isExpression(e) ? wordsOf(e) : null;
    if (words !== null) add(kind, words);
    else visit(e);
  };

  const visit = (n: ts.Node): void => {
    if (
      ts.isImportDeclaration(n) ||
      ts.isExportDeclaration(n) ||
      ts.isTypeNode(n) ||
      ts.isInterfaceDeclaration(n) ||
      ts.isTypeAliasDeclaration(n) ||
      (ts.isThrowStatement(n) && !errors)
    )
      return;

    // { right: '…', wrong: '…' }[verdict]: the lines, not the key
    if (ts.isElementAccessExpression(n)) return visit(n.expression);

    if (ts.isJsxAttribute(n)) {
      const name = n.name.getText();
      if (SKIPPED_PROPS.has(name) || name.startsWith('data-')) return;
      const value = n.initializer;
      if (!value) return;
      const inner = ts.isJsxExpression(value) ? value.expression : value;
      if (!inner) return;
      if (NAMES.has(name)) addValue(LABELS.has(name) ? 'label' : 'text', inner);
      else visit(inner);
      return;
    }

    if (isParent(n)) {
      if (ts.isJsxElement(n)) visit(n.openingElement.attributes);
      const worded = n.children.some(
        (c) => ts.isJsxText(c) && /\p{L}/u.test(c.text),
      );
      if (worded) {
        add('text', line(n));
        const inside = (c: ts.Node): void => {
          if (isParent(c)) {
            if (ts.isJsxElement(c)) visit(c.openingElement.attributes);
            c.children.forEach(inside);
          } else if (ts.isJsxSelfClosingElement(c)) visit(c);
          else if (ts.isJsxExpression(c) && c.expression) {
            if (containsJsx(c.expression)) visit(c.expression);
          }
        };
        n.children.forEach(inside);
        return;
      }
      n.children.forEach((c) => {
        if (ts.isJsxExpression(c) && c.expression) {
          // <Button>{last ? 'Finish' : 'Next leg'}</Button>
          addValue('text', c.expression);
        } else visit(c);
      });
      return;
    }

    if (ts.isCallExpression(n)) {
      const callee = n.expression;
      const name = ts.isPropertyAccessExpression(callee)
        ? callee.name.text
        : callee.getText();
      if (SKIPPED_CALLS.has(name)) return;
    }

    if (ts.isPropertyAssignment(n)) {
      const name = propertyName(n.name);
      if (SKIPPED_PROPS.has(name)) return;
      if (NAMES.has(name)) return addValue('text', n.initializer);
      // a one-word label, e.g. { ionic: 'Ionic' }
      if (
        isText(n.initializer) &&
        /^\p{Lu}\p{Ll}{2,}$/u.test(n.initializer.text)
      )
        return add('text', n.initializer.text);
      return visit(n.initializer);
    }

    if (ts.isBinaryExpression(n)) {
      const text = joined(n);
      if (text) return add('text', text);
    }

    if (ts.isTemplateExpression(n)) {
      const text = template(n);
      if (isProse(text) || isEquation(text)) add('text', text);
      else n.templateSpans.forEach((s) => visit(s.expression));
      return;
    }
    if (isText(n)) {
      if (isProse(n.text)) add('text', n.text);
      return;
    }
    ts.forEachChild(n, visit);
  };
  visit(file);
  return found;
}
