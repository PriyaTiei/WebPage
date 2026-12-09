import { useCallback, useRef, useState } from 'react';
import Header from './components/Header';
import Intro3DStage from './components/Intro3DStage';
import ShowcaseStage from './components/ShowcaseStage';
import AboutCompany from './components/AboutCompany';
import CorporateFilm from './components/CorporateFilm';
import Milestones from './components/Milestones';
import Footer from './components/Footer';
import './App.css';

export default function App() {
  const [introRunId, setIntroRunId] = useState(0);
  const [introDone, setIntroDone] = useState(false);
  const [showcaseRevealed, setShowcaseRevealed] = useState(false);
  const heroViewportRef = useRef(null);

  const handleRevealShowcase = useCallback(() => {
    setShowcaseRevealed(true);
  }, []);

  const handleIntroComplete = useCallback(() => {
    setIntroDone(true);
  }, []);

  const handleReplayIntro = useCallback(() => {
    window.scrollTo(0, 0);
    setShowcaseRevealed(false);
    setIntroDone(false);
    setIntroRunId((n) => n + 1);
  }, []);

  return (
    <div id="home" className="page-canvas">
      <Header onHomeClick={handleReplayIntro} />
      <main>
        <div ref={heroViewportRef} className="hero-viewport">
          <ShowcaseStage isRevealed={showcaseRevealed} />
          {!introDone && (
            <Intro3DStage
              key={introRunId}
              onRevealShowcase={handleRevealShowcase}
              onComplete={handleIntroComplete}
            />
          )}
        </div>

        <AboutCompany heroViewportRef={heroViewportRef} />
        <CorporateFilm />
        <Milestones />
        <Footer />
      </main>
    </div>
  );
}
