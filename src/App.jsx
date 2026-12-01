
import { useEffect, useMemo, useState, useCallback } from 'react'
import { supabase, isSupabaseConfigured } from './supabase'
import {
  LayoutDashboard, Layers3, Package, TrendingUp, History, ArrowLeftRight,
  Search, Plus, RefreshCw, CircleDollarSign, Boxes, Menu, X, Cloud,
  Database, ChevronRight, LogOut, Mail, Lock, Pencil, Trash2, Save
} from 'lucide-react'

const sections = [
  ['Dashboard', LayoutDashboard],
  ['Inventario', Layers3],
  ['Prodotti', Package],
  ['Prezzi', TrendingUp],
  ['Storico', History],
  ['Movimenti', ArrowLeftRight]
]

const emptyForm = {
  game: 'Magic: The Gathering',
  item_type: 'Carta',
  name: '',
  set_name: '',
  variant: '',
  language: 'Italiano',
  condition: 'Near Mint',
  quantity: 1,
  unit_cost: 0,
  location: '',
  notes: '',
  item_code: ''
}

function Metric({ label, value, note, icon: Icon }) {
  return (
    <article className="metric">
      <div className="metric-top">
        <span>{label}</span>
        <Icon size={18} />
      </div>
      <strong>{value}</strong>
      <small>{note}</small>
    </article>
  )
}

function AuthScreen() {
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setMessage('')
    setError('')

    try {
      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password
        })

        if (error) throw error

        if (data.session) {
          setMessage('Registrazione completata.')
        } else {
          setMessage('Controlla la tua email e conferma l’indirizzo.')
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password
        })

        if (error) throw error
      }
    } catch (err) {
      setError(err.message || 'Si è verificato un errore.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth-screen">
      <section className="auth-card">
        <div className="auth-brand">
          <div className="brand-mark">
            <Layers3 size={23} />
          </div>
          <div>
            <b>TCG MANAGER</b>
            <small>COLLECTION SYSTEM</small>
          </div>
        </div>

        <div className="auth-eyebrow">AREA PERSONALE</div>

        <h1>
          {mode === 'login' ? 'Bentornato' : 'Crea il tuo account'}
        </h1>

        <p className="auth-subtitle">
          {mode === 'login'
            ? 'Accedi per gestire e sincronizzare la tua collezione.'
            : 'Crea il tuo spazio personale.'}
        </p>

        <form onSubmit={submit} className="auth-form">
          <label>Email</label>
          <div className="auth-input">
            <Mail size={17} />
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="nome@esempio.it"
              required
            />
          </div>

          <label>Password</label>
          <div className="auth-input">
            <Lock size={17} />
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Almeno 6 caratteri"
              minLength={6}
              required
            />
          </div>

          {error && <div className="auth-error">{error}</div>}
          {message && <div className="auth-message">{message}</div>}

          <button className="auth-submit" disabled={busy}>
            {busy
              ? 'Attendi…'
              : mode === 'login'
                ? 'Accedi'
                : 'Crea account'}
            <ChevronRight size={17} />
          </button>
        </form>

        <div className="auth-switch">
          {mode === 'login'
            ? 'Non hai un account?'
            : 'Hai già un account?'}

          <button
            onClick={() => {
              setMode(mode === 'login' ? 'signup' : 'login')
              setError('')
              setMessage('')
            }}
          >
            {mode === 'login' ? 'Registrati' : 'Accedi'}
          </button>
        </div>

        <div className="auth-security">
          <Database size={14} />
          Accesso protetto · Database Supabase
        </div>
      </section>
    </div>
  )
}

function InventoryModal({ initial, onClose, onSave, saving }) {
  const [form, setForm] = useState(initial || emptyForm)

  function update(field, value) {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  function submit(e) {
    e.preventDefault()

    onSave({
      ...form,
      quantity: Math.max(0, Number(form.quantity)),
      unit_cost: Math.max(0, Number(form.unit_cost))
    })
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <section
        className="inventory-modal"
        onClick={e => e.stopPropagation()}
      >
        <div className="modal-heading">
          <div>
            <div className="eyebrow">GESTIONE COLLEZIONE</div>
            <h2>{initial?.id ? 'Modifica articolo' : 'Nuovo articolo'}</h2>
          </div>

          <button
            className="modal-close"
            type="button"
            onClick={onClose}
          >
            <X />
          </button>
        </div>

        <form className="inventory-form" onSubmit={submit}>
          <div className="form-grid">
            <label>
              Gioco
              <select
                value={form.game}
                onChange={e => update('game', e.target.value)}
              >
                <option>Magic: The Gathering</option>
                <option>Pokémon</option>
                <option>One Piece</option>
                <option>Yu-Gi-Oh!</option>
                <option>Lorcana</option>
                <option>Altro</option>
              </select>
            </label>

            <label>
              Tipo articolo
              <select
                value={form.item_type}
                onChange={e => update('item_type', e.target.value)}
              >
                <option>Carta</option>
                <option>Sealed</option>
                <option>Accessorio</option>
                <option>Altro</option>
              </select>
            </label>

            <label className="form-full">
              Nome articolo *
              <input
                value={form.name}
                onChange={e => update('name', e.target.value)}
                placeholder="Nome della carta o del prodotto"
                required
              />
            </label>

            <label>
              Espansione
              <input
                value={form.set_name}
                onChange={e => update('set_name', e.target.value)}
                placeholder="Es. Dominaria United"
              />
            </label>

            <label>
              Variante
              <input
                value={form.variant}
                onChange={e => update('variant', e.target.value)}
                placeholder="Es. Foil, Promo..."
              />
            </label>

            <label>
              Lingua
              <select
                value={form.language}
                onChange={e => update('language', e.target.value)}
              >
                <option>Italiano</option>
                <option>Inglese</option>
                <option>Giapponese</option>
                <option>Francese</option>
                <option>Tedesco</option>
                <option>Spagnolo</option>
                <option>Portoghese</option>
                <option>Cinese</option>
                <option>Coreano</option>
                <option>Altro</option>
              </select>
            </label>

            <label>
              Condizione
              <select
                value={form.condition}
                onChange={e => update('condition', e.target.value)}
              >
                <option>Mint</option>
                <option>Near Mint</option>
                <option>Excellent</option>
                <option>Good</option>
                <option>Light Played</option>
                <option>Played</option>
                <option>Poor</option>
                <option>Non applicabile</option>
              </select>
            </label>

            <label>
              Quantità
              <input
                type="number"
                min="0"
                step="1"
                value={form.quantity}
                onChange={e => update('quantity', e.target.value)}
                required
              />
            </label>

            <label>
              Costo unitario (€)
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.unit_cost}
                onChange={e => update('unit_cost', e.target.value)}
                required
              />
            </label>

            <label>
              Ubicazione
              <input
                value={form.location}
                onChange={e => update('location', e.target.value)}
                placeholder="Es. Raccoglitore A"
              />
            </label>

            <label>
              Codice articolo
              <input
                value={form.item_code}
                onChange={e => update('item_code', e.target.value)}
                placeholder="Codice interno (opzionale)"
              />
            </label>

            <label className="form-full">
              Note
              <textarea
                rows="3"
                value={form.notes}
                onChange={e => update('notes', e.target.value)}
                placeholder="Annotazioni aggiuntive..."
              />
            </label>
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="secondary-button"
              onClick={onClose}
            >
              Annulla
            </button>

            <button
              type="submit"
              className="primary-button"
              disabled={saving}
            >
              <Save size={16} />
              {saving ? 'Salvataggio…' : 'Salva articolo'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}

export default function App() {
  const [session, setSession] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [active, setActive] = useState('Dashboard')
  const [mobileNav, setMobileNav] = useState(false)

  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)

  const [search, setSearch] = useState('')
  const [filterGame, setFilterGame] = useState('')
  const [filterLanguage, setFilterLanguage] = useState('')
  const [filterCondition, setFilterCondition] = useState('')
  const [filterType, setFilterType] = useState('')

  const [sortConfig, setSortConfig] = useState({
    key: 'name',
    direction: 'asc'
  })

  const [notice, setNotice] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState(null)

  const [catalogProducts, setCatalogProducts] = useState([])
  const [catalogLoading, setCatalogLoading] = useState(false)
  const [catalogError, setCatalogError] = useState('')
  const [catalogGame, setCatalogGame] = useState('')

  const [selectedCatalogProduct, setSelectedCatalogProduct] = useState(null)
  const [previewProductId, setPreviewProductId] = useState(null)
  const [previewPosition, setPreviewPosition] = useState({
    x: 320,
    y: 120
  })

  // Autenticazione Supabase
  useEffect(() => {
    if (!isSupabaseConfigured) {
      setAuthLoading(false)
      return
    }

    let mounted = true

    supabase.auth.getSession().then(({ data }) => {
      if (mounted) {
        setSession(data.session)
        setAuthLoading(false)
      }
    })

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((event, next) => {
      setSession(next)

      if (event === 'SIGNED_OUT' || !next) {
        setItems([])
        setNotice('')
      }
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  // Caricamento inventario
  const loadInventory = useCallback(async () => {
    if (!supabase || !session?.user) return

    setLoading(true)

    const { data, error } = await supabase
      .from('inventory_items')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      setNotice(`Errore inventario: ${error.message}`)
    } else {
      setItems(data || [])
    }

    setLoading(false)
  }, [session?.user?.id])

  useEffect(() => {
    if (session?.user) {
      loadInventory()
    } else {
      setItems([])
    }
  }, [session?.user?.id, loadInventory])

  // Ricerca catalogo Cardmarket
  useEffect(() => {
    if (active !== 'Prodotti' || !session?.user) return

    const term = search
      .trim()
      .normalize('NFC')
      .replace(/[’‘‛`´]/g, "'")
      .replace(/[“”]/g, '"')
      .replace(/\s+/g, ' ')

    if (term.length < 2) {
      setCatalogProducts([])
      setCatalogError('')
      setCatalogLoading(false)
      return
    }

    let cancelled = false

    const timer = setTimeout(async () => {
      setCatalogLoading(true)
      setCatalogError('')

      try {
        const { data, error } = await supabase.rpc(
          'search_cardmarket_catalog',
          {
            p_term: term,
            p_game: catalogGame || null,
            p_limit: 50
          }
        )

        if (cancelled) return

        if (error) {
          setCatalogError(
            `Errore ricerca catalogo: ${error.message}`
          )
          setCatalogProducts([])
        } else {
          setCatalogProducts(data || [])
        }
      } catch (err) {
        if (!cancelled) {
          setCatalogError(
            `Errore ricerca catalogo: ${err.message}`
          )
          setCatalogProducts([])
        }
      } finally {
        if (!cancelled) {
          setCatalogLoading(false)
        }
      }
    }, 300)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [active, search, catalogGame, session?.user?.id])

  // Salvataggio articolo
  async function saveItem(form) {
    setSaving(true)
    setNotice('')

    try {
      const payload = {
        ...form,
        user_id: session.user.id
      }

      let result

      if (editingItem?.id) {
        result = await supabase
          .from('inventory_items')
          .update(payload)
          .eq('id', editingItem.id)
      } else if (selectedCatalogProduct) {
        result = await supabase
          .from('inventory_items')
          .insert(payload)
          .select('id')
          .single()

        if (!result.error) {
          const linkResult = await supabase
            .from('cardmarket_products')
            .upsert(
              {
                user_id: session.user.id,
                inventory_item_id: result.data.id,
                game: selectedCatalogProduct.game,
                cardmarket_game_id:
                  selectedCatalogProduct.cardmarket_game_id,
                cardmarket_product_id:
                  selectedCatalogProduct.cardmarket_product_id,
                language:
                  selectedCatalogProduct.language || null,
                variant: null
              },
              {
                onConflict:
                  'user_id,cardmarket_game_id,cardmarket_product_id'
              }
            )

          if (linkResult.error) {
            throw new Error(
              `Articolo inserito, ma collegamento Cardmarket non riuscito: ${linkResult.error.message}`
            )
          }
        }
      } else {
        result = await supabase
          .from('inventory_items')
          .insert(payload)
      }

      if (result.error) throw result.error

      setModalOpen(false)
      setEditingItem(null)
      setSelectedCatalogProduct(null)

      setNotice(
        editingItem
          ? 'Articolo aggiornato correttamente.'
          : 'Articolo inserito correttamente.'
      )

      await loadInventory()
    } catch (err) {
      setNotice(
        `Errore durante il salvataggio: ${err.message}`
      )
    } finally {
      setSaving(false)
    }
  }

  // Eliminazione articolo
  async function deleteItem(item) {
    if (
      !window.confirm(
        `Vuoi eliminare "${item.name}"? L'operazione non può essere annullata.`
      )
    ) {
      return
    }

    const { error } = await supabase
      .from('inventory_items')
      .delete()
      .eq('id', item.id)

    if (error) {
      setNotice(`Errore durante l'eliminazione: ${error.message}`)
    } else {
      setNotice('Articolo eliminato.')
      await loadInventory()
    }
  }

  // Uscita dall'account
  async function signOut() {
    const { error } = await supabase.auth.signOut()

    if (error) {
      setNotice(error.message)
    }
  }

  // Ordinamento tabella
  function handleSort(key) {
    setSortConfig(current => ({
      key,
      direction:
        current.key === key && current.direction === 'asc'
          ? 'desc'
          : 'asc'
    }))
  }

  function getSortIndicator(key) {
    if (sortConfig.key !== key) return '↕'

    return sortConfig.direction === 'asc' ? '↑' : '↓'
  }

  // Filtri inventario
  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()

    const result = items.filter(x => {
      const matchesSearch =
        !term ||
        [
          x.name,
          x.game,
          x.set_name,
          x.language,
          x.item_type,
          x.variant,
          x.item_code,
          x.location,
          x.notes
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
          .includes(term)

      return (
        matchesSearch &&
        (!filterGame || x.game === filterGame) &&
        (!filterLanguage || x.language === filterLanguage) &&
        (!filterCondition || x.condition === filterCondition) &&
        (!filterType || x.item_type === filterType)
      )
    })

    return [...result].sort((a, b) => {
      const valueA = a[sortConfig.key] ?? ''
      const valueB = b[sortConfig.key] ?? ''

      let comparison

      if (['quantity', 'unit_cost'].includes(sortConfig.key)) {
        comparison = Number(valueA) - Number(valueB)
      } else {
        comparison = String(valueA).localeCompare(
          String(valueB),
          'it',
          {
            numeric: true,
            sensitivity: 'base'
          }
        )
      }

      return sortConfig.direction === 'asc'
        ? comparison
        : -comparison
    })
  }, [
    items,
    search,
    filterGame,
    filterLanguage,
    filterCondition,
    filterType,
    sortConfig
  ])

  function resetInventoryFilters() {
    setSearch('')
    setFilterGame('')
    setFilterLanguage('')
    setFilterCondition('')
    setFilterType('')
  }

  const totalQty = items.reduce(
    (n, x) => n + Number(x.quantity || 0),
    0
  )

  const totalCost = items.reduce(
    (n, x) =>
      n +
      Number(x.quantity || 0) *
        Number(x.unit_cost || 0),
    0
  )

  const sectionTitle =
    active === 'Dashboard' ? 'Panoramica' : active

  if (!isSupabaseConfigured) {
    return (
      <div className="auth-screen">
        <section className="auth-card">
          <h1>Configurazione necessaria</h1>
          <p className="auth-subtitle">
            Controlla le variabili VITE_SUPABASE_URL e
            VITE_SUPABASE_ANON_KEY su Cloudflare.
          </p>
        </section>
      </div>
    )
  }

  if (authLoading) {
    return (
      <div className="auth-screen">
        <div className="auth-loading">Caricamento…</div>
      </div>
    )
  }

  if (!session) {
    return <AuthScreen />
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? 'open' : ''}`}>
        <div className="brand">
          <div className="brand-mark">
            <Layers3 size={22} />
          </div>

          <div>
            <b>TCG MANAGER</b>
            <small>COLLECTION SYSTEM</small>
          </div>

          <button
            className="close-nav"
            onClick={() => setMobileNav(false)}
          >
            <X />
          </button>
        </div>

        <div className="workspace-label">WORKSPACE</div>

        <nav>
          {sections.map(([label, Icon]) => (
            <button
              key={label}
              className={`nav-link ${
                active === label ? 'selected' : ''
              }`}
              onClick={() => {
                setActive(label)
                setMobileNav(false)
              }}
            >
              <Icon size={18} />
              <span>{label}</span>
              {active === label && <ChevronRight size={15} />}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sync-status">
            <span className="status-dot status-online" />
            <div>
              <b>Cloud collegato</b>
              <small>Account sincronizzato</small>
            </div>
          </div>

          <button className="nav-link" onClick={signOut}>
            <LogOut size={18} />
            <span>Esci dall'account</span>
          </button>

          <div className="version">VERSIONE 0.3.0</div>
        </div>
      </aside>

      {mobileNav && (
        <button
          className="scrim"
          onClick={() => setMobileNav(false)}
        />
      )}

      <main className="main">
        <header className="topbar">
          <button
            className="menu-button"
            onClick={() => setMobileNav(true)}
          >
            <Menu />
          </button>

          <div className="breadcrumb">
            TCG Manager <span>/</span> <b>{sectionTitle}</b>
          </div>

          <div className="top-actions">
            <span className="cloud-pill">
              <Cloud size={15} /> Sincronizzato
            </span>

            <div className="avatar">
              {(session.user.email || 'TC')
                .slice(0, 2)
                .toUpperCase()}
            </div>
          </div>
        </header>

        <div className="content">
          <div className="page-heading">
            <div>
              <div className="eyebrow">COLLECTION OVERVIEW</div>
              <h1>{sectionTitle}</h1>
              <p>
                Gestisci la tua collezione TCG da un unico posto.
              </p>
            </div>

            {active === 'Inventario' && (
              <button
                className="primary-button"
                onClick={() => {
                  setEditingItem(null)
                  setSelectedCatalogProduct(null)
                  setModalOpen(true)
                }}
              >
                <Plus size={17} /> Nuovo articolo
              </button>
            )}
          </div>

          {notice && (
            <div className="notice">
              {notice}
              <button onClick={() => setNotice('')}>×</button>
            </div>
          )}

          {active === 'Dashboard' ? (
            <>
              <div className="section-label">
                PANORAMICA INVENTARIO
              </div>

              <div className="metrics-grid">
                <Metric
                  label="ARTICOLI"
                  value={items.length.toLocaleString('it-IT')}
                  note="Elementi registrati"
                  icon={Boxes}
                />

                <Metric
                  label="QUANTITÀ TOTALE"
                  value={totalQty.toLocaleString('it-IT')}
                  note="Copie in collezione"
                  icon={Layers3}
                />

                <Metric
                  label="COSTO COLLEZIONE"
                  value={totalCost.toLocaleString(
                    'it-IT',
                    {
                      style: 'currency',
                      currency: 'EUR'
                    }
                  )}
                  note="Costo di acquisto complessivo"
                  icon={CircleDollarSign}
                />

                <Metric
                  label="ULTIMO AGGIORNAMENTO"
                  value="—"
                  note="Price Guide Cardmarket"
                  icon={RefreshCw}
                />
              </div>

              <div className="dashboard-grid">
                <section className="panel chart-panel">
                  <div className="panel-heading">
                    <div>
                      <h2>Valore della collezione</h2>
                      <p>Andamento storico dei prezzi</p>
                    </div>
                    <span className="period">30 GIORNI</span>
                  </div>

                  <div className="empty-chart">
                    <div className="chart-placeholder">
                      <TrendingUp size={30} />
                      <b>Nessun dato storico</b>
                      <span>
                        Lo storico apparirà dopo il primo
                        aggiornamento prezzi.
                      </span>
                    </div>
                  </div>
                </section>

                <section className="panel distribution">
                  <div className="panel-heading">
                    <div>
                      <h2>Distribuzione per gioco</h2>
                      <p>Articoli presenti nell'inventario</p>
                    </div>
                  </div>

                  <div className="empty-small">
                    {items.length
                      ? `${items.length} articoli registrati.`
                      : 'Aggiungi i primi articoli.'}
                  </div>
                </section>
              </div>
            </>
          ) : active === 'Prodotti' ? (
            <>
              <div className="toolbar">
                <div className="searchbox">
                  <Search size={17} />
                  <input
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="Cerca una carta o un prodotto Cardmarket..."
                  />
                </div>

                <select
                  className="filter-select"
                  value={catalogGame}
                  onChange={e => setCatalogGame(e.target.value)}
                  aria-label="Filtra per gioco"
                >
                  <option value="">Tutti i giochi</option>
                  <option value="Magic: The Gathering">
                    Magic: The Gathering
                  </option>
                  <option value="Pokémon">Pokémon</option>
                  <option value="One Piece">One Piece</option>
                  <option value="Yu-Gi-Oh!">Yu-Gi-Oh!</option>
                  <option value="Lorcana">Lorcana</option>
                </select>
              </div>

              <section className="panel table-panel">
                <div className="panel-heading">
                  <div>
                    <h2>Catalogo Cardmarket</h2>
                    <p>Ricerca nel catalogo condiviso</p>
                  </div>

                  <span className="count-pill">
                    {catalogProducts.length} RISULTATI
                  </span>
                </div>

                {catalogError ? (
                  <div className="empty-table">
                    <b>Errore</b>
                    <span>{catalogError}</span>
                  </div>
                ) : catalogLoading ? (
                  <div className="empty-table">
                    <b>Ricerca in corso...</b>
                  </div>
                ) : search.trim().length < 2 ? (
                  <div className="empty-table">
                    <Package size={28} />
                    <b>Cerca nel catalogo</b>
                    <span>
                      Inserisci almeno 2 caratteri per cercare
                      tra i prodotti importati.
                    </span>
                  </div>
                ) : catalogProducts.length === 0 ? (
                  <div className="empty-table">
                    <Package size={28} />
                    <b>Nessun prodotto trovato</b>
                    <span>
                      Prova un altro nome o cambia il filtro
                      del gioco.
                    </span>
                  </div>
                ) : (
                  <div className="table-scroll">
                    <table>
                      <thead>
                        <tr>
                          <th>Prodotto</th>
                          <th>Gioco</th>
                          <th>Categoria</th>
                          <th>ID Cardmarket</th>
                          <th>Azioni</th>
                        </tr>
                      </thead>

                      <tbody>
                        {catalogProducts.map(product => {
                          const productKey =
                            `${product.cardmarket_game_id}-${product.cardmarket_product_id}`

                          const isPreviewOpen =
                            previewProductId === productKey

                          return (
                            <tr key={productKey}>
                              <td>
                                <div
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 12,
                                    position: 'relative',
                                    minWidth: 220
                                  }}
                                  onMouseEnter={e => {
                                    if (!product.image_url) return

                                    setPreviewProductId(productKey)

                                    setPreviewPosition({
                                      x: Math.min(
                                        e.clientX + 18,
                                        window.innerWidth - 238
                                      ),
                                      y: Math.max(
                                        12,
                                        Math.min(
                                          e.clientY - 80,
                                          window.innerHeight - 340
                                        )
                                      )
                                    })
                                  }}
                                  onMouseMove={e => {
                                    if (!product.image_url) return

                                    setPreviewPosition({
                                      x: Math.min(
                                        e.clientX + 18,
                                        window.innerWidth - 238
                                      ),
                                      y: Math.max(
                                        12,
                                        Math.min(
                                          e.clientY - 80,
                                          window.innerHeight - 340
                                        )
                                      )
                                    })
                                  }}
                                  onMouseLeave={() =>
                                    setPreviewProductId(null)
                                  }
                                >
                                  <button
                                    type="button"
                                    title={
                                      product.image_url
                                        ? 'Visualizza anteprima'
                                        : 'Immagine non disponibile'
                                    }
                                    onClick={() => {
                                      setPreviewProductId(
                                        isPreviewOpen
                                          ? null
                                          : productKey
                                      )

                                      if (!isPreviewOpen) {
                                        setPreviewPosition({
                                          x: Math.max(
                                            12,
                                            window.innerWidth - 250
                                          ),
                                          y: 100
                                        })
                                      }
                                    }}
                                    style={{
                                      border: 0,
                                      padding: 0,
                                      background: 'transparent',
                                      cursor: product.image_url
                                        ? 'zoom-in'
                                        : 'default',
                                      flex: '0 0 46px'
                                    }}
                                  >
                                    {product.image_url ? (
                                      <img
                                        src={product.image_url}
                                        alt={`Anteprima ${product.product_name}`}
                                        referrerPolicy="no-referrer"
                                        loading="lazy"
                                        onError={e => {
                                          e.currentTarget.style.display =
                                            'none'
                                        }}
                                        style={{
                                          width: 46,
                                          height: 62,
                                          objectFit: 'contain',
                                          borderRadius: 5,
                                          background:
                                            'rgba(127,127,127,.10)'
                                        }}
                                      />
                                    ) : (
                                      <span
                                        style={{
                                          width: 46,
                                          height: 62,
                                          display: 'flex',
                                          alignItems: 'center',
                                          justifyContent: 'center',
                                          borderRadius: 5,
                                          background:
                                            'rgba(127,127,127,.12)',
                                          color: 'var(--muted, #888)'
                                        }}
                                      >
                                        <Package size={20} />
                                      </span>
                                    )}
                                  </button>

                                  {product.image_url &&
                                    isPreviewOpen && (
                                      <div
                                        onClick={() =>
                                          setPreviewProductId(null)
                                        }
                                        style={{
                                          position: 'fixed',
                                          zIndex: 9999,
                                          left: previewPosition.x,
                                          top: previewPosition.y,
                                          width: 220,
                                          maxHeight:
                                            'calc(100vh - 24px)',
                                          overflow: 'auto',
                                          padding: 6,
                                          borderRadius: 9,
                                          background:
                                            'var(--panel, #20242b)',
                                          border:
                                            '1px solid var(--border, #555)',
                                          boxShadow:
                                            '0 12px 32px rgba(0,0,0,.35)',
                                          pointerEvents: 'auto'
                                        }}
                                      >
                                        <img
                                          src={product.image_url}
                                          alt={product.product_name}
                                          style={{
                                            display: 'block',
                                            width: '100%',
                                            maxHeight: 310,
                                            objectFit: 'contain',
                                            borderRadius: 5
                                          }}
                                        />

                                        <div
                                          style={{
                                            padding: '6px 3px 2px',
                                            fontSize: 12,
                                            fontWeight: 600
                                          }}
                                        >
                                          {product.product_name}
                                        </div>
                                      </div>
                                    )}

                                  <div style={{ minWidth: 0 }}>
                                    <b>{product.product_name}</b>

                                    {product.expansion ? (
                                      <small
                                        style={{
                                          display: 'block',
                                          marginTop: 3
                                        }}
                                      >
                                        · {product.expansion}
                                      </small>
                                    ) : null}
                                  </div>
                                </div>
                              </td>

                              <td>{product.game}</td>
                              <td>{product.category}</td>
                              <td>
                                {product.cardmarket_product_id}
                              </td>

                              <td className="catalog-add-cell">
                                <button
                                  type="button"
                                  className="catalog-add-button"
                                  title="Aggiungi all'inventario"
                                  onClick={() => {
                                    setEditingItem(null)
                                    setSelectedCatalogProduct(product)
                                    setModalOpen(true)
                                  }}
                                >
                                  <Plus size={16} />
                                </button>
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </>
          ) : (
            <>
              <div className="toolbar">
                <div className="searchbox">
                  <Search size={17} />
                  <input
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder={
                      active === 'Inventario'
                        ? 'Cerca nome, set, variante, codice...'
                        : `Cerca in ${active.toLowerCase()}...`
                    }
                  />
                </div>

                {active === 'Inventario' && (
                  <>
                    <select
                      className="filter-select"
                      value={filterGame}
                      onChange={e => setFilterGame(e.target.value)}
                      aria-label="Filtra per gioco"
                    >
                      <option value="">Tutti i giochi</option>
                      <option>Magic: The Gathering</option>
                      <option>Pokémon</option>
                      <option>One Piece</option>
                      <option>Yu-Gi-Oh!</option>
                      <option>Lorcana</option>
                      <option>Altro</option>
                    </select>

                    <select
                      className="filter-select"
                      value={filterType}
                      onChange={e => setFilterType(e.target.value)}
                      aria-label="Filtra per tipologia"
                    >
                      <option value="">Tutte le tipologie</option>
                      <option>Carta</option>
                      <option>Sealed</option>
                      <option>Accessorio</option>
                      <option>Altro</option>
                    </select>

                    <select
                      className="filter-select"
                      value={filterLanguage}
                      onChange={e =>
                        setFilterLanguage(e.target.value)
                      }
                      aria-label="Filtra per lingua"
                    >
                      <option value="">Tutte le lingue</option>
                      <option>Italiano</option>
                      <option>Inglese</option>
                      <option>Giapponese</option>
                      <option>Francese</option>
                      <option>Tedesco</option>
                      <option>Spagnolo</option>
                      <option>Portoghese</option>
                      <option>Cinese</option>
                      <option>Coreano</option>
                      <option>Altro</option>
                    </select>

                    <select
                      className="filter-select"
                      value={filterCondition}
                      onChange={e =>
                        setFilterCondition(e.target.value)
                      }
                      aria-label="Filtra per condizione"
                    >
                      <option value="">Tutte le condizioni</option>
                      <option>Mint</option>
                      <option>Near Mint</option>
                      <option>Excellent</option>
                      <option>Good</option>
                      <option>Light Played</option>
                      <option>Played</option>
                      <option>Poor</option>
                      <option>Non applicabile</option>
                    </select>

                    <button
                      className="secondary-button"
                      onClick={resetInventoryFilters}
                    >
                      Azzera filtri
                    </button>
                  </>
                )}

                <button
                  className="secondary-button"
                  onClick={loadInventory}
                >
                  <RefreshCw size={16} /> Aggiorna
                </button>
              </div>

              <section className="panel table-panel">
                <div className="panel-heading">
                  <div>
                    <h2>{active}</h2>
                    <p>
                      {active === 'Inventario'
                        ? 'Archivio carte, prodotti sigillati e accessori'
                        : `Gestione ${active.toLowerCase()} della collezione`}
                    </p>
                  </div>

                  <span className="count-pill">
                    {active === 'Inventario'
                      ? filtered.length
                      : 0}{' '}
                    RECORD
                  </span>
                </div>

                {active === 'Inventario' &&
                filtered.length > 0 ? (
                  <div className="table-scroll">
                    <table>
                      <thead>
                        <tr>
                          <th onClick={() => handleSort('name')}>
                            Nome {getSortIndicator('name')}
                          </th>
                          <th onClick={() => handleSort('game')}>
                            Gioco {getSortIndicator('game')}
                          </th>
                          <th
                            onClick={() => handleSort('set_name')}
                          >
                            Espansione{' '}
                            {getSortIndicator('set_name')}
                          </th>
                          <th
                            onClick={() => handleSort('language')}
                          >
                            Lingua {getSortIndicator('language')}
                          </th>
                          <th
                            onClick={() => handleSort('condition')}
                          >
                            Condizione{' '}
                            {getSortIndicator('condition')}
                          </th>
                          <th
                            onClick={() => handleSort('quantity')}
                          >
                            Q.tà {getSortIndicator('quantity')}
                          </th>
                          <th
                            onClick={() => handleSort('unit_cost')}
                          >
                            Costo {getSortIndicator('unit_cost')}
                          </th>
                          <th>Azioni</th>
                        </tr>
                      </thead>

                      <tbody>
                        {filtered.map(x => (
                          <tr key={x.id}>
                            <td><b>{x.name}</b></td>
                            <td>{x.game}</td>
                            <td>{x.set_name || '—'}</td>
                            <td>{x.language || '—'}</td>
                            <td>{x.condition || '—'}</td>
                            <td>{x.quantity}</td>
                            <td>
                              {Number(x.unit_cost || 0).toFixed(2)} €
                            </td>

                            <td className="row-actions">
                              <button
                                title="Modifica"
                                onClick={() => {
                                  setEditingItem(x)
                                  setModalOpen(true)
                                }}
                              >
                                <Pencil size={15} />
                              </button>

                              <button
                                title="Elimina"
                                onClick={() => deleteItem(x)}
                              >
                                <Trash2 size={15} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="empty-table">
                    <Package size={28} />

                    <b>
                      {loading
                        ? 'Caricamento...'
                        : 'Nessun dato da mostrare'}
                    </b>

                    <span>
                      {active === 'Inventario'
                        ? 'Usa “Nuovo articolo” per inserire il primo elemento.'
                        : 'Questa sezione sarà attivata nelle prossime fasi.'}
                    </span>

                    {active === 'Inventario' && (
                      <button
                        className="primary-button"
                        onClick={() => {
                          setEditingItem(null)
                          setSelectedCatalogProduct(null)
                          setModalOpen(true)
                        }}
                      >
                        <Plus size={16} /> Aggiungi articolo
                      </button>
                    )}
                  </div>
                )}
              </section>
            </>
          )}

          <footer>
            <span>TCG COLLECTION MANAGER</span>
            <span>{session.user.email}</span>
          </footer>
        </div>
      </main>

      {modalOpen && (
        <InventoryModal
          initial={
            editingItem ||
            (selectedCatalogProduct
              ? {
                  ...emptyForm,
                  game: selectedCatalogProduct.game,
                  item_type: (
                    selectedCatalogProduct.category || ''
                  )
                    .toLowerCase()
                    .includes('single')
                    ? 'Carta'
                    : (
                        selectedCatalogProduct.category || ''
                      )
                        .toLowerCase()
                        .includes('accessor')
                      ? 'Accessorio'
                      : 'Sealed',
                  name: selectedCatalogProduct.product_name,
                  set_name:
                    selectedCatalogProduct.expansion || '',
                  language:
                    selectedCatalogProduct.language || 'Altro',
                  item_code:
                    `CM-${selectedCatalogProduct.cardmarket_product_id}`,
                  notes:
                    `Cardmarket Product ID: ${selectedCatalogProduct.cardmarket_product_id}`
                }
              : null)
          }
          onClose={() => {
            setModalOpen(false)
            setEditingItem(null)
            setSelectedCatalogProduct(null)
          }}
          onSave={saveItem}
          saving={saving}
        />
      )}
    </div>
  )
}
