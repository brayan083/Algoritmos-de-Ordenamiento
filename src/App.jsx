import { useState } from 'react';
import BubbleSortVisualizer from './components/BubbleSortVisualizer';
import MergeSortVisualizer from './components/MergeSortVisualizer';
import QuickSortVisualizer from './components/QuickSortVisualizer';
import MergeSortTree from './components/MergeSortTree';
import MergeSortFull from './components/MergeSortFull';
import DijkstraVisualizer from './components/DijkstraVisualizer';
import { BarChart3, Layers, Zap, Network, ListTree, Menu, X } from 'lucide-react';

const algorithms = [
  { id: 'bubble',    name: 'Bubble Sort', component: BubbleSortVisualizer, icon: Zap,      color: '#22c55e' },
  { id: 'quick',     name: 'Quick Sort',  component: QuickSortVisualizer,  icon: BarChart3, color: '#a855f7' },
  { id: 'merge-full',name: 'Merge Sort',  component: MergeSortFull,        icon: ListTree,  color: '#ec4899' },
  { id: 'dijkstra',  name: 'Dijkstra',    component: DijkstraVisualizer,   icon: Network,   color: '#f59e0b' },
  // { id: 'merge', name: 'Merge Sort', component: MergeSortVisualizer, icon: Layers, color: '#3b82f6' },
  // { id: 'merge-tree', name: 'Merge Sort Tree', component: MergeSortTree, icon: Network, color: '#f59e0b' },
];

function App() {
  const [activeTab, setActiveTab] = useState('bubble');
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const ActiveComponent = algorithms.find(a => a.id === activeTab)?.component || BubbleSortVisualizer;

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#020617', color: '#f8fafc' }}>
      {/* Sidebar - Desktop */}
      <aside style={{
        width: '260px',
        background: '#0f172a',
        borderRight: '1px solid #1e293b',
        display: 'flex',
        flexDirection: 'column',
        padding: '24px 16px',
        position: 'fixed',
        height: '100vh',
        zIndex: 10,
        transition: 'transform 0.3s ease',
        transform: isMenuOpen ? 'translateX(0)' : 'translateX(-100%)',
        '@media (min-width: 1024px)': {
          transform: 'translateX(0)',
          position: 'relative',
        }
      }} className="sidebar">
        <div style={{ marginBottom: '32px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Layers size={24} color="white" />
          </div>
          <h2 style={{ fontSize: '20px', fontWeight: 800, margin: 0, letterSpacing: '-0.025em' }}>VisualSort</h2>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {algorithms.map((algo) => (
            <button
              key={algo.id}
              onClick={() => { setActiveTab(algo.id); setIsMenuOpen(false); }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 16px',
                borderRadius: '12px',
                border: 'none',
                background: activeTab === algo.id ? `${algo.color}15` : 'transparent',
                color: activeTab === algo.id ? algo.color : '#94a3b8',
                cursor: 'pointer',
                textAlign: 'left',
                fontSize: '15px',
                fontWeight: 600,
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                if (activeTab !== algo.id) {
                  e.currentTarget.style.background = '#1e293b';
                  e.currentTarget.style.color = '#f8fafc';
                }
              }}
              onMouseLeave={(e) => {
                if (activeTab !== algo.id) {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.color = '#94a3b8';
                }
              }}
            >
              <algo.icon size={20} />
              {algo.name}
            </button>
          ))}
        </nav>

        <div style={{ marginTop: 'auto', padding: '16px', background: '#1e293b', borderRadius: '16px', border: '1px solid #334155' }}>
          <p style={{ fontSize: '13px', color: '#94a3b8', margin: 0 }}>Progra III - Algoritmos</p>
          <p style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>UADE 2026</p>
        </div>
      </aside>

      {/* Main Content */}
      <main style={{ flex: 1, position: 'relative', overflowY: 'auto', marginLeft: '0px' }} className="main-content">
        {/* Mobile Header */}
        <header style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '16px 24px',
          background: '#0f172a',
          borderBottom: '1px solid #1e293b',
          position: 'sticky',
          top: 0,
          zIndex: 5,
        }} className="mobile-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Layers size={18} color="white" />
            </div>
            <h2 style={{ fontSize: '18px', fontWeight: 800, margin: 0 }}>VisualSort</h2>
          </div>
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </header>

        <div style={{ padding: '0' }}>
          <ActiveComponent />
        </div>
      </main>

      <style>{`
        @media (min-width: 1024px) {
          .sidebar { transform: translateX(0) !important; position: relative !important; }
          .mobile-header { display: none !important; }
          .main-content { margin-left: 0 !important; }
        }
        @media (max-width: 1023px) {
          .sidebar { position: fixed !important; transform: translateX(-100%); }
          .main-content { margin-left: 0 !important; width: 100%; }
        }
      `}</style>
    </div>
  );
}

export default App;
