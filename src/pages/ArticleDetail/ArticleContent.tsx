import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'
import type { Components } from 'react-markdown'
import { TableOfContents, slugify, type TocItem } from '@/components/TableOfContents'
import { cn } from '@/lib/utils'

interface ArticleContentProps {
  content: string
  tocItems: TocItem[]
}

// Custom code block renderer using react-syntax-highlighter (Prism)
const CodeBlock: Components['code'] = ({ className, children, ...props }) => {
  const match = /language-(\w+)/.exec(className ?? '')
  const codeString = String(children).replace(/\n$/, '')

  if (match) {
    return (
      <SyntaxHighlighter
        style={oneDark}
        language={match[1]}
        PreTag="div"
        customStyle={{
          margin: 0,
          borderRadius: '0.5rem',
          fontSize: '0.875rem',
        }}
      >
        {codeString}
      </SyntaxHighlighter>
    )
  }

  // Inline code
  return (
    <code
      className="text-foreground bg-muted px-1.5 py-0.5 rounded text-sm font-mono before:content-none after:content-none"
      {...props}
    >
      {children}
    </code>
  )
}

// Heading renderers that inject slug IDs for TOC anchor links
const headingComponents: Pick<Components, 'h2' | 'h3'> = {
  h2: ({ children, ...props }) => (
    <h2 id={slugify(String(children))} {...props}>
      {children}
    </h2>
  ),
  h3: ({ children, ...props }) => (
    <h3 id={slugify(String(children))} {...props}>
      {children}
    </h3>
  ),
}

export function ArticleContent({ content, tocItems }: ArticleContentProps) {
  return (
    <div className="mt-6 flex gap-10">
      {/* Main content column */}
      <div className="min-w-0 flex-1">
        {/* Mobile TOC — shown above content on small screens */}
        {tocItems.length > 0 && (
          <div className="xl:hidden mb-6 rounded-lg border border-border bg-muted/30 p-4">
            <TableOfContents items={tocItems} />
          </div>
        )}

        {/* Markdown body */}
        <div
          className={cn(
            'prose prose-slate max-w-none',
            'prose-headings:font-semibold prose-headings:tracking-tight',
            'prose-h2:text-xl prose-h3:text-lg',
            'prose-h2:mt-10 prose-h3:mt-6',
            'prose-h2:scroll-mt-6 prose-h3:scroll-mt-6',
            'prose-p:text-foreground prose-p:leading-7',
            'prose-a:text-primary prose-a:no-underline hover:prose-a:underline',
            'prose-strong:text-foreground',
            // Inline code (block code overridden by CodeBlock component)
            'prose-code:text-foreground prose-code:bg-muted prose-code:px-1.5 prose-code:py-0.5',
            'prose-code:rounded prose-code:text-sm prose-code:font-mono',
            'prose-code:before:content-none prose-code:after:content-none',
            // Pre wrapper reset — layout handled by SyntaxHighlighter
            'prose-pre:p-0 prose-pre:bg-transparent prose-pre:border-none',
            'prose-blockquote:border-l-primary prose-blockquote:text-muted-foreground',
            'prose-table:text-sm prose-th:text-foreground prose-th:font-semibold',
            'prose-th:bg-muted prose-td:text-foreground',
            'prose-img:rounded-lg prose-li:text-foreground',
            'prose-li:marker:text-muted-foreground'
          )}
        >
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{ ...headingComponents, code: CodeBlock }}
          >
            {content}
          </ReactMarkdown>
        </div>
      </div>

      {/* Sticky TOC sidebar — desktop only */}
      {tocItems.length > 0 && (
        <aside className="hidden xl:block w-56 shrink-0">
          <div className="sticky top-6">
            <TableOfContents items={tocItems} />
          </div>
        </aside>
      )}
    </div>
  )
}
