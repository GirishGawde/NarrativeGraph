import React, { useState, useEffect } from 'react';
import DashboardView from './components/DashboardView';
import LexiconXRayView from './components/LexiconXRayView';
import SocialXRayView from './components/SocialXRayView';
import LeaderboardView from './components/LeaderboardView';
import CompareView from './components/CompareView';
import MethodologyView from './components/MethodologyView';
import NarrativeSearch from './components/NarrativeSearch';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import WatchlistView from './components/WatchlistView';
import SavedReportsView from './components/SavedReportsView';
import SettingsView from './components/SettingsView';
import HelpDocsView from './components/HelpDocsView';
import { Toaster } from 'react-hot-toast';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [coverageData, setCoverageData] = useState(null);
  const [leaderboard, setLeaderboard] = useState(null);
  const [initialUrl, setInitialUrl] = useState('');
  const [trending, setTrending] = useState([]);

  const handleQuickAnalyze = (url) => {
    setInitialUrl(url);
    setActiveTab('xray');
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const coverageRes = await fetch('https://narrativegraph-api.onrender.com/api/coverage-matrix');
        if (coverageRes.ok) {
          const coverage = await coverageRes.json();
          setCoverageData(coverage);
        }

        const leaderboardRes = await fetch('https://narrativegraph-api.onrender.com/api/leaderboard');
        if (leaderboardRes.ok) {
          const lbData = await leaderboardRes.json();
          setLeaderboard(Array.isArray(lbData) ? lbData : []);
        }

        const trendRes = await fetch('https://narrativegraph-api.onrender.com/api/trending-topics');
        if (trendRes.ok) {
          const trendData = await trendRes.json();
          setTrending(Array.isArray(trendData) ? trendData : []);
        }
      } catch (err) {
        console.error("Failed to fetch initial data:", err);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-background text-textMain font-sans">
      <Toaster position="bottom-right" toastOptions={{
        style: {
          background: '#18181b', // zinc-900
          color: '#f4f4f5', // zinc-100
          border: '1px solid rgba(255,255,255,0.1)'
        }
      }} />
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Header
          onQuickAnalyze={handleQuickAnalyze}
          trending={trending}
        />

        <main className="flex-1 p-4 md:p-8 w-full overflow-x-hidden">
          <div className={activeTab === 'dashboard' ? 'block' : 'hidden'}>
            <DashboardView leaderboard={leaderboard} coverageData={coverageData} metrics={{ topTarget: "Tech Policy", biasAlerts: "3 Active", omissionRate: "18%" }} />
          </div>
          <div className={activeTab === 'narrative-search' ? 'block' : 'hidden'}>
            <NarrativeSearch />
          </div>
          <div className={activeTab === 'xray' ? 'block' : 'hidden'}>
            <LexiconXRayView initialUrl={initialUrl} />
          </div>
          <div className={activeTab === 'social-xray' ? 'block' : 'hidden'}>
            <SocialXRayView />
          </div>
          <div className={activeTab === 'compare' ? 'block' : 'hidden'}>
            <CompareView />
          </div>
          <div className={activeTab === 'methodology' ? 'block' : 'hidden'}>
            <MethodologyView />
          </div>
          <div className={activeTab === 'leaderboard' ? 'block' : 'hidden'}>
            <LeaderboardView leaderboard={leaderboard} />
          </div>
          <div className={activeTab === 'watchlist' ? 'block' : 'hidden'}>
            <WatchlistView />
          </div>
          <div className={activeTab === 'saved' ? 'block' : 'hidden'}>
            <SavedReportsView />
          </div>
          <div className={activeTab === 'settings' ? 'block' : 'hidden'}>
            <SettingsView />
          </div>
          <div className={activeTab === 'docs' ? 'block' : 'hidden'}>
            <HelpDocsView />
          </div>
        </main>
      </div>

    </div>
  );
}

export default App;
