import React, { useEffect, useState } from 'react';

interface UserProfile {
  id: string;
  full_name: string;
  phone: string;
  room_number: string;
  bus_number: string;
  boarding_onboarding: string;
  boarding_return: string;
  bus_leader: string;
  prayer_partner: string;
  meals: {
    breakfast: string;
    lunch: string;
    dinner: string;
  };
}

const USERS: Record<string, UserProfile> = {
  '9578811268': {
    id: 'usr-1',
    full_name: 'Abishan',
    phone: '9578811268',
    room_number: 'Room 101',
    bus_number: 'Bus 1',
    boarding_onboarding: 'Koyambedu Metro • 06:00 AM',
    boarding_return: 'Yelagiri Main Hub • 04:00 PM',
    bus_leader: 'Bro. Samuel Raj',
    prayer_partner: 'Dharshan',
    meals: {
      breakfast: 'Prathap',
      lunch: 'Franklin',
      dinner: 'Dharshan',
    },
  },
  '7358730061': {
    id: 'usr-2',
    full_name: 'Kavin Priya',
    phone: '7358730061',
    room_number: 'Dorm B2',
    bus_number: 'Bus 2',
    boarding_onboarding: 'Tambaram Sanatorium • 06:30 AM',
    boarding_return: 'Yelagiri Main Hub • 04:00 PM',
    bus_leader: 'Sis. Deborah',
    prayer_partner: 'Maggie',
    meals: {
      breakfast: 'Maggie',
      lunch: 'Sharon',
      dinner: 'Maggie',
    },
  },
};

export default function App() {
  // PWA Install State
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [showIosGuide, setShowIosGuide] = useState(false);

  // Navigation & Auth State
  const [screen, setScreen] = useState<'welcome' | 'login' | 'app'>('welcome');
  const [phoneInput, setPhoneInput] = useState('');
  const [user, setUser] = useState<UserProfile | null>(null);
  const [activeTab, setActiveTab] = useState<'home' | 'schedules' | 'songs' | 'connects' | 'chat'>('home');
  const [boardingMode, setBoardingMode] = useState<'onboarding' | 'return'>('onboarding');

  // Meal Connects State
  const [meals, setMeals] = useState({ breakfast: '', lunch: '', dinner: '' });
  const [editingMeal, setEditingMeal] = useState<'breakfast' | 'lunch' | 'dinner' | null>(null);
  const [mealDraft, setMealDraft] = useState('');

  // Group Chat State
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState([
    { id: 1, sender: 'Bro. Samuel Raj', time: '06:15 AM', text: 'Bus 1 has departed Koyambedu! Safe journey everyone 🙏', mine: false },
    { id: 2, sender: 'Dharshan', time: '06:22 AM', text: 'Praise God! Excited for Yelagiri hills ⛰️', mine: false },
  ]);

  const [toast, setToast] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  // Dynamic PWA Manifest + 1-Click Install Prompt Setup
  useEffect(() => {
    // Inject SVG Icon & Manifest dynamically so 1-click install works even without extra public files
    const svgIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="112" fill="#1F242D"/><path d="M256 96c-48 68-112 118-112 192 0 64 50 116 112 116s112-52 112-116c0-42-24-82-56-114-6 26-22 44-42 44-22 0-38-18-38-42 0-28 14-56 24-80z" fill="#E05A3B"/><circle cx="256" cy="316" r="34" fill="#F8FAFC"/></svg>`;
    const iconDataUrl = `data:image/svg+xml;base64,${btoa(svgIcon)}`;

    if (!document.querySelector('link[rel="manifest"]')) {
      const manifestObj = {
        name: 'Agape Retreat 2026',
        short_name: "Agape '26",
        start_url: window.location.origin + '/',
        display: 'standalone',
        background_color: '#E5E7EB',
        theme_color: '#1F242D',
        icons: [
          { src: iconDataUrl, sizes: '192x192', type: 'image/svg+xml', purpose: 'any maskable' },
          { src: iconDataUrl, sizes: '512x512', type: 'image/svg+xml', purpose: 'any maskable' },
        ],
      };
      const blob = new Blob([JSON.stringify(manifestObj)], { type: 'application/json' });
      const link = document.createElement('link');
      link.rel = 'manifest';
      link.href = URL.createObjectURL(blob);
      document.head.appendChild(link);
    }

    // Check if opened directly from installed Home Screen app
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone === true;
    if (standalone) {
      setIsInstalled(true);
      setScreen('login');
    }

    // Restore saved login session
    const savedPhone = localStorage.getItem('agape_user_phone');
    if (savedPhone && USERS[savedPhone]) {
      const found = USERS[savedPhone];
      setUser(found);
      setMeals(found.meals);
      setScreen('app');
    }

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      notify('App installed to your Home Screen!');
      setScreen('login');
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  // 1-Click Install Handler
  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setDeferredPrompt(null);
        setScreen('login');
      }
      return;
    }

    const isIos = /iphone|ipad|ipod/i.test(window.navigator.userAgent);
    if (isIos) {
      setShowIosGuide(true);
    } else if (isInstalled) {
      setScreen('login');
    } else {
      notify('Open browser menu (⋮) and tap "Install app" or "Add to Home screen"');
    }
  };

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = phoneInput.replace(/\D/g, '');
    const found = USERS[clean];
    if (found) {
      setUser(found);
      setMeals(found.meals);
      localStorage.setItem('agape_user_phone', clean);
      setScreen('app');
      setActiveTab('home');
    } else {
      notify('Mobile number not found. Try 9578811268');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('agape_user_phone');
    setUser(null);
    setPhoneInput('');
    setScreen('login');
  };

  const saveMealCompanion = () => {
    if (!editingMeal || !mealDraft.trim()) return;
    setMeals((prev) => ({ ...prev, [editingMeal]: mealDraft.trim() }));
    notify(`${editingMeal.toUpperCase()} companion saved!`);
    setEditingMeal(null);
    setMealDraft('');
  };

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !user) return;
    setMessages((prev) => [
      ...prev,
      {
        id: Date.now(),
        sender: user.full_name,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        text: chatInput.trim(),
        mine: true,
      },
    ]);
    setChatInput('');
  };

  // =========================================================================
  // 1. WELCOME PAGE (Install App vs Continue with Web Browser)
  // =========================================================================
  if (screen === 'welcome') {
    return (
      <div style={styles.centerScreen}>
        <div style={styles.welcomeWrap}>
          <div className="animated-logo-ring">
            <div style={styles.logoBadge}>
              <svg width="42" height="42" viewBox="0 0 64 64" fill="none">
                <path
                  d="M32 8C24 20 14 28 14 40C14 50 22 58 32 58C42 58 50 50 50 40C50 33 46 27 41 22C40 26 37 29 34 29C30 29 28 26 28 22C28 17 30 12 32 8Z"
                  fill="#E05A3B"
                />
                <circle cx="32" cy="44" r="5" fill="#F8FAFC" />
              </svg>
            </div>
          </div>

          <div className="neuro-card" style={{ textAlign: 'center', width: '100%' }}>
            <span style={styles.eyebrow}>DECEMBER 27 – 29 • YELAGIRI</span>
            <h1 style={styles.heroTitle}>AGAPE RETREAT 2026</h1>
            <p style={styles.heroSubtitle}>
              Your official retreat companion for travel pass, live announcements, schedules, songs, meal connects, and group chat.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '24px' }}>
              <button onClick={handleInstallClick} className="btn-vulcanico">
                📲 Install App
              </button>

              <button onClick={() => setScreen('login')} className="btn-silver-outline">
                Continue with Web Browser →
              </button>
            </div>

            {showIosGuide && (
              <div style={styles.iosNote}>
                On iPhone/iPad: tap the <strong>Share</strong> icon <span style={{ fontSize: '14px' }}>⎋</span> in Safari and select <strong>"Add to Home Screen"</strong>.
              </div>
            )}
          </div>
        </div>
        {toast && <div style={styles.toast}>{toast}</div>}
      </div>
    );
  }

  // =========================================================================
  // 2. LOGIN PAGE (Animated Logo + Mobile Number Sign In)
  // =========================================================================
  if (screen === 'login') {
    return (
      <div style={styles.centerScreen}>
        <div className="neuro-card" style={{ width: '100%', maxWidth: '380px' }}>
          <button onClick={() => setScreen('welcome')} style={styles.linkBack}>
            ← Back
          </button>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', margin: '18px 0 22px 0' }}>
            <div className="animated-logo-ring">
              <div style={styles.logoBadge}>
                <svg width="38" height="38" viewBox="0 0 64 64" fill="none">
                  <path
                    d="M32 8C24 20 14 28 14 40C14 50 22 58 32 58C42 58 50 50 50 40C50 33 46 27 41 22C40 26 37 29 34 29C30 29 28 26 28 22C28 17 30 12 32 8Z"
                    fill="#E05A3B"
                  />
                  <circle cx="32" cy="44" r="5" fill="#F8FAFC" />
                </svg>
              </div>
            </div>
            <h2 style={{ fontSize: '21px', fontWeight: 800, color: '#1F242D', margin: '14px 0 4px 0' }}>
              Agape Retreat 2026
            </h2>
            <p style={{ fontSize: '12px', color: '#4B5563', margin: 0 }}>
              Enter your registered mobile number to sign in
            </p>
          </div>

          <form onSubmit={handleSignIn} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label style={styles.inputLabel}>MOBILE NUMBER</label>
              <input
                type="tel"
                inputMode="numeric"
                placeholder="Enter mobile number"
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                className="noturno-input"
                required
              />
            </div>

            <button type="submit" className="btn-vulcanico">
              Sign In →
            </button>
          </form>
        </div>
        {toast && <div style={styles.toast}>{toast}</div>}
      </div>
    );
  }

  // =========================================================================
  // 3. MAIN APP SHELL
  // =========================================================================
  if (!user) return null;

  return (
    <div style={styles.appShell}>
      {/* TOP HEADER: Left = Welcome + User Name | Right = Retreat Info */}
      <header style={styles.topHeader}>
        <div>
          <span style={{ fontSize: '10px', fontWeight: 800, color: '#E05A3B', letterSpacing: '1px' }}>
            WELCOME
          </span>
          <h1 style={{ fontSize: '19px', fontWeight: 800, color: '#F8FAFC', margin: '1px 0 0 0' }}>
            {user.full_name}
          </h1>
        </div>

        <div style={styles.headerRightCard}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '11px', fontWeight: 800, color: '#F8FAFC' }}>AGAPE '26</div>
            <div style={{ fontSize: '10px', color: '#CBD5E1' }}>Yelagiri • Dec 27–29</div>
          </div>
          <button onClick={handleLogout} title="Sign Out" style={styles.logoutIconBtn}>
            ⏻
          </button>
        </div>
      </header>

      <main style={styles.mainBody}>
        {/* ==================== TAB 1: HOME ==================== */}
        {activeTab === 'home' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            
            {/* BIG COMPONENT 1: ROOM, BUS, BOARDING POINT & BUS LEADER */}
            <section className="neuro-card">
              <div style={styles.cardHeaderRow}>
                <span style={styles.cardTag}>TRAVEL & STAY PASS</span>
                <span style={styles.verifiedPill}>CONFIRMED</span>
              </div>

              <div style={styles.twoColGrid}>
                <div style={styles.noturnoTile}>
                  <span style={styles.tileLabel}>ROOM NUMBER</span>
                  <strong style={styles.tileValue}>{user.room_number}</strong>
                </div>

                <div style={styles.noturnoTile}>
                  <span style={styles.tileLabel}>BUS NUMBER</span>
                  <strong style={{ ...styles.tileValue, color: '#E05A3B' }}>{user.bus_number}</strong>
                </div>
              </div>

              <div style={{ ...styles.noturnoTile, marginTop: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <span style={styles.tileLabel}>BOARDING POINT</span>
                  <div style={{ display: 'flex', gap: '4px' }}>
                    <button
                      type="button"
                      onClick={() => setBoardingMode('onboarding')}
                      style={boardingMode === 'onboarding' ? styles.miniToggleActive : styles.miniToggle}
                    >
                      Going
                    </button>
                    <button
                      type="button"
                      onClick={() => setBoardingMode('return')}
                      style={boardingMode === 'return' ? styles.miniToggleActive : styles.miniToggle}
                    >
                      Return
                    </button>
                  </div>
                </div>
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#F8FAFC' }}>
                  📍 {boardingMode === 'onboarding' ? user.boarding_onboarding : user.boarding_return}
                </div>
              </div>

              <div style={{ ...styles.noturnoTile, marginTop: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={styles.tileLabel}>BUS LEADER</span>
                <strong style={{ fontSize: '13px', color: '#F8FAFC' }}>👤 {user.bus_leader}</strong>
              </div>
            </section>

            {/* BIG COMPONENT 2: LATEST ANNOUNCEMENTS */}
            <section className="neuro-card" style={{ borderLeft: '4px solid #C84B31' }}>
              <div style={styles.cardHeaderRow}>
                <span style={styles.cardTag}>LATEST ANNOUNCEMENTS</span>
                <span style={styles.liveBadge}>● LIVE</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={styles.announcementItem}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '3px' }}>
                    <strong style={{ fontSize: '13px', color: '#1F242D' }}>Reporting Time at Boarding Point</strong>
                    <span style={{ fontSize: '10px', color: '#C84B31', fontWeight: 700 }}>Just now</span>
                  </div>
                  <p style={{ fontSize: '12px', color: '#4B5563', margin: 0, lineHeight: 1.45 }}>
                    Please reach your bus boarding point 15 minutes early with your luggage tagged.
                  </p>
                </div>

                <div style={styles.announcementItem}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '3px' }}>
                    <strong style={{ fontSize: '13px', color: '#1F242D' }}>Opening Worship & Orientation</strong>
                    <span style={{ fontSize: '10px', color: '#4B5563', fontWeight: 600 }}>Day 1 • 6:30 PM</span>
                  </div>
                  <p style={{ fontSize: '12px', color: '#4B5563', margin: 0, lineHeight: 1.45 }}>
                    Gather at Main Chapel Hall after check-in for welcome session and fellowship.
                  </p>
                </div>
              </div>
            </section>

            {/* BIG COMPONENT 3: TODAY'S MEAL CONNECTS BAR */}
            <section className="neuro-card">
              <div style={styles.cardHeaderRow}>
                <span style={styles.cardTag}>TODAY'S MEAL CONNECTS</span>
                <button onClick={() => setActiveTab('connects')} style={styles.editLinkBtn}>
                  Edit →
                </button>
              </div>

              <div style={styles.threeColGrid}>
                <div onClick={() => setActiveTab('connects')} style={styles.mealSlotCard}>
                  <span style={{ fontSize: '18px' }}>🍳</span>
                  <span style={styles.mealSlotLabel}>BREAKFAST</span>
                  <strong style={styles.mealSlotName}>{meals.breakfast || 'Not Fixed'}</strong>
                </div>

                <div onClick={() => setActiveTab('connects')} style={styles.mealSlotCard}>
                  <span style={{ fontSize: '18px' }}>🥗</span>
                  <span style={styles.mealSlotLabel}>LUNCH</span>
                  <strong style={styles.mealSlotName}>{meals.lunch || 'Not Fixed'}</strong>
                </div>

                <div onClick={() => setActiveTab('connects')} style={styles.mealSlotCard}>
                  <span style={{ fontSize: '18px' }}>🍲</span>
                  <span style={styles.mealSlotLabel}>DINNER</span>
                  <strong style={styles.mealSlotName}>{meals.dinner || 'Not Fixed'}</strong>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* ==================== TAB 2: SCHEDULES ==================== */}
        {activeTab === 'schedules' && (
          <div className="neuro-card">
            <span style={styles.cardTag}>FULL RETREAT ITINERARY</span>
            <h2 style={styles.pageTitle}>Schedules</h2>
            <p style={styles.pageSub}>Day-by-day sessions, meals, and fellowship timings</p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '14px' }}>
              {[
                { time: '06:00 AM', title: 'Bus Departure & Travel', loc: 'Respective Boarding Points' },
                { time: '12:30 PM', title: 'Arrival, Check-in & Lunch', loc: 'Yelagiri Retreat Dining Hall' },
                { time: '04:30 PM', title: 'Icebreaker & Team Games', loc: 'Main Grounds' },
                { time: '06:30 PM', title: 'Opening Praise & Word', loc: 'Main Chapel Auditorium' },
                { time: '08:30 PM', title: 'Dinner & Campfire Fellowship', loc: 'Outdoor Courtyard' },
              ].map((item, idx) => (
                <div key={idx} style={styles.noturnoRow}>
                  <span style={styles.timePill}>{item.time}</span>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#F8FAFC' }}>{item.title}</div>
                    <div style={{ fontSize: '11px', color: '#CBD5E1' }}>{item.loc}</div