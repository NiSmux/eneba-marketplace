import { useId, useRef, useState } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'

export interface TabSpec {
  id: string
  label: string
  content: ReactNode
}

/** Accessible tabs: arrow keys / Home / End move between tabs, only the active tab is in the tab order. */
export function Tabs({ tabs, label }: { tabs: TabSpec[]; label: string }) {
  const base = useId()
  const [activeId, setActiveId] = useState(tabs[0].id)
  const buttons = useRef<Record<string, HTMLButtonElement | null>>({})

  // The active tab can disappear when the product changes (e.g. no system requirements): fall back to the first.
  const active = tabs.find((tab) => tab.id === activeId) ?? tabs[0]

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const index = tabs.findIndex((tab) => tab.id === active.id)
    const targets: Record<string, number> = {
      ArrowRight: (index + 1) % tabs.length,
      ArrowLeft: (index - 1 + tabs.length) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }
    const next = targets[event.key]
    if (next === undefined) return
    event.preventDefault()
    setActiveId(tabs[next].id)
    buttons.current[tabs[next].id]?.focus()
  }

  return (
    <div>
      <div role="tablist" aria-label={label} onKeyDown={onKeyDown} className="flex gap-6 overflow-x-auto border-b border-white/20">
        {tabs.map((tab) => {
          const selected = tab.id === active.id
          return (
            <button
              key={tab.id}
              ref={(node) => { buttons.current[tab.id] = node }}
              id={`${base}-tab-${tab.id}`}
              role="tab"
              type="button"
              aria-selected={selected}
              aria-controls={`${base}-panel-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActiveId(tab.id)}
              className={`-mb-px cursor-pointer whitespace-nowrap border-b-2 py-3 text-sm font-bold ${selected ? 'border-mint text-white' : 'border-transparent text-muted hover:text-white'}`}
            >
              {tab.label}
            </button>
          )
        })}
      </div>
      <div id={`${base}-panel-${active.id}`} role="tabpanel" aria-labelledby={`${base}-tab-${active.id}`} tabIndex={0} className="pt-5">
        {active.content}
      </div>
    </div>
  )
}
