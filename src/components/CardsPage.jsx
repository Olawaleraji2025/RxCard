import { useMemo, useState } from 'react'
import Button from './Button.jsx'
import CardForm from './CardForm.jsx'
import Panel from './Panel.jsx'
import { filledFields, isWeak } from '../lib/utils.js'

const renderTextLines = (value = '') => {
  const lines = value
    .split(/\n+/)
    // .map((line) => line.replace(/^[-•]\s*/, '').trim())
    .filter(Boolean)

  if (!lines.length) {
    return null
  }

  return lines.map((line, index) => (
    <p key={`${line}-${index}`} className="text-sm text-muted">
      {line}
    </p>
  ))
}

export default function CardsPage({ cards, saving, onSave, onDelete, deletingId }) {
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingCard, setEditingCard] = useState(null)
  const [search, setSearch] = useState('')

  const sortedCards = useMemo(() => [...cards].sort((a, b) => a.name.localeCompare(b.name)), [cards])

  const filteredCards = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) {
      return sortedCards
    }

    return sortedCards.filter((card) => {
      const haystack = [
        card.name,
        card.used,
        card.dosage,
        card.can,
        card.cannot,
        card.chemical_composition,
        card.identification,
        card.notes,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

      return haystack.includes(term)
    })
  }, [search, sortedCards])

  const openCreateForm = () => {
    setEditingCard(null)
    setIsFormOpen(true)
  }

  const openEditForm = (card) => {
    setEditingCard(card)
    setIsFormOpen(true)
  }

  const handleSave = async (card) => {
    const ok = await onSave(card)
    if (ok) {
      setIsFormOpen(false)
      setEditingCard(null)
    }
  }

  const handleDelete = async (card) => {
    const confirmed = window.confirm(`Delete ${card.name}?`)
    if (!confirmed) {
      return
    }

    await onDelete(card.id)
  }

  return (
    <div className="space-y-4">
      {isFormOpen ? (
        <CardForm
          card={editingCard}
          saving={saving}
          onCancel={() => {
            setIsFormOpen(false)
            setEditingCard(null)
          }}
          onSave={handleSave}
        />
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif text-2xl text-ink">Medication cards</h2>
            <Button onClick={openCreateForm}>Add medication</Button>
          </div>

          <Panel className="p-4">
            <label htmlFor="card-search" className="mb-2 block text-sm font-medium text-ink">
              Search medications
            </label>
            <input
              id="card-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name or details"
              className="w-full rounded-xl border border-line bg-bg px-3 py-2 text-ink placeholder:text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30"
            />
          </Panel>

          {filteredCards.length === 0 ? (
            <Panel className="p-6 text-center text-muted">
              {search.trim() ? 'No medication matches your search.' : 'No cards have been added yet.'}
            </Panel>
          ) : (
            <div className="space-y-3">
              {filteredCards.map((card) => {
                const filled = filledFields(card).length
                const weak = isWeak(card)

                return (
                  <Panel key={card.id} className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-serif text-2xl text-ink">{card.name}</h3>
                        <div className="mt-1 space-y-1">
                          {renderTextLines(card.chemical_composition)}
                        </div>
                        <p className="mt-1 text-sm text-muted italic font-semibold">{card.used}</p>
                        <p className="mt-1 text-sm text-muted">{card.identification}</p>
                      </div>
                      {weak ? (
                        <span className="rounded-full bg-warn/10 px-2 py-1 text-xs font-medium text-warn">needs work</span>
                      ) : null}
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      <Button variant="ghost" onClick={() => openEditForm(card)} disabled={saving}>
                        Edit
                      </Button>
                      <Button variant="bad" onClick={() => handleDelete(card)} disabled={saving || deletingId === card.id}>
                        {deletingId === card.id ? 'Deleting...' : 'Delete'}
                      </Button>
                    </div>
                  </Panel>
                )
              })}
            </div>
          )}
        </>
      )}
    </div>
  )
}
