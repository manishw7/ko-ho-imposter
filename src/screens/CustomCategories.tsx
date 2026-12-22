import { useState } from 'react'
import type { Category } from '../engine/types'
import { ConfirmDialog, LanguageToggle, Modal, ScreenHeader } from '../components/ui'
import { dedupeWords, downloadFile, parseWordList, uid } from '../lib/utils'
import { playSfx } from '../audio/sfx'
import { cx } from '../lib/utils'
import { useLanguage } from '../i18n/language'

const EMOJIS = ['🎨', '🏠', '🍜', '🎮', '🐾', '🌍', '🎉', '🧠', '📚', '👨‍👩‍👧‍👦']
const MAX_WORDS = 500

const en = {
  title: 'Custom Categories',
  subtitle: 'Make the game yours - inside jokes welcome.',
  exportAll: '⬇ Export all',
  newCategory: 'New category',
  emojiAria: 'Category emoji',
  namePlaceholder: 'e.g. Our Family, School Things, Favorite Foods',
  nameAria: 'New category name',
  add: 'Add',
  emptyTitle: 'No custom categories yet',
  emptyText:
    'Add one above, fill it with family words, then pick it in the category screen like any other category.',
  words: (n: number) => `${n} words`,
  noWords: 'No words yet - add a few below.',
  editWordAria: 'Edit word',
  saveWord: 'Save word',
  cancelEdit: 'Cancel edit',
  removeWord: (w: string) => `Remove ${w}`,
  addWordsPlaceholder: 'Add words… commas work too',
  addWordsAria: (name: string) => `Add words to ${name}`,
  importList: '📥 Import list',
  export: '📤 Export',
  importTitle: (name: string) => `Import words · ${name}`,
  importHelp: 'Paste a list separated by commas or new lines. Empty and duplicate entries are ignored.',
  importPlaceholder: 'Momo\nDal bhat, Sel roti\nOur dog, The red sofa',
  cancel: 'Cancel',
  import: 'Import',
  deleteTitle: (name: string) => `Delete “${name}”?`,
  deleteMsg: 'This custom category and all of its words will be removed from this device.',
  delete: 'Delete',
  nameFirst: 'Give the category a name first.',
  exists: 'A custom category with that name already exists.',
  full: (n: number) => `This category is full (${n} words).`,
  nothingNew: 'Nothing new to add - check for duplicates.',
  emptyWord: 'A word cannot be empty.',
  duplicateWord: 'That word is already in this category.',
  imported: (n: number) => `${n} word${n === 1 ? '' : 's'} imported.`,
  noNewWords: 'No new words found in that list.',
  exported: 'Category exported as JSON.',
  exportedAll: 'All custom categories exported.',
  changeEmojiAria: 'Change category emoji',
  categoryNameAria: 'Category name',
  untitled: 'Untitled',
}

type Copy = typeof en

const ne: Copy = {
  title: 'आफ्नै वर्गहरू',
  subtitle: 'खेल आफ्नो बनाउनुहोस् - पारिवारिक जोक स्वागत छ।',
  exportAll: '⬇ सबै निर्यात',
  newCategory: 'नयाँ वर्ग',
  emojiAria: 'वर्गको इमोजी',
  namePlaceholder: 'जस्तै: हाम्रो परिवार, विद्यालयका कुरा, मनपर्ने खाना',
  nameAria: 'नयाँ वर्गको नाम',
  add: 'थप्नुहोस्',
  emptyTitle: 'अहिलेसम्म कुनै कस्टम वर्ग छैन',
  emptyText:
    'माथि एउटा थप्नुहोस्, पारिवारिक शब्दले भर्नुहोस्, अनि अरू वर्गजस्तै वर्ग स्क्रिनमा छान्नुहोस्।',
  words: (n: number) => `${n} शब्द`,
  noWords: 'अहिलेसम्म शब्द छैन - तल केही थप्नुहोस्।',
  editWordAria: 'शब्द सम्पादन',
  saveWord: 'शब्द सुरक्षित',
  cancelEdit: 'सम्पादन रद्द',
  removeWord: (w: string) => `${w} हटाउनुहोस्`,
  addWordsPlaceholder: 'शब्द थप्नुहोस्… कमाले पनि हुन्छ',
  addWordsAria: (name: string) => `${name} मा शब्द थप्नुहोस्`,
  importList: '📥 सूची आयात',
  export: '📤 निर्यात',
  importTitle: (name: string) => `शब्द आयात · ${name}`,
  importHelp: 'कमा वा नयाँ लाइनले छुट्याएको सूची टाँस्नुहोस्। खाली र दोहोरिएका शब्द छाडिन्छन्।',
  importPlaceholder: 'मम\nदाल भात, सेलरोटी\nहाम्रो कुकुर, रातो सोफा',
  cancel: 'रद्द',
  import: 'आयात',
  deleteTitle: (name: string) => `“${name}” मेट्ने?`,
  deleteMsg: 'यो कस्टम वर्ग र यसका सबै शब्द यो उपकरणबाट हट्नेछन्।',
  delete: 'मेट्नुहोस्',
  nameFirst: 'पहिले वर्गको नाम दिनुहोस्।',
  exists: 'त्यो नामको कस्टम वर्ग पहिले नै छ।',
  full: (n: number) => `यो वर्ग भरिएको छ (${n} शब्द)।`,
  nothingNew: 'नयाँ थप्न केही छैन - दोहोरो भएको जाँच्नुहोस्।',
  emptyWord: 'शब्द खाली हुन सक्दैन।',
  duplicateWord: 'त्यो शब्द यो वर्गमा पहिले नै छ।',
  imported: (n: number) => `${n} शब्द आयात भयो।`,
  noNewWords: 'त्यो सूचीमा नयाँ शब्द भेटिएन।',
  exported: 'वर्ग JSON का रूपमा निर्यात भयो।',
  exportedAll: 'सबै कस्टम वर्ग निर्यात भए।',
  changeEmojiAria: 'वर्गको इमोजी बदल्नुहोस्',
  categoryNameAria: 'वर्गको नाम',
  untitled: 'शीर्षकविहीन',
}

const COPY: Record<'en' | 'ne', Copy> = { en, ne }

export function CustomCategories({
  categories,
  onChange,
  onBack,
  notify,
}: {
  categories: Category[]
  onChange: (next: Category[]) => void
  onBack: () => void
  notify: (message: string) => void
}) {
  const lang = useLanguage()
  const c = COPY[lang]
  const [newName, setNewName] = useState('')
  const [newEmoji, setNewEmoji] = useState('🎨')
  const [addInputs, setAddInputs] = useState<Record<string, string>>({})
  const [editing, setEditing] = useState<{ catId: string; index: number; value: string } | null>(null)
  const [importFor, setImportFor] = useState<string | null>(null)
  const [importText, setImportText] = useState('')
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)

  function updateCategory(id: string, patch: Partial<Category>) {
    onChange(categories.map((cat) => (cat.id === id ? { ...cat, ...patch } : cat)))
  }

  function addCategory() {
    const name = newName.trim()
    if (!name) {
      notify(c.nameFirst)
      return
    }
    if (categories.some((cat) => cat.name.trim().toLowerCase() === name.toLowerCase())) {
      notify(c.exists)
      return
    }
    onChange([
      ...categories,
      {
        id: uid('custom'),
        name,
        group: 'Your Categories',
        groupNe: 'तपाईंका वर्गहरू',
        emoji: newEmoji,
        words: [],
        custom: true,
      },
    ])
    setNewName('')
    playSfx('success')
  }

  /** Returns how many words were actually added. */
  function addWords(catId: string, rawInput: string): number {
    const cat = categories.find((x) => x.id === catId)
    if (!cat) return 0
    const existing = new Set(cat.words.map((w) => w.word.toLowerCase()))
    const incoming = dedupeWords(parseWordList(rawInput)).filter(
      (w) => !existing.has(w.toLowerCase()),
    )
    const room = MAX_WORDS - cat.words.length
    if (room <= 0) {
      notify(c.full(MAX_WORDS))
      return 0
    }
    const toAdd = incoming.slice(0, room).map((word) => ({ word, level: 'easy' as const }))
    if (toAdd.length > 0) updateCategory(catId, { words: [...cat.words, ...toAdd] })
    return toAdd.length
  }

  function handleAddWord(catId: string) {
    const value = addInputs[catId] ?? ''
    if (!value.trim()) return
    const added = addWords(catId, value)
    if (added > 0) {
      setAddInputs((prev) => ({ ...prev, [catId]: '' }))
      playSfx('tap')
    } else {
      notify(c.nothingNew)
    }
  }

  function removeWord(catId: string, index: number) {
    const cat = categories.find((x) => x.id === catId)
    if (!cat) return
    updateCategory(catId, { words: cat.words.filter((_, i) => i !== index) })
    if (editing?.catId === catId && editing.index === index) setEditing(null)
  }

  function saveEdit() {
    if (!editing) return
    const cat = categories.find((x) => x.id === editing.catId)
    if (!cat) {
      setEditing(null)
      return
    }
    const value = editing.value.trim()
    if (!value) {
      notify(c.emptyWord)
      return
    }
    if (
      cat.words.some((w, i) => i !== editing.index && w.word.toLowerCase() === value.toLowerCase())
    ) {
      notify(c.duplicateWord)
      return
    }
    updateCategory(cat.id, {
      words: cat.words.map((w, i) => (i === editing.index ? { ...w, word: value } : w)),
    })
    setEditing(null)
  }

  function handleImport() {
    if (!importFor) return
    const added = addWords(importFor, importText)
    notify(added > 0 ? c.imported(added) : c.noNewWords)
    setImportFor(null)
    setImportText('')
  }

  function exportCategory(cat: Category) {
    const slug = cat.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'category'
    downloadFile(
      `imposter-${slug}.json`,
      JSON.stringify(
        { name: cat.name, emoji: cat.emoji, words: cat.words.map((w) => w.word) },
        null,
        2,
      ),
    )
    notify(c.exported)
  }

  function exportAll() {
    if (categories.length === 0) return
    downloadFile(
      'imposter-custom-categories.json',
      JSON.stringify(
        categories.map((cat) => ({
          name: cat.name,
          emoji: cat.emoji,
          words: cat.words.map((w) => w.word),
        })),
        null,
        2,
      ),
    )
    notify(c.exportedAll)
  }

  const deleting = categories.find((cat) => cat.id === confirmDelete)
  const importing = categories.find((cat) => cat.id === importFor)

  return (
    <div className="screen custom-categories">
      <ScreenHeader
        title={c.title}
        subtitle={c.subtitle}
        onBack={onBack}
        actions={
          <div className="header-tools">
            <LanguageToggle compact />
            <button className="chip-btn" onClick={exportAll} disabled={categories.length === 0}>
              {c.exportAll}
            </button>
          </div>
        }
      />

      <div className="add-cat-card">
        <span className="field-label">{c.newCategory}</span>
        <div className="emoji-row" role="group" aria-label={c.emojiAria}>
          {EMOJIS.map((e) => (
            <button
              key={e}
              className={cx('emoji-choice', newEmoji === e && 'active')}
              aria-pressed={newEmoji === e}
              onClick={() => setNewEmoji(e)}
            >
              {e}
            </button>
          ))}
        </div>
        <div className="add-cat-row">
          <input
            className="input"
            value={newName}
            maxLength={30}
            placeholder={c.namePlaceholder}
            aria-label={c.nameAria}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') addCategory()
            }}
          />
          <button className="btn btn-primary" onClick={addCategory}>
            {c.add}
          </button>
        </div>
      </div>

      {categories.length === 0 ? (
        <div className="empty-card">
          <span className="empty-emoji" aria-hidden>
            ✏️
          </span>
          <h3>{c.emptyTitle}</h3>
          <p className="muted">{c.emptyText}</p>
        </div>
      ) : (
        <div className="custom-cat-list">
          {categories.map((cat) => (
            <section className="custom-cat-card" key={cat.id}>
              <div className="custom-cat-head">
                <button
                  className="emoji-big"
                  aria-label={c.changeEmojiAria}
                  onClick={() => {
                    const idx = EMOJIS.indexOf(cat.emoji)
                    updateCategory(cat.id, { emoji: EMOJIS[(idx + 1) % EMOJIS.length] })
                  }}
                >
                  {cat.emoji}
                </button>
                <input
                  className="input cat-name-input"
                  value={cat.name}
                  maxLength={30}
                  aria-label={c.categoryNameAria}
                  onChange={(e) => updateCategory(cat.id, { name: e.target.value.slice(0, 30) })}
                  onBlur={(e) => {
                    if (!e.target.value.trim()) updateCategory(cat.id, { name: c.untitled })
                  }}
                />
                <span className="cat-word-count">{c.words(cat.words.length)}</span>
                <button
                  className="icon-btn"
                  aria-label={`${c.delete} ${cat.name}`}
                  onClick={() => setConfirmDelete(cat.id)}
                >
                  🗑
                </button>
              </div>

              <div className="word-chips">
                {cat.words.length === 0 && <span className="muted small">{c.noWords}</span>}
                {cat.words.map((w, idx) =>
                  editing && editing.catId === cat.id && editing.index === idx ? (
                    <span className="word-chip editing" key={`${w.word}-${idx}`}>
                      <input
                        className="word-edit-input"
                        value={editing.value}
                        autoFocus
                        aria-label={c.editWordAria}
                        onChange={(e) => setEditing({ ...editing, value: e.target.value })}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') saveEdit()
                          if (e.key === 'Escape') setEditing(null)
                        }}
                      />
                      <button className="word-x" onClick={saveEdit} aria-label={c.saveWord}>
                        ✓
                      </button>
                      <button
                        className="word-x"
                        onClick={() => setEditing(null)}
                        aria-label={c.cancelEdit}
                      >
                        ✕
                      </button>
                    </span>
                  ) : (
                    <span className="word-chip" key={`${w.word}-${idx}`}>
                      <button
                        className="word-text"
                        title={c.editWordAria}
                        onClick={() => setEditing({ catId: cat.id, index: idx, value: w.word })}
                      >
                        {w.word}
                      </button>
                      <button
                        className="word-x"
                        aria-label={c.removeWord(w.word)}
                        onClick={() => removeWord(cat.id, idx)}
                      >
                        ×
                      </button>
                    </span>
                  ),
                )}
              </div>

              <div className="add-word-row">
                <input
                  className="input"
                  value={addInputs[cat.id] ?? ''}
                  maxLength={40}
                  placeholder={c.addWordsPlaceholder}
                  aria-label={c.addWordsAria(cat.name)}
                  onChange={(e) => setAddInputs((prev) => ({ ...prev, [cat.id]: e.target.value }))}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      handleAddWord(cat.id)
                    }
                  }}
                />
                <button className="btn btn-soft" onClick={() => handleAddWord(cat.id)}>
                  {c.add}
                </button>
              </div>

              <div className="custom-cat-foot">
                <button className="link-btn" onClick={() => setImportFor(cat.id)}>
                  {c.importList}
                </button>
                <button
                  className="link-btn"
                  onClick={() => exportCategory(cat)}
                  disabled={cat.words.length === 0}
                >
                  {c.export}
                </button>
              </div>
            </section>
          ))}
        </div>
      )}

      <Modal
        open={importFor !== null}
        onClose={() => setImportFor(null)}
        title={c.importTitle(importing?.name ?? '')}
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setImportFor(null)}>
              {c.cancel}
            </button>
            <button className="btn btn-primary" onClick={handleImport}>
              {c.import}
            </button>
          </>
        }
      >
        <p className="muted">{c.importHelp}</p>
        <textarea
          className="textarea"
          rows={7}
          value={importText}
          placeholder={c.importPlaceholder}
          onChange={(e) => setImportText(e.target.value)}
        />
      </Modal>

      <ConfirmDialog
        open={confirmDelete !== null}
        title={c.deleteTitle(deleting?.name ?? '')}
        message={c.deleteMsg}
        confirmLabel={c.delete}
        danger
        onCancel={() => setConfirmDelete(null)}
        onConfirm={() => {
          if (confirmDelete) onChange(categories.filter((cat) => cat.id !== confirmDelete))
          setConfirmDelete(null)
        }}
      />
    </div>
  )
}
