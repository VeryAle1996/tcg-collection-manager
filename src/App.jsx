import { useEffect, useMemo, useState } from 'react'
import { supabase, isSupabaseConfigured } from './supabase'
import {
  LayoutDashboard, Layers3, Package, TrendingUp, History, ArrowLeftRight,
  Search, Plus, RefreshCw, CircleDollarSign, Boxes, Menu, X, Cloud,
  Database, Settings, Languages, ChevronRight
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

export default function App() {
  const [active, setActive] = useState('Dashboard')
  const [mobileNav, setMobileNav] = useState(false)
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    if (isSupabaseConfigured) loadInventory()
  }, [])

  async function loadInventory() {
    setLoading(true)
    const { data, error } = await supabase.from('inventory_items')
      .select('id, game, item_type, name, set_name, language, condition, quantity, unit_cost')
      .order('created_at', { ascending: false }).limit(100)
    if (error) setNotice('Database non ancora pronto: controlla lo schema SQL e i permessi.')
    else setItems(data || [])
    setLoading(false)
  }

  const filtered = useMemo(() => items.filter(x =>
    [x.name, x.game, x.set_name, x.language].filter(Boolean).join(' ').toLowerCase().includes(search.toLowerCase())
  ), [items, search])

  const totalQty = items.reduce((n, x) => n + Number(x.quantity || 0), 0)
  const sectionTitle = active === 'Dashboard' ? 'Panoramica' : active

  return <div className="app-shell">
    <aside className={`sidebar ${mobileNav ? 'open' : ''}`}>
      <div className="brand"><div className="brand-mark"><Layers3 size={22}/></div><div><b>TCG MANAGER</b><small>COLLECTION SYSTEM</small></div><button className="close-nav" onClick={()=>setMobileNav(false)}><X/></button></div>
      <div className="workspace-label">WORKSPACE</div>
      <nav>{sections.map(([label, Icon]) => <button key={label} className={`nav-link ${active===label?'selected':''}`} onClick={()=>{setActive(label);setMobileNav(false)}}><Icon size={18}/><span>{label}</span>{active===label&&<ChevronRight size={15}/>}</button>)}</nav>
      <div className="sidebar-bottom">
        <div className="sync-status"><span className="status-dot"/><div><b>{isSupabaseConfigured?'Cloud collegato':'Configurazione richiesta'}</b><small>{isSupabaseConfigured?'Database Supabase':'Collega il database'}</small></div></div>
        <button className="nav-link"><Settings size={18}/><span>Impostazioni</span></button>
        <div className="version">VERSIONE 0.1.0 · PREVIEW</div>
      </div>
    </aside>

    {mobileNav && <button className="scrim" onClick={()=>setMobileNav(false)} aria-label="Chiudi menu"/>}
    <main className="main">
      <header className="topbar">
        <button className="menu-button" onClick={()=>setMobileNav(true)}><Menu/></button>
        <div className="breadcrumb">TCG Manager <span>/</span> <b>{sectionTitle}</b></div>
        <div className="top-actions"><span className="cloud-pill"><Cloud size={15}/> {isSupabaseConfigured?'Sincronizzato':'Offline preview'}</span><div className="avatar">TC</div></div>
      </header>

      <div className="content">
        <div className="page-heading"><div><div className="eyebrow">COLLECTION OVERVIEW</div><h1>{sectionTitle}</h1><p>Gestisci la tua collezione TCG da un unico posto.</p></div><button className="primary-button" onClick={()=>setNotice('Il modulo di inserimento sarà attivato nella prossima fase.')}><Plus size={17}/> Nuovo articolo</button></div>

        {!isSupabaseConfigured && <div className="setup-banner"><div className="setup-icon"><Database/></div><div><b>Collega il tuo database</b><p>Questa è l'anteprima dell'interfaccia. Per salvare e sincronizzare i dati occorre configurare Supabase e inserire le chiavi nel file .env.</p></div><span className="setup-tag">SETUP</span></div>}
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
            {active==='Inventario' && filtered.length>0 ? <div className="table-scroll"><table><thead><tr><th>Nome</th><th>Gioco</th><th>Espansione</th><th>Lingua</th><th>Condizione</th><th>Q.tà</th></tr></thead><tbody>{filtered.map(x=><tr key={x.id}><td><b>{x.name}</b></td><td>{x.game}</td><td>{x.set_name||'—'}</td><td>{x.language||'—'}</td><td>{x.condition||'—'}</td><td>{x.quantity}</td></tr>)}</tbody></table></div> : <div className="empty-table"><Package size={28}/><b>{loading?'Caricamento...':'Nessun dato da mostrare'}</b><span>{isSupabaseConfigured?'Aggiungi il primo elemento per iniziare.':'Configura Supabase per collegare l’archivio.'}</span></div>}
          </section>
        </>}
        <footer><span>TCG COLLECTION MANAGER</span><span>Creato per la tua collezione · {new Date().getFullYear()}</span></footer>
      </div>
    </main>
  </div>
}
