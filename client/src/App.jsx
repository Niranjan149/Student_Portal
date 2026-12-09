import { useEffect, useMemo, useState } from 'react';
import { BookOpen, Bookmark, ChevronDown, CircleHelp, FileText, FlaskConical, GraduationCap, LayoutDashboard, Link as LinkIcon, Plus, Search, Sparkles, Trash2, X } from 'lucide-react';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
const typeIcons = { Notes: FileText, 'Study guide': BookOpen, Video: Sparkles, Reference: Bookmark };

export default function App() {
  const [resources, setResources] = useState([]);
  const [query, setQuery] = useState('');
  const [subject, setSubject] = useState('All subjects');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ title: '', subject: '', type: 'Notes', description: '', url: '' });

  async function loadResources() {
    setError('');
    try {
      const response = await fetch(`${API}/resources`);
      if (!response.ok) throw new Error('Could not load study resources.');
      setResources(await response.json());
    } catch (err) {
      setError(`${err.message} Make sure the API and MySQL are running.`);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadResources(); }, []);

  const subjects = useMemo(() => ['All subjects', ...new Set(resources.map((item) => item.subject))], [resources]);
  const filtered = resources.filter((item) => {
    const text = `${item.title} ${item.subject} ${item.description} ${item.type}`.toLowerCase();
    return text.includes(query.toLowerCase()) && (subject === 'All subjects' || item.subject === subject);
  });

  async function addResource(event) {
    event.preventDefault();
    setError('');
    try {
      const response = await fetch(`${API}/resources`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Could not save this resource.');
      setResources((current) => [data, ...current]);
      setForm({ title: '', subject: '', type: 'Notes', description: '', url: '' });
      setIsModalOpen(false);
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteResource(id) {
    if (!window.confirm('Remove this study resource?')) return;
    try {
      const response = await fetch(`${API}/resources/${id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Could not delete this resource.');
      setResources((current) => current.filter((item) => item.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#home" aria-label="StudySpace home">
          <span className="brand-mark"><GraduationCap size={22} /></span>
          <span>study<span className="brand-light">space</span></span>
        </a>
        <p className="nav-label">WORKSPACE</p>
        <nav className="side-nav" aria-label="Main navigation">
          <a className="nav-item active" href="#home"><LayoutDashboard size={18} /> Overview</a>
          <a className="nav-item" href="#resources"><BookOpen size={18} /> Study library</a>
        </nav>
        <div className="sidebar-bottom">
          <div className="study-tip"><span className="tip-icon"><Sparkles size={16} /></span><strong>Small steps add up</strong><p>A little focused study each day goes a long way.</p></div>
          <a className="nav-item help-link" href="mailto:help@example.com"><CircleHelp size={18} /> Help & support</a>
          <div className="profile"><div className="avatar">S</div><div><strong>Student</strong><span>My learning space</span></div><ChevronDown size={16} /></div>
        </div>
      </aside>

      <main className="main-content" id="home">
        <header className="topbar"><div className="breadcrumb">Workspace <span>/</span> <strong>Overview</strong></div><div className="topbar-right"><span className="today-label">Your study hub</span><div className="avatar avatar-small">S</div></div></header>
        <section className="welcome-row">
          <div><p className="eyebrow">YOUR LEARNING, IN ONE PLACE</p><h1>Good to see you, Student <span className="wave">✦</span></h1><p className="welcome-copy">Find your next resource and keep your learning moving forward.</p></div>
          <button className="primary-button" onClick={() => setIsModalOpen(true)}><Plus size={18} /> Add resource</button>
        </section>

        <section className="summary-grid" aria-label="Study library summary">
          <article className="summary-card"><div className="summary-icon purple"><BookOpen size={19} /></div><div><span className="summary-label">In your library</span><strong>{resources.length} <small>resources</small></strong></div><span className="card-decoration">✳</span></article>
          <article className="summary-card"><div className="summary-icon mint"><FlaskConical size={19} /></div><div><span className="summary-label">Subjects covered</span><strong>{new Set(resources.map((r) => r.subject)).size} <small>subjects</small></strong></div><span className="card-decoration mint-decoration">✳</span></article>
          <article className="summary-card quote-card"><div className="summary-icon peach"><Sparkles size={19} /></div><div><span className="summary-label">A note for today</span><strong className="quote-text">Stay curious.</strong></div><span className="card-decoration peach-decoration">✳</span></article>
        </section>

        <section className="resources-section" id="resources">
          <div className="section-heading"><div><p className="eyebrow">PICK UP WHERE YOU LEFT OFF</p><h2>Your study library</h2><p className="section-subtitle">A collection of resources to help you learn at your own pace.</p></div><span className="resource-count">{filtered.length} {filtered.length === 1 ? 'resource' : 'resources'}</span></div>
          <div className="toolbar"><label className="search-box"><Search size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search topics, notes, subjects..." aria-label="Search study resources" />{query && <button className="clear-search" onClick={() => setQuery('')} aria-label="Clear search"><X size={15} /></button>}</label><label className="filter-select"><span className="sr-only">Filter by subject</span><select value={subject} onChange={(event) => setSubject(event.target.value)}>{subjects.map((item) => <option key={item}>{item}</option>)}</select><ChevronDown size={16} /></label></div>
          {error && <div className="alert" role="alert">{error}</div>}
          {loading ? <div className="empty-state"><span className="loader" />Loading your library...</div> : filtered.length ? <div className="resource-grid">{filtered.map((item) => {
            const Icon = typeIcons[item.type] || FileText;
            return <article className="resource-card" key={item.id}><div className="resource-card-top"><span className={`resource-icon ${item.type === 'Study guide' ? 'icon-mint' : item.type === 'Reference' ? 'icon-peach' : ''}`}><Icon size={19} /></span><span className="type-pill">{item.type}</span><button className="delete-button" onClick={() => deleteResource(item.id)} aria-label={`Delete ${item.title}`} title="Delete resource"><Trash2 size={16} /></button></div><span className="subject-label">{item.subject}</span><h3>{item.title}</h3><p className="resource-description">{item.description || 'A useful resource for your studies.'}</p>{item.url ? <a className="resource-link" href={item.url} target="_blank" rel="noreferrer">Open resource <LinkIcon size={14} /></a> : <span className="resource-date">Added to your library</span>}</article>;
          })}</div> : <div className="empty-state"><div className="empty-icon"><BookOpen size={23} /></div><strong>{resources.length ? 'No matching resources' : 'Your library is ready'}</strong><p>{resources.length ? 'Try another search or subject filter.' : 'Add your first resource and build a study collection that works for you.'}</p>{!resources.length && <button className="secondary-button" onClick={() => setIsModalOpen(true)}><Plus size={16} /> Add a resource</button>}</div>}
        </section>
        <footer className="footer"><span>Made for curious minds.</span><span>StudySpace <span className="footer-dot">•</span> Learn at your pace</span></footer>
      </main>

      {isModalOpen && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setIsModalOpen(false); }}><section className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div className="modal-heading"><div><p className="eyebrow">GROW YOUR LIBRARY</p><h2 id="modal-title">Add a study resource</h2></div><button className="close-button" onClick={() => setIsModalOpen(false)} aria-label="Close dialog"><X size={19} /></button></div><form onSubmit={addResource}><label>Resource title<input required maxLength="160" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Introduction to chemistry" /></label><div className="form-row"><label>Subject<input required maxLength="100" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="e.g. Chemistry" /></label><label>Resource type<select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}><option>Notes</option><option>Study guide</option><option>Video</option><option>Reference</option></select></label></div><label>Description<textarea rows="3" maxLength="1000" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="What will you learn from this?" /></label><label>Resource link <span className="optional">(optional)</span><input type="url" maxLength="2048" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="https://..." /></label><div className="modal-actions"><button type="button" className="cancel-button" onClick={() => setIsModalOpen(false)}>Cancel</button><button type="submit" className="primary-button"><Plus size={17} /> Save resource</button></div></form></section></div>}
    </div>
  );
}
