/**
 * A button that copies a text and says so.
 *
 * It only appears once the page runs, because it does nothing without a script; the text it
 * copies is written next to it anyway.
 */
import { Check, Copy } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState, useSyncExternalStore } from 'react'

/** How long the button says that it is done. */
const DONE_MS = 1800

const never = () => () => {}

interface CopyButtonProps {
  readonly text: string
  /** What the button does, in full. */
  readonly label: string
  readonly copy: string
  readonly copied: string
  readonly onCopied?: () => void
}

export function CopyButton({ text, label, copy, copied, onCopied }: CopyButtonProps) {
  const running = useSyncExternalStore(
    never,
    () => true,
    () => false,
  )
  const [done, setDone] = useState(false)

  useEffect(() => {
    if (!done) return undefined
    const timer = window.setTimeout(() => {
      setDone(false)
    }, DONE_MS)
    return () => {
      window.clearTimeout(timer)
    }
  }, [done])

  if (!running) return null

  const write = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setDone(true)
      onCopied?.()
    } catch {
      // The browser refused: the text is there to be selected by hand.
    }
  }

  return (
    <button
      type="button"
      aria-label={done ? copied : label}
      onClick={() => {
        void write()
      }}
      className="pill relative overflow-hidden px-3 py-1 font-mono text-xs"
      data-on={done ? '' : undefined}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={done ? 'done' : 'ready'}
          className="flex items-center gap-1.5"
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -10, opacity: 0 }}
          transition={{ duration: 0.12 }}
        >
          {done ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
          {done ? copied : copy}
        </motion.span>
      </AnimatePresence>
    </button>
  )
}
