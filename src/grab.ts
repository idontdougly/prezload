import { getFiberFromHostInstance } from 'bippy';
import { getOwnerStack, normalizeFileName } from 'bippy/source';
import type { StackFrame } from 'bippy/source';
import { registerPlugin, Plugin } from 'react-grab';

type OwnerStackFrame = {
  functionName: string;
  fileName?: string;
  lineNumber?: number;
  columnNumber?: number;
};

function getOwnerFrameKey(frame: OwnerStackFrame) {
  return `${frame.functionName}:${frame.fileName ?? ''}:${frame.lineNumber ?? 0}:${frame.columnNumber ?? 0}`;
}

function normalizeOwnerFrame(frame: StackFrame): OwnerStackFrame | null {
  const functionName = frame.functionName?.trim() || '<anonymous>';
  const fileName = frame.fileName ? normalizeFileName(frame.fileName) : undefined;
  if (!functionName && !fileName) return null;
  return { functionName, fileName: fileName || undefined, lineNumber: frame.lineNumber ?? undefined, columnNumber: frame.columnNumber ?? undefined };
}

const REACT_OWNER_FRAME_NAMES = new Set(['Fragment', 'Lazy', 'Memo', 'Profiler', 'StrictMode', 'Suspense', 'SuspenseList']);

function isReactOwnerFrame(functionName: string) {
  return REACT_OWNER_FRAME_NAMES.has(functionName.trim().replace(/^<|>$/g, '').replace(/^React\./, ''));
}

function isProjectOwnerFrame(frame: OwnerStackFrame) {
  const n = (frame.fileName ?? '').replace(/\\/g, '/').toLowerCase();
  if (!n) return true;
  if (n.includes('/node_modules/') || n.startsWith('node_modules/')) return false;
  return n.includes('/src/') || n.startsWith('src/');
}

async function getOwnerFramesForElement(element: Element) {
  const fiber = getFiberFromHostInstance(element as HTMLElement);
  if (!fiber) return [];
  const ownerStack = await getOwnerStack(fiber, true);
  const frames: OwnerStackFrame[] = [];
  const seen = new Set<string>();
  for (const frame of ownerStack) {
    const f = normalizeOwnerFrame(frame);
    if (!f) continue;
    const key = getOwnerFrameKey(f);
    if (seen.has(key)) continue;
    seen.add(key);
    if (!isReactOwnerFrame(f.functionName) && isProjectOwnerFrame(f)) frames.push(f);
  }
  return frames;
}

const plugin: Plugin = {
  name: 'grab-plugin',
  hooks: {
    async transformCopyContent(content, elements) {
      const frames = await getOwnerFramesForElement(elements.at(0)!);
      const formatted = frames.map(f =>
        `  in ${f.functionName}${f.fileName ? ` (at ${f.fileName}:${f.lineNumber}:${f.columnNumber})` : ''}\n`
      );
      return [...content, '\n\nRelevant components:\n', ...formatted].join('');
    },
  },
};

registerPlugin(plugin);
export {};
