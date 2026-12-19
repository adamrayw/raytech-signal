'use client'

import { Fragment, type ReactNode } from 'react'

interface ListItem {
  text: string
  depth: number
}

interface ListNode {
  text: string
  children: ListNode[]
}

type Block =
  | { kind: 'code'; lang: string; text: string }
  | { kind: 'heading'; level: number; text: string }
  | { kind: 'hr' }
  | { kind: 'quote'; lines: string[] }
  | { kind: 'list'; ordered: boolean; items: ListItem[] }
  | { kind: 'paragraph'; lines: string[] }

const FENCE_RE = /^\s*```(\w*)\s*$/
const HEADING_RE = /^\s{0,3}(#{1,6})\s+(.*)$/
const HR_RE = /^\s{0,3}([-*_])\s*(?:\1\s*){2,}$/
const QUOTE_RE = /^\s{0,3}>\s?/
const LIST_ITEM_RE = /^(\s*)([-*+•‣◦]|\d{1,9}[.)])\s+(.*)$/
const INLINE_SOURCE =
  '(`[^`\\n]+`|\\*\\*\\*[^*\\n]+\\*\\*\\*|\\*\\*[^*\\n]+\\*\\*|\\*[^*\\n]+\\*|~~[^~\\n]+~~|\\[[^\\]\\n]+\\]\\([^)\\s]+\\))'

function isListItem(line: string) {
  return LIST_ITEM_RE.test(line)
}

function isOrderedMarker(marker: string) {
  return /\d/.test(marker)
}

function parseBlocks(content: string): Block[] {
  const lines = content.replace(/\r\n?/g, '\n').split('\n')
  const blocks: Block[] = []
  let i = 0

  while (i < lines.length) {
    const line = lines[i]

    if (!line.trim()) {
      i += 1
      continue
    }

    const fence = line.match(FENCE_RE)
    if (fence) {
      const codeLines: string[] = []
      i += 1
      while (i < lines.length && !/^\s*```\s*$/.test(lines[i])) {
        codeLines.push(lines[i])
        i += 1
      }
      if (i < lines.length) i += 1
      blocks.push({ kind: 'code', lang: fence[1] || '', text: codeLines.join('\n') })
      continue
    }

    const heading = line.match(HEADING_RE)
    if (heading) {
      blocks.push({ kind: 'heading', level: heading[1].length, text: heading[2].trim() })
      i += 1
      continue
    }

    if (HR_RE.test(line)) {
      blocks.push({ kind: 'hr' })
      i += 1
      continue
    }

    if (QUOTE_RE.test(line)) {
      const quoteLines: string[] = []
      while (i < lines.length && QUOTE_RE.test(lines[i])) {
        quoteLines.push(lines[i].replace(QUOTE_RE, ''))
        i += 1
      }
      blocks.push({ kind: 'quote', lines: quoteLines })
      continue
    }

    const listMatch = line.match(LIST_ITEM_RE)
    if (listMatch) {
      const ordered = isOrderedMarker(listMatch[2])
      const items: ListItem[] = []

      while (i < lines.length) {
        const item = lines[i].match(LIST_ITEM_RE)

        if (!item) {
          // Izinkan satu baris kosong di antara item list yang sama.
          if (!lines[i].trim() && i + 1 < lines.length) {
            const next = lines[i + 1].match(LIST_ITEM_RE)
            if (next && isOrderedMarker(next[2]) === ordered) {
              i += 1
              continue
            }
          }
          break
        }

        if (isOrderedMarker(item[2]) !== ordered) break

        const indent = item[1].replace(/\t/g, '    ').length
        items.push({
          text: item[3],
          depth: Math.min(4, Math.floor(indent / 2)),
        })
        i += 1
      }

      blocks.push({ kind: 'list', ordered, items })
      continue
    }

    const paragraphLines: string[] = []
    while (i < lines.length) {
      const current = lines[i]
      if (
        !current.trim() ||
        FENCE_RE.test(current) ||
        HEADING_RE.test(current) ||
        HR_RE.test(current) ||
        QUOTE_RE.test(current) ||
        isListItem(current)
      ) {
        break
      }
      paragraphLines.push(current)
      i += 1
    }
    blocks.push({ kind: 'paragraph', lines: paragraphLines })
  }

  return blocks
}

function buildListTree(items: ListItem[]): ListNode[] {
  const roots: ListNode[] = []
  const stack: { depth: number; node: ListNode }[] = []

  for (const item of items) {
    const node: ListNode = { text: item.text, children: [] }

    while (stack.length > 0 && stack[stack.length - 1].depth >= item.depth) {
      stack.pop()
    }

    if (stack.length === 0) roots.push(node)
    else stack[stack.length - 1].node.children.push(node)

    stack.push({ depth: item.depth, node })
  }

  return roots
}

function safeUrl(raw: string): string | null {
  const url = raw.trim()
  if (/^(https?:\/\/|mailto:)/i.test(url)) return url
  if (/^(\/|#)/.test(url)) return url
  return null
}

function renderLinkLabel(label: string, key: string) {
  return <Fragment key={key}>{label}</Fragment>
}

function renderInlineToken(token: string, key: string): ReactNode {
  if (token.startsWith('`') && token.endsWith('`')) {
    return (
      <code
        key={key}
        className="rounded bg-[#1b2533] px-1 py-px font-mono text-[11.5px] text-[#a5f3fc]"
      >
        {token.slice(1, -1)}
      </code>
    )
  }

  if (token.startsWith('***') && token.endsWith('***')) {
    return (
      <strong key={key} className="font-semibold text-[#f0f6fc]">
        <em className="text-[#a8b6c3] italic">{token.slice(3, -3)}</em>
      </strong>
    )
  }

  if (token.startsWith('**') && token.endsWith('**')) {
    return (
      <strong key={key} className="font-semibold text-[#f0f6fc]">
        {token.slice(2, -2)}
      </strong>
    )
  }

  if (token.startsWith('*') && token.endsWith('*')) {
    return (
      <em key={key} className="text-[#a8b6c3] italic">
        {token.slice(1, -1)}
      </em>
    )
  }

  if (token.startsWith('~~') && token.endsWith('~~')) {
    return (
      <s key={key} className="text-[#8c9ca9] line-through">
        {token.slice(2, -2)}
      </s>
    )
  }

  const link = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
  if (link) {
    const url = safeUrl(link[2])
    if (!url) return renderLinkLabel(link[1], key)

    const external = /^https?:\/\//i.test(url)
    return (
      <a
        key={key}
        href={url}
        className="text-[var(--cyan)] underline decoration-[var(--cyan)]/40 underline-offset-2 hover:text-[#67e8f9]"
        {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
      >
        {link[1]}
      </a>
    )
  }

  return <Fragment key={key}>{token}</Fragment>
}

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const pattern = new RegExp(INLINE_SOURCE, 'g')
  const nodes: ReactNode[] = []
  let lastIndex = 0
  let match: RegExpExecArray | null
  let index = 0

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index))
    }
    nodes.push(renderInlineToken(match[0], `${keyPrefix}-${index}`))
    index += 1
    lastIndex = match.index + match[0].length
  }

  if (lastIndex < text.length) nodes.push(text.slice(lastIndex))

  return nodes
}

function renderLines(lines: string[], keyPrefix: string): ReactNode[] {
  return lines.map((line, index) => (
    <Fragment key={`${keyPrefix}-${index}`}>
      {index > 0 && <br />}
      {renderInline(line, `${keyPrefix}-${index}`)}
    </Fragment>
  ))
}

function renderList(nodes: ListNode[], ordered: boolean, keyPrefix: string): ReactNode {
  const items = nodes.map((node, index) => {
    const key = `${keyPrefix}-i${index}`
    return (
      <li key={key} className="pl-0.5">
        {renderInline(node.text, key)}
        {node.children.length > 0 && renderList(node.children, ordered, key)}
      </li>
    )
  })

  if (ordered) {
    return (
      <ol
        key={keyPrefix}
        className="list-decimal space-y-1 pl-5 marker:font-mono marker:text-[var(--cyan)]/80"
      >
        {items}
      </ol>
    )
  }

  return (
    <ul
      key={keyPrefix}
      className="list-disc space-y-1 pl-4 marker:text-[var(--cyan)]/80"
    >
      {items}
    </ul>
  )
}

function renderBlock(block: Block, index: number): ReactNode {
  const key = `block-${index}`

  if (block.kind === 'code') {
    return (
      <pre
        key={key}
        className="overflow-x-auto rounded-md border border-[var(--line)] bg-[#0a0f15] p-3 font-mono text-[11.5px] leading-relaxed text-[#cbd7e2]"
      >
        <code>{block.text}</code>
      </pre>
    )
  }

  if (block.kind === 'heading') {
    const content = renderInline(block.text, key)

    if (block.level <= 2) {
      return (
        <h2 key={key} className="text-[13.5px] font-semibold text-[#f0f6fc]">
          {content}
        </h2>
      )
    }

    if (block.level === 3) {
      return (
        <h3 key={key} className="text-[12.5px] font-semibold text-[var(--cyan)]">
          {content}
        </h3>
      )
    }

    return (
      <h4 key={key} className="text-[12.5px] font-semibold text-[#dbe5ee]">
        {content}
      </h4>
    )
  }

  if (block.kind === 'hr') {
    return <hr key={key} className="border-0 border-t border-[var(--line)]" />
  }

  if (block.kind === 'quote') {
    return (
      <blockquote
        key={key}
        className="border-l-2 border-[var(--cyan)]/40 pl-3 text-[#9fb0be]"
      >
        {renderLines(block.lines, key)}
      </blockquote>
    )
  }

  if (block.kind === 'list') {
    return (
      <Fragment key={key}>
        {renderList(buildListTree(block.items), block.ordered, key)}
      </Fragment>
    )
  }

  return (
    <p key={key} className="m-0">
      {renderLines(block.lines, key)}
    </p>
  )
}

export function ChatMarkdown({ content }: { content: string }) {
  if (!content.trim()) return null

  return (
    <div className="space-y-2 text-[13px] leading-relaxed text-[#cbd7e2] break-words">
      {parseBlocks(content).map(renderBlock)}
    </div>
  )
}
