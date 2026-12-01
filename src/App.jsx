
import { useEffect, useMemo, useState } from 'react'
import { supabase, isSupabaseConfigured } from './supabase'
import {
  LayoutDashboard, Layers3, Package, TrendingUp, History, ArrowLeftRight,
  Search, Plus, RefreshCw, CircleDollarSign, Boxes, Menu, X, Cloud,
  Database, Settings, ChevronRight, LogOut, Mail, Lock, UserPlus
} from 'lucide-react'

const sections = [
  ['Dashboard', LayoutDashboard], ['Inventario', Layers3], ['Prodotti', Package],
  ['Prezzi', TrendingUp], ['Storico', History], ['Movimenti', ArrowLeftRight]
]

function Metric({label, value, note, icon: Icon}) {
  return <article className="metric">
    <div className="metric-top"><span>{label}</span><Icon size={18}/></div>
    <strong>{value}</strong><small>{note}</small>
  </article>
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
    setBusy(true); setMessage(''); setError('')
    try {
      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({ email: email.trim(), password })
        if (error) throw error
        if (data.session) setMessage('Registrazione completata. Sei entrato nel tuo account.')
        else setMessage('Registrazione avviata! Controlla la tua email e conferma l’indirizzo prima di accedere.')
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
        if (error) throw error
      }
    } catch (err) {
      setError(err.message || 'Si è verificato un errore. Riprova.')
    } finally { setBusy(false) }
  }

  return <div className="auth-screen">
    <section className="auth-card">
      <div className="auth-brand"><div className="brand-mark"><Layers3 size={23}/></div><div><b>TCG MANAGER</b><small>COLLECTION SYSTEM</small></div></div>
      <div className="auth-eyebrow">AREA PERSONALE</div>
      <h1>{mode === 'login' ? 'Bentornato' : 'Crea il tuo account'}</h1>
      <p className="auth-subtitle">{mode === 'login' ? 'Accedi per gestire e sincronizzare la tua collezione.' : 'Registrati per creare il tuo spazio personale e sincronizzare i dati tra i tuoi dispositivi.'}</p>
      <form onSubmit={submit} className="auth-form">
        <label>Email</label>
        <div className="auth-input"><Mail size={17}/><input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="nome@esempio.it" autoComplete="email" required/></div>
        <label>Password</label>
        <div className="auth-input"><Lock size={17}/><input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Almeno 6 caratteri" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} minLength={6} required/></div>
        {error && <div className="auth-error">{error}</div>}
        {message && <div className="auth-message">{message}</div>}
        <button className="auth-submit" type="submit" disabled={busy}>{busy ? 'Attendi…' : mode === 'login' ? 'Accedi' : 'Crea account'} <ChevronRight size={17}/></button>
      </form>
      <div className="auth-switch">{mode === 'login' ? 'Non hai ancora un account?' : 'Hai già un account?'} <button onClick={()=>{setMode(mode==='login'?'signup':'login');setError('');setMessage('')}}>{mode === 'login' ? 'Registrati' : 'Accedi'}</button></div>
      <div className="auth-security"><Database size={14}/> Accesso protetto · Database Supabase</div>
    </section>
  </div>
}

export default function App() {
  const [session, setSession] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [active, setActive] = useState('Dashboard')
  const [mobileNav, setMobileNav] = useState(false)
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    if (!isSupabaseConfigured) { setAuthLoading(false); return }
    let mounted = true
    supabase.auth.getSession().then(({ data }) => {
      if (mounted) { setSession(data.session); setAuthLoading(false) }
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      setItems([])
      setNotice('')
    })
    return () => { mounted = false; subscription.unsubscribe() }
  }, [])

  useEffect(() => {
    if (session?.user) loadInventory()
    else setItems([])
  }, [session?.user?.id])

  async function loadInventory() {
    if (!supabase || !session?.user) return
    setLoading(true)
    const { data, error } = await supabase.from('inventory_items')
      .select('id, game, item_type, name, set_name, language, condition, quantity, unit_cost')
      .order('created_at', { ascending: false }).limit(100)
    if (error) setNotice(`Errore nel caricamento dell'inventario: ${error.message}`)
    else setItems(data || [])
    setLoading(false)
  }

  async function signOut() {
    const { error } = await supabase.auth.signOut()
    if (error) setNotice(`Errore durante l'uscita: ${error.message}`)
  }

  const filtered = useMemo(() => items.filter(x =>
    [x.name, x.game, x.set_name, x.language].filter(Boolean).join(' ').toLowerCase().includes(search.toLowerCase())
  ), [items, search])
  const totalQty = items.reduce((n, x) => n + Number(x.quantity || 0), 0)
  const sectionTitle = active === 'Dashboard' ? 'Panoramica' : active

  if (!isSupabaseConfigured) return <div className="auth-screen"><section className="auth-card"><h1>Configurazione necessaria</h1><p className="auth-subtitle">Il collegamento a Supabase non è configurato. Controlla le variabili VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY nelle impostazioni di Cloudflare Pages.</p></section></div>
  if (authLoading) return <div className="auth-screen"><div className="auth-loading">Caricamento…</div></div>
  if (!session) return <AuthScreen />

  return <div className="app-shell">
    <aside className={`sidebar ${mobileNav ? 'open' : ''}`}>
      <div className="brand"><div className="brand-mark"><Layers3 size={22}/></div><div><b>TCG MANAGER</b><small>COLLECTION SYSTEM</small></div><button className="close-nav" onClick={()=>setMobileNav(false)}><X/></button></div>
      <div className="workspace-label">WORKSPACE</div>
      <nav>{sections.map(([label, Icon]) => <button key={label} className={`nav-link ${active===label?'selected':''}`} onClick={()=>{setActive(label);setMobileNav(false)}}><Icon size={18}/><span>{label}</span>{active===label&&<ChevronRight size={15}/>}</button>)}</nav>
      <div className="sidebar-bottom">
        <div className="sync-status"><span className="status-dot status-online"/><div><b>Cloud collegato</b><small>Account sincronizzato</small></div></div>
        <button className="nav-link" onClick={signOut}><LogOut size={18}/><span>Esci dall'account</span></button>
        <div className="version">VERSIONE 0.2.0</div>
      </div>
    </aside>
    {mobileNav && <button className="scrim" onClick={()=>setMobileNav(false)} aria-label="Chiudi menu"/>}
    <main className="main">
      <header className="topbar">
        <button className="menu-button" onClick={()=>setMobileNav(true)}><Menu/></button>
        <div className="breadcrumb">TCG Manager <span>/</span> <b>{sectionTitle}</b></div>
        <div className="top-actions"><span className="cloud-pill"><Cloud size={15}/> Sincronizzato</span><div className="avatar" title={session.user.email}>{(session.user.email || 'TC').slice(0,2).toUpperCase()}</div></div>
      </header>
      <div className="content">
        <div className="page-heading"><div><div className="eyebrow">COLLECTION OVERVIEW</div><h1>{sectionTitle}</h1><p>Gestisci la tua collezione TCG da un unico posto.</p></div><button className="primary-button" onClick={()=>setNotice('Il modulo di inserimento sarà attivato nella prossima fase.')}><Plus size={17}/> Nuovo articolo</button></div>
        {notice && <div className="notice" onClick={()=>setNotice('')}>{notice} <button>×</button></div>}
        {active==='Dashboard' ? <>
          <div className="section-label">PANORAMICA INVENTARIO</div>
          <div className="metrics-grid">
            <Metric label="ARTICOLI" value={items.length.toLocaleString('it-IT')} note="Elementi registrati" icon={Boxes}/>
            <Metric label="QUANTITÀ TOTALE" value={totalQty.toLocaleString('it-IT')} note="Copie in collezione" icon={Layers3}/>
            <Metric label="VALORE COLLEZIONE" value="—" note="In attesa dei prezzi" icon={CircleDollarSign}/>
            <Metric label="ULTIMO AGGIORNAMENTO" value="—" note="Price Guide Cardmarket" icon={RefreshCw}/>
          </div>
          <div className="dashboard-grid">
            <section className="panel chart-panel"><div className="panel-heading"><div><h2>Valore della collezione</h2><p>Andamento storico del valore Cardmarket</p></div><span className="period">30 GIORNI</span></div><div className="empty-chart"><div className="chart-placeholder"><TrendingUp size={30}/><b>Nessun dato storico</b><span>Lo storico apparirà dopo il primo aggiornamento prezzi.</span></div></div></section>
            <section className="panel distribution"><div className="panel-heading"><div><h2>Distribuzione per gioco</h2><p>Articoli presenti nell'inventario</p></div></div><div className="empty-small">I dati compariranno quando aggiungerai i primi articoli.</div></section>
          </div>
        </> : <>
          <div className="toolbar"><div className="searchbox"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder={`Cerca in ${active.toLowerCase()}...`}/></div><button className="secondary-button" onClick={loadInventory}><RefreshCw size={16}/> Aggiorna</button></div>
          <section className="panel table-panel"><div className="panel-heading"><div><h2>{active}</h2><p>{active==='Inventario'?'Archivio carte, prodotti sigillati e accessori':`Gestione ${active.toLowerCase()} della collezione`}</p></div><span className="count-pill">{active==='Inventario'?filtered.length:0} RECORD</span></div>
            {active==='Inventario' && filtered.length>0 ? <div className="table-scroll"><table><thead><tr><th>Nome</th><th>Gioco</th><th>Espansione</th><th>Lingua</th><th>Condizione</th><th>Q.tà</th></tr></thead><tbody>{filtered.map(x=><tr key={x.id}><td><b>{x.name}</b></td><td>{x.game}</td><td>{x.set_name||'—'}</td><td>{x.language||'—'}</td><td>{x.condition||'—'}</td><td>{x.quantity}</td></tr>)}</tbody></table></div> : <div className="empty-table"><Package size={28}/><b>{loading?'Caricamento...':'Nessun dato da mostrare'}</b><span>{active==='Inventario'?'Aggiungi il primo elemento per iniziare.':'Questa sezione sarà attivata nelle prossime fasi.'}</span></div>}
          </section>
        </>}
        <footer><span>TCG COLLECTION MANAGER</span><span>{session.user.email}</span></footer>
      </div>
    </main>
  </div>
}
