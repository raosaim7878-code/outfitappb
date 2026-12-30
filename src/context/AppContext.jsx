import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { DEFAULT_BRAND, getLevelInfo } from '../config/brand';
import {
  STARTER_CLOSET,
  DEFAULT_STYLE_DNA,
  STARTER_FRIENDS,
  STARTER_CHATS,
} from '../data/seedData';
import { loadState, saveState, clearState } from '../utils/storage';
import { fetchForecast, fallbackForecast } from '../utils/weather';
import { generateOutfit } from '../utils/stylist';
import { setSfxEnabled, playSuccess, playTap } from '../utils/sound';
import { syncStatusBar, registerAndroidBackHandler } from '../utils/native';

const AppContext = createContext(null);

function makeInitialState() {
  const saved = loadState();
  const today = new Date().toISOString().slice(0, 10);

  if (saved && Array.isArray(saved.closet) && saved.closet.length > 0) {
    return saved;
  }

  const starterOutfit = {
    id: 'fit_starter_1',
    name: 'Autumn Studio Edit',
    slots: {
      outerwear: STARTER_CLOSET.find((g) => g.id === 'g_camel_coat'),
      top: STARTER_CLOSET.find((g) => g.id === 'g_cream_knit'),
      bottom: STARTER_CLOSET.find((g) => g.id === 'g_charcoal_trousers'),
      shoes: STARTER_CLOSET.find((g) => g.id === 'g_espresso_loafers'),
      watch: STARTER_CLOSET.find((g) => g.id === 'g_field_watch'),
      belt: STARTER_CLOSET.find((g) => g.id === 'g_espresso_belt'),
      extra: STARTER_CLOSET.find((g) => g.id === 'g_sunglasses'),
    },
    score: 96,
    rationale: 'Balanced ivory-to-camel warmth grounded with pleated charcoal wool and matching espresso leather.',
    occasion: 'Smart Casual',
    createdAt: new Date().toISOString(),
  };

  const casualOutfit = {
    id: 'fit_starter_2',
    name: 'Everyday Utility Uniform',
    slots: {
      outerwear: STARTER_CLOSET.find((g) => g.id === 'g_olive_overshirt'),
      top: STARTER_CLOSET.find((g) => g.id === 'g_black_tee'),
      bottom: STARTER_CLOSET.find((g) => g.id === 'g_vintage_denim'),
      shoes: STARTER_CLOSET.find((g) => g.id === 'g_chalk_sneakers'),
      watch: STARTER_CLOSET.find((g) => g.id === 'g_field_watch'),
      belt: STARTER_CLOSET.find((g) => g.id === 'g_black_belt'),
      extra: STARTER_CLOSET.find((g) => g.id === 'g_canvas_cap'),
    },
    score: 93,
    rationale: 'Relaxed twill layering over heavyweight jersey with crisp chalk soles.',
    occasion: 'Everyday',
    createdAt: new Date().toISOString(),
  };

  return {
    brand: DEFAULT_BRAND,
    theme: 'light',
    sfx: true,
    language: 'en',
    closet: STARTER_CLOSET,
    outfits: [starterOutfit, casualOutfit],
    activeOutfit: starterOutfit,
    styleDna: DEFAULT_STYLE_DNA,
    persona: {
      name: 'Studio Persona',
      heightCm: 176,
      bodyType: 'Balanced',
      skinTone: '#C69672',
      facePhoto: null,
      fullBodyPhoto: null,
      sceneryId: 'loft',
      customSceneryPrompt: '',
    },
    planner: {
      [today]: { outfitId: starterOutfit.id, event: 'Coffee & Studio Work', worn: false },
    },
    wishlist: [
      {
        id: 'wl_1',
        name: 'Suede Weekender Holdall',
        category: 'accessories',
        priceTier: 'Mid-Range',
        estPrice: '$185',
        colorHex: '#69442E',
        shopQuery: 'brown suede weekender bag',
      },
    ],
    friends: STARTER_FRIENDS,
    chats: STARTER_CHATS,
    fitPoints: 165,
    streak: 5,
    completedSteps: ['closet_seeded'],
    likedPosts: [],
    apiConfig: { provider: 'gemini', key: '' },
  };
}

export function AppProvider({ children }) {
  const [state, setState] = useState(makeInitialState);
  const [activeTab, setActiveTab] = useState('home');
  const [weather, setWeather] = useState(fallbackForecast);
  const [toasts, setToasts] = useState([]);

  // Modals
  const [showFitGun, setShowFitGun] = useState(false);
  const [showStyleDna, setShowStyleDna] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const [showPersonaModal, setShowPersonaModal] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [editingGarment, setEditingGarment] = useState(null);

  // Persist state
  useEffect(() => {
    saveState(state);
  }, [state]);

  // Apply theme, title & Android status bar
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme || 'light');
    document.title = `${state.brand?.name || 'FitVibe'} — AI Wardrobe & Stylist`;
    setSfxEnabled(state.sfx !== false);
    syncStatusBar(state.theme || 'light');
  }, [state.theme, state.brand?.name, state.sfx]);

  // Android hardware back button: close open modals first, then return to Home
  useEffect(() => {
    return registerAndroidBackHandler(() => {
      if (showFitGun) { setShowFitGun(false); return true; }
      if (showStyleDna) { setShowStyleDna(false); return true; }
      if (showUpload) { setShowUpload(false); return true; }
      if (editingGarment) { setEditingGarment(null); return true; }
      if (showPersonaModal) { setShowPersonaModal(false); return true; }
      if (showSettings) { setShowSettings(false); return true; }
      if (activeTab !== 'home') { setActiveTab('home'); return true; }
      return false;
    });
  }, [showFitGun, showStyleDna, showUpload, editingGarment, showPersonaModal, showSettings, activeTab]);

  // Fetch live Open-Meteo weather
  useEffect(() => {
    const city = state.brand?.city || DEFAULT_BRAND.city;
    let active = true;
    fetchForecast(city.lat, city.lon).then((data) => {
      if (active) setWeather(data);
    });
    return () => { active = false; };
  }, [state.brand?.city?.lat, state.brand?.city?.lon]);

  const toast = useCallback((message, tone = 'default') => {
    const id = `t_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  const awardPoints = useCallback((pts, reason) => {
    setState((prev) => ({ ...prev, fitPoints: (prev.fitPoints || 0) + pts }));
    if (reason) toast(`+${pts} Fit Points · ${reason}`);
  }, [toast]);

  const markStepDone = useCallback((stepId) => {
    setState((prev) => {
      if (prev.completedSteps?.includes(stepId)) return prev;
      return { ...prev, completedSteps: [...(prev.completedSteps || []), stepId] };
    });
  }, []);

  const addGarment = useCallback((garment, xp = 20) => {
    const newItem = {
      id: `g_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      wears: 0,
      favorite: false,
      seasons: ['All Season'],
      occasion: 'Everyday',
      fit: 'Regular',
      brand: 'My Closet',
      price: 0,
      ...garment,
    };
    setState((prev) => ({
      ...prev,
      closet: [newItem, ...prev.closet],
      fitPoints: (prev.fitPoints || 0) + xp,
    }));
    markStepDone('add_piece');
    playSuccess();
    toast(`Added "${newItem.name}" · +${xp} XP`);
    return newItem;
  }, [toast, markStepDone]);

  const updateGarment = useCallback((id, patch) => {
    setState((prev) => ({
      ...prev,
      closet: prev.closet.map((g) => (g.id === id ? { ...g, ...patch } : g)),
    }));
  }, []);

  const deleteGarment = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      closet: prev.closet.filter((g) => g.id !== id),
    }));
    toast('Removed piece from closet');
  }, [toast]);

  const saveOutfit = useCallback((outfit) => {
    const toSave = {
      ...outfit,
      id: outfit.id?.startsWith('fit_') ? outfit.id : `fit_${Date.now()}`,
      createdAt: outfit.createdAt || new Date().toISOString(),
    };
    setState((prev) => {
      const exists = prev.outfits.some((o) => o.id === toSave.id);
      return {
        ...prev,
        activeOutfit: toSave,
        outfits: exists
          ? prev.outfits.map((o) => (o.id === toSave.id ? toSave : o))
          : [toSave, ...prev.outfits],
        fitPoints: (prev.fitPoints || 0) + 15,
      };
    });
    markStepDone('save_fit');
    playSuccess();
    toast(`Saved "${toSave.name}" · +15 XP`);
  }, [toast, markStepDone]);

  const setActiveOutfit = useCallback((outfit) => {
    setState((prev) => ({ ...prev, activeOutfit: outfit }));
  }, []);

  const scheduleOutfit = useCallback((dateIso, outfitId, eventText) => {
    setState((prev) => {
      const current = prev.planner[dateIso] || {};
      return {
        ...prev,
        planner: {
          ...prev.planner,
          [dateIso]: {
            ...current,
            outfitId: outfitId ?? current.outfitId,
            event: eventText !== undefined ? eventText : current.event || '',
          },
        },
      };
    });
    markStepDone('plan_week');
    playTap();
    toast('Updated calendar plan');
  }, [toast, markStepDone]);

  const toggleDayWorn = useCallback((dateIso) => {
    setState((prev) => {
      const entry = prev.planner[dateIso];
      if (!entry) return prev;
      const nowWorn = !entry.worn;
      const outfit = prev.outfits.find((o) => o.id === entry.outfitId);
      const wornIds = new Set(
        outfit ? Object.values(outfit.slots || {}).filter(Boolean).map((g) => g.id) : []
      );
      return {
        ...prev,
        streak: nowWorn ? (prev.streak || 0) + 1 : Math.max(0, (prev.streak || 1) - 1),
        fitPoints: nowWorn ? (prev.fitPoints || 0) + 25 : prev.fitPoints,
        closet: prev.closet.map((g) =>
          wornIds.has(g.id) ? { ...g, wears: Math.max(0, (g.wears || 0) + (nowWorn ? 1 : -1)) } : g
        ),
        planner: {
          ...prev.planner,
          [dateIso]: { ...entry, worn: nowWorn },
        },
      };
    });
    playSuccess();
    toast('Logged wear count & streak!');
  }, [toast]);

  const autoPlanWeek = useCallback(() => {
    const newOutfits = [];
    const newPlanner = { ...state.planner };
    (weather.daily || []).forEach((day, idx) => {
      const fit = generateOutfit({
        closet: state.closet,
        tempC: Math.round((day.tempMax + day.tempMin) / 2),
        styleDna: state.styleDna,
        prompt: day.rainChance > 45 ? 'rainy layered smart casual' : idx >= 5 ? 'weekend casual' : 'everyday capsule',
      });
      newOutfits.push(fit);
      newPlanner[day.date] = {
        ...(newPlanner[day.date] || {}),
        outfitId: fit.id,
        event: newPlanner[day.date]?.event || (idx >= 5 ? 'Weekend Plans' : 'Daily Rotation'),
      };
    });
    setState((prev) => ({
      ...prev,
      outfits: [...newOutfits, ...prev.outfits].slice(0, 40),
      planner: newPlanner,
      fitPoints: (prev.fitPoints || 0) + 40,
    }));
    markStepDone('plan_week');
    playSuccess();
    toast('Generated 7-day weather-aware wardrobe plan · +40 XP');
  }, [state.closet, state.planner, state.styleDna, weather.daily, toast, markStepDone]);

  const updateStyleDna = useCallback((dna) => {
    setState((prev) => ({ ...prev, styleDna: dna, fitPoints: (prev.fitPoints || 0) + 35 }));
    markStepDone('style_dna');
    playSuccess();
    toast(`Style DNA saved: ${dna.season} · +35 XP`);
  }, [toast, markStepDone]);

  const updatePersona = useCallback((patch) => {
    setState((prev) => ({
      ...prev,
      persona: { ...prev.persona, ...patch },
      fitPoints: (prev.fitPoints || 0) + (patch.facePhoto || patch.fullBodyPhoto ? 30 : 0),
    }));
    markStepDone('persona');
    playSuccess();
    toast('Persona updated!');
  }, [toast, markStepDone]);

  const addToWishlist = useCallback((item) => {
    setState((prev) => ({
      ...prev,
      wishlist: [{ id: `wl_${Date.now()}`, ...item }, ...(prev.wishlist || [])],
    }));
    playTap();
    toast(`Saved "${item.name}" to wishlist`);
  }, [toast]);

  const removeFromWishlist = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      wishlist: (prev.wishlist || []).filter((w) => w.id !== id),
    }));
  }, []);

  const toggleFollowFriend = useCallback((friendId) => {
    setState((prev) => ({
      ...prev,
      friends: prev.friends.map((f) =>
        f.id === friendId ? { ...f, following: !f.following } : f
      ),
    }));
    playTap();
  }, []);

  const toggleLikePost = useCallback((friendId) => {
    setState((prev) => {
      const has = prev.likedPosts?.includes(friendId);
      return {
        ...prev,
        likedPosts: has
          ? prev.likedPosts.filter((id) => id !== friendId)
          : [...(prev.likedPosts || []), friendId],
        friends: prev.friends.map((f) =>
          f.id === friendId
            ? { ...f, sharedFit: { ...f.sharedFit, likes: f.sharedFit.likes + (has ? -1 : 1) } }
            : f
        ),
      };
    });
    playTap();
  }, []);

  const sendChatMessage = useCallback((friendId, text, outfitRef = null) => {
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const msg = { id: `m_${Date.now()}`, sender: 'me', text, outfitRef, time };
    setState((prev) => ({
      ...prev,
      chats: {
        ...prev.chats,
        [friendId]: [...(prev.chats[friendId] || []), msg],
      },
    }));
    playTap();
    // Friendly auto-reply after short pause
    setTimeout(() => {
      const replies = [
        'Clean proportions! That color balance works really well together.',
        'Instant save — I would wear that with the espresso loafers.',
        'Super cohesive palette. Definitely lock that one for the week!',
        'Love the layering here. Try swapping the eyewear for extra edge.',
      ];
      const reply = {
        id: `r_${Date.now()}`,
        sender: 'them',
        text: replies[Math.floor(Math.random() * replies.length)],
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setState((prev) => ({
        ...prev,
        chats: {
          ...prev.chats,
          [friendId]: [...(prev.chats[friendId] || []), reply],
        },
      }));
    }, 900);
  }, []);

  const updateBrand = useCallback((patch) => {
    setState((prev) => ({ ...prev, brand: { ...prev.brand, ...patch } }));
  }, []);

  const updateSettings = useCallback((patch) => {
    setState((prev) => ({ ...prev, ...patch }));
  }, []);

  const importFullState = useCallback((data) => {
    if (!data || !Array.isArray(data.closet)) {
      toast('Invalid backup file');
      return;
    }
    setState((prev) => ({ ...prev, ...data }));
    playSuccess();
    toast('Wardrobe backup restored!');
  }, [toast]);

  const resetAllData = useCallback(() => {
    clearState();
    setState(makeInitialState());
    toast('Reset to starter wardrobe');
  }, [toast]);

  const levelInfo = getLevelInfo(state.fitPoints);

  return (
    <AppContext.Provider
      value={{
        state,
        weather,
        levelInfo,
        activeTab,
        setActiveTab,
        toasts,
        toast,
        awardPoints,
        markStepDone,
        addGarment,
        updateGarment,
        deleteGarment,
        saveOutfit,
        setActiveOutfit,
        scheduleOutfit,
        toggleDayWorn,
        autoPlanWeek,
        updateStyleDna,
        updatePersona,
        addToWishlist,
        removeFromWishlist,
        toggleFollowFriend,
        toggleLikePost,
        sendChatMessage,
        updateBrand,
        updateSettings,
        importFullState,
        resetAllData,
        // Modals
        showFitGun, setShowFitGun,
        showStyleDna, setShowStyleDna,
        showUpload, setShowUpload,
        showPersonaModal, setShowPersonaModal,
        showSettings, setShowSettings,
        editingGarment, setEditingGarment,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
