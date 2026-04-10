import type { RefObject } from 'react'
import { Bold, Italic, Heading2, Code, Link, List, Quote } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface Tool {
  icon: React.ElementType
  label: string
  before: string
  after: string
  placeholder: string
}

const TOOLS: Tool[] = [
  { icon: Bold,     label: 'Bold',       before: '**',      after: '**',     placeholder: 'bold text'   },
  { icon: Italic,   label: 'Italic',     before: '*',       after: '*',      placeholder: 'italic text' },
  { icon: Heading2, label: 'Heading',    before: '## ',     after: '',       placeholder: 'Heading'     },
  { icon: Code,     label: 'Code block', before: '```\n',   after: '\n```',  placeholder: 'code here'   },
  { icon: Link,     label: 'Link',       before: '[',       after: '](url)', placeholder: 'link text'   },
  { icon: List,     label: 'List',       before: '- ',      after: '',       placeholder: 'list item'   },
  { icon: Quote,    label: 'Blockquote', before: '> ',      after: '',       placeholder: 'quote'       },
]

interface EditorToolbarProps {
  textareaRef: RefObject<HTMLTextAreaElement | null>
  value: string
  onChange: (value: string) => void
}

export function EditorToolbar({ textareaRef, value, onChange }: EditorToolbarProps) {
  function insert(before: string, after: string, placeholder: string) {
    const el = textareaRef.current
    if (!el) return

    const start = el.selectionStart
    const end = el.selectionEnd
    const selected = value.slice(start, end) || placeholder
    const newValue = value.slice(0, start) + before + selected + after + value.slice(end)

    onChange(newValue)

    // Restore selection after React re-render
    requestAnimationFrame(() => {
      el.focus()
      el.setSelectionRange(
        start + before.length,
        start + before.length + selected.length
      )
    })
  }

  return (
    <div className="flex items-center gap-0.5 border-b border-border px-2 py-1 bg-muted/30 flex-wrap">
      {TOOLS.map(({ icon: Icon, label, before, after, placeholder }) => (
        <Button
          key={label}
          type="button"
          variant="ghost"
          size="sm"
          className="h-7 w-7 p-0"
          title={label}
          onClick={() => insert(before, after, placeholder)}
        >
          <Icon className="h-3.5 w-3.5" />
        </Button>
      ))}
    </div>
  )
}
