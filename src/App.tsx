import React, { useCallback, useEffect, useState } from 'react';
import { PartId } from './data/ekanBriefData';
import { Navbar } from './components/Navbar';
import { OverviewSection } from './components/OverviewSection';
import { ProblemSummarySection } from './components/ProblemSummarySection';
import { ProblemStandalonePage } from './components/ProblemStandalonePage';
import { FeaturesSection } from './components/FeaturesSection';
import { InsideEkanSection } from './components/InsideEkanSection';
import { EkanTodaySection } from './components/EkanTodaySection';
import { CompactFooter, TeamSection } from './components/TeamAndFooter';

const SECTION_IDS = ['overview', 'problem', 'features', 'inside-ekan', 'ekan-today', 'team'];

function parseRoute(): '/' | '/problem' {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  return path === '/problem' ? '/problem' : '/';
}

export const App: React.FC = () => {
  const [currentPath, setCurrentPath] = useState<'/' | '/problem'>(parseRoute);
  const [activeSection, setActiveSection] = useState('overview');
  const [selectedPart, setSelectedPart] = useState<PartId>('15');
  const [highlightedParts, setHighlightedParts] = useState<PartId[]>(['15']);

  const navigate = useCallback((to: string) => {
    if (to === '/problem') {
      window.history.pushState({}, '', '/problem');
      setCurrentPath('/problem');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const hashIdx = to.indexOf('#');
    const hash = hashIdx >= 0 ? to.slice(hashIdx + 1) : 'overview';
    window.history.pushState({}, '', `/#${hash}`);
    setCurrentPath('/');

    window.requestAnimationFrame(() => {
      window.setTimeout(() => {
        document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' });
      }, 40);
    });
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(parseRoute());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Scroll spy on homepage
  useEffect(() => {
    if (currentPath !== '/') return;

    const onScroll = () => {
      const probeY = window.innerHeight * 0.35;
      for (const id of SECTION_IDS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY && rect.bottom > probeY) {
          setActiveSection(id);
          break;
        }
      }
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [currentPath]);

  // Handle direct hash on initial load (e.g. /#inside-ekan)
  useEffect(() => {
    if (currentPath === '/' && window.location.hash) {
      const id = window.location.hash.slice(1);
      window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'auto' });
      }, 60);
    }
  }, [currentPath]);

  const handleViewParts = (parts: PartId[]) => {
    if (parts.length > 0) {
      setSelectedPart(parts[0]);
      setHighlightedParts(parts);
    }
    navigate('/#inside-ekan');
  };

  const handleSelectPart = (partId: PartId) => {
    setSelectedPart(partId);
    setHighlightedParts([partId]);
  };

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <Navbar
        currentPath={currentPath}
        activeSection={activeSection}
        onNavigate={navigate}
      />

      {currentPath === '/problem' ? (
        <>
          <ProblemStandalonePage onNavigate={navigate} />
          <CompactFooter onNavigate={navigate} />
        </>
      ) : (
        <>
          <main id="main-content">
            <OverviewSection onNavigate={navigate} />
            <ProblemSummarySection onNavigate={navigate} />
            <FeaturesSection onViewParts={handleViewParts} />
            <InsideEkanSection
              selectedPart={selectedPart}
              highlightedParts={highlightedParts}
              onSelectPart={handleSelectPart}
            />
            <EkanTodaySection onNavigate={navigate} />
            <TeamSection />
          </main>
          <CompactFooter onNavigate={navigate} />
        </>
      )}
    </>
  );
};

export default App;
