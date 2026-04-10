import { useRef } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'
import type { Components } from 'react-markdown'
import { EditorToolbar } from './EditorToolbar'
import { cn } from '@/lib/utils'

const CodeBlock: Components['code'] = ({ className, children }) => {
  const match = /language-(\w+)/.exec(className ?? '')
  if (match) {
    return (
      <SyntaxHighlighter
        style={oneDark}
        language={match[1]}
        PreTag="div"
        customStyle={{ margin: 0, borderRadius: '0.375rem', fontSize: '0.8125rem' }}
      >
        {String(children).replace(/\n$/, '')}
      </SyntaxHighlighter>
    )
  }
  return (
    <code className="bg-muted px-1.5 py-0.5 rounded text-sm font-mono before:content-none after:content-none">
      {children}
    </code>
  )
}

interface MarkdownEditorProps {
  value: string
  onChange: (v: string) => void
  error?: string
}

export function MarkdownEditor({ value, onChange, error }: MarkdownEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  return (
    <div className={cn('rounded-md border overflow-hidden', error && 'border-destructive')}>
      {/* Toolbar */}
      <EditorToolbar textareaRef={textareaRef} value={value} onChange={onChange} />

      {/* Split pane */}
      <div className="grid grid-cols-2 divide-x divide-border" style={{ minHeight: 440 }}>
        {/* Editor — left */}
        <div className="flex flex-col">
          <div className="border-b border-border px-3 py-1.5 bg-muted/20">
            <span className="text-xs font-medium text-muted-foreground">Editor</span>
          </div>
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Write your article in Markdown…"
            className="flex-1 resize-none p-4 font-mono text-sm bg-background focus:outline-none w-full"
            style={{ minHeight: 400 }}
          />
        </div>

        {/* Preview — right */}
        <div className="flex flex-col">
          <div className="border-b border-border px-3 py-1.5 bg-muted/20">
            <span className="text-xs font-medium text-muted-foreground">Preview</span>
          </div>
          <div
            className={cn(
              'flex-1 p-4 overflow-auto bg-muted/10',
              'prose prose-slate max-w-none text-sm',
              'prose-headings:font-semibold prose-headings:tracking-tight',
              'prose-a:text-primary prose-a:no-underline hover:prose-a:underline',
              'prose-code:bg-muted prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded',
              'prose-code:text-sm prose-code:before:content-none prose-code:after:content-none',
              'prose-pre:p-0 prose-pre:bg-transparent prose-pre:border-none',
              'prose-blockquote:border-l-primary prose-blockquote:text-muted-foreground',
              'prose-table:text-sm prose-th:bg-muted prose-th:font-semibold',
            )}
            style={{ minHeight: 400 }}
          >
            {value ? (
              <ReactMarkdown remarkPlugins={[remarkGfm]} components={{ code: CodeBlock }}>
                {value}
              </ReactMarkdown>
            ) : (
              <p className="text-muted-foreground italic text-sm">Preview will appear here…</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
