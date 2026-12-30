import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Navigation from './components/Navigation';
import Toast from './components/Toast';
import FitGunModal from './components/FitGunModal';
import StyleDnaModal from './components/StyleDnaModal';
import UploadDigitizerModal from './components/UploadDigitizerModal';
import GarmentEditorModal from './components/GarmentEditorModal';
import PersonaModal from './components/PersonaModal';
import SettingsModal from './components/SettingsModal';
import HomeView from './views/HomeView';
import ClosetView from './views/ClosetView';
import LabView from './views/LabView';
import TryOnView from './views/TryOnView';
import PlannerView from './views/PlannerView';
import DiscoverView from './views/DiscoverView';
import WorldView from './views/WorldView';

function AppShell() {
  const {
    activeTab,
    showFitGun,
    showStyleDna,
    showUpload,
    editingGarment,
    showPersonaModal,
    showSettings,
  } = useApp();

  const renderView = () => {
    switch (activeTab) {
      case 'closet': return <ClosetView />;
      case 'lab': return <LabView />;
      case 'tryon': return <TryOnView />;
      case 'planner': return <PlannerView />;
      case 'discover': return <DiscoverView />;
      case 'world': return <WorldView />;
      default: return <HomeView />;
    }
  };

  return (
    <div className="app-shell">
      <Navigation />
      <main className="app-main">{renderView()}</main>
      {showFitGun && <FitGunModal />}
      {showStyleDna && <StyleDnaModal />}
      {showUpload && <UploadDigitizerModal />}
      {editingGarment && <GarmentEditorModal key={editingGarment.id} />}
      {showPersonaModal && <PersonaModal />}
      {showSettings && <SettingsModal />}
      <Toast />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
