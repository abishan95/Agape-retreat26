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
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [showIosGuide, setShowIosGuide] = useState(false);

  const [screen, setScreen] = useState<'welcome' | 'login' | 'app'>('welcome');
  const [phoneInput, setPhoneInput] = useState('');
  const [user, setUser] = useState<UserProfile | null>(null);
  const [activeTab, setActiveTab] = useState<'home' | 'schedules' | 'songs' | 'connects' | 'chat'>('home');
  const [boardingMode, setBoardingMode] = useState<'onboarding' | 'return'>('onboarding');

  const [meals, setMeals] = useState({ breakfast: '', lunch: '', dinner: '' });
  const [editingMeal, setEditingMeal] = useState<'breakfast' | 'lunch' | 'dinner' | null>(null);
  const [mealDraft, setMealDraft] = useState('');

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

  useEffect(() => {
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

    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone === true;
    if (standalone) {
      setIsInstalled(true);
      setScreen('login');
    }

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

  if (!user) return null;

  return (
    <div style={styles.appShell}>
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
        {activeTab === 'home' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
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
                    <div style={{ fontSize: '11px', color: '#CBD5E1' }}>{item.loc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'songs' && (
          <div className="neuro-card">
            <span style={styles.cardTag}>WORSHIP SONGBOOK</span>
            <h2 style={styles.pageTitle}>Songs</h2>
            <p style={styles.pageSub}>Tamil & English retreat worship lyrics</p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '14px' }}>
              {[
                { num: '01', title: 'En Yesuvae En Thunai', lang: 'Tamil' },
                { num: '02', title: 'Um Kirupai Pothum', lang: 'Tamil' },
                { num: '03', title: 'Great Are You Lord', lang: 'English' },
                { num: '04', title: 'Goodness of God', lang: 'English' },
              ].map((song) => (
                <div key={song.num} style={{ ...styles.noturnoRow, justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{ fontSize: '12px', fontWeight: 800, color: '#E05A3B' }}>{song.num}</span>
                    <strong style={{ fontSize: '13px', color: '#F8FAFC' }}>{song.title}</strong>
                  </div>
                  <span style={styles.langBadge}>{song.lang}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'connects' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div className="neuro-card">
              <span style={styles.cardTag}>FELLOWSHIP TABLE</span>
              <h2 style={styles.pageTitle}>Meal Connects</h2>
              <p style={styles.pageSub}>Fix or update who you are dining with today</p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '14px' }}>
                {(['breakfast', 'lunch', 'dinner'] as const).map((mealKey) => (
                  <div key={mealKey} style={{ ...styles.noturnoRow, justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ fontSize: '10px', fontWeight: 800, color: '#E05A3B', textTransform: 'uppercase' }}>
                        {mealKey}
                      </div>
                      <div style={{ fontSize: '14px', fontWeight: 700, color: '#F8FAFC', marginTop: '2px' }}>
                        {meals[mealKey] || 'Tap to assign companion'}
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setEditingMeal(mealKey);
                        setMealDraft(meals[mealKey]);
                      }}
                      style={styles.fixBtn}
                    >
                      Fix Name
                    </button>
                  </div>
                ))}
              </div>

              {editingMeal && (
                <div style={{ marginTop: '14px', padding: '12px', background: '#DFE3EA', borderRadius: '16px' }}>
                  <div style={{ fontSize: '11px', fontWeight: 800, color: '#1F242D', marginBottom: '6px', textTransform: 'uppercase' }}>
                    Set {editingMeal} Companion
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <input
                      type="text"
                      value={mealDraft}
                      onChange={(e) => setMealDraft(e.target.value)}
                      placeholder="Enter friend's name"
                      className="noturno-input"
                      style={{ padding: '10px 12px', fontSize: '13px' }}
                    />
                    <button onClick={saveMealCompanion} className="btn-vulcanico" style={{ width: 'auto', padding: '10px 16px' }}>
                      Save
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="neuro-card">
              <span style={styles.cardTag}>PRAYER PARTNER</span>
              <h2 style={styles.pageTitle}>Prayer Connects</h2>
              <div style={{ ...styles.noturnoTile, marginTop: '12px' }}>
                <span style={styles.tileLabel}>ASSIGNED PRAYER PARTNER</span>
                <div style={{ fontSize: '18px', fontWeight: 800, color: '#E05A3B', margin: '4px 0' }}>
                  🙏 {user.prayer_partner}
                </div>
                <p style={{ fontSize: '12px', color: '#CBD5E1', margin: 0 }}>
                  Pray together each morning and share one prayer request before lights out.
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'chat' && (
          <div className="neuro-card" style={{ display: 'flex', flexDirection: 'column', minHeight: '62vh' }}>
            <div style={styles.cardHeaderRow}>
              <div>
                <span style={styles.cardTag}>RETREAT COMMUNITY</span>
                <h2 style={styles.pageTitle}>Group Chat</h2>
              </div>
              <span style={styles.liveBadge}>● ONLINE</span>
            </div>

            <div style={styles.chatFeed}>
              {messages.map((m) => (
                <div
                  key={m.id}
                  style={{
                    alignSelf: m.mine ? 'flex-end' : 'flex-start',
                    background: m.mine ? '#C84B31' : '#282F3B',
                    color: '#F8FAFC',
                    padding: '10px 14px',
                    borderRadius: '18px',
                    maxWidth: '82%',
                  }}
                >
                  <div style={{ fontSize: '10px', fontWeight: 700, opacity: 0.85, marginBottom: '2px' }}>
                    {m.sender} • {m.time}
                  </div>
                  <div style={{ fontSize: '13px', lineHeight: 1.4 }}>{m.text}</div>
                </div>
              ))}
            </div>

            <form onSubmit={sendMessage} style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Message everyone..."
                className="noturno-input"
                style={{ padding: '12px 14px', fontSize: '13px' }}
              />
              <button type="submit" className="btn-vulcanico" style={{ width: 'auto', padding: '0 18px' }}>
                Send
              </button>
            </form>
          </div>
        )}
      </main>

      <nav style={styles.bottomNav}>
        {[
          { id: 'home', icon: '🏠', label: 'Home' },
          { id: 'schedules', icon: '📅', label: 'Schedules' },
          { id: 'songs', icon: '🎵', label: 'Songs' },
          { id: 'connects', icon: '🤝', label: 'Connects' },
          { id: 'chat', icon: '💬', label: 'Chat' },
        ].map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              style={active ? styles.navBtnActive : styles.navBtn}
            >
              <span style={{ fontSize: '17px' }}>{tab.icon}</span>
              <span style={{ fontSize: '10px', marginTop: '3px', fontWeight: active ? 800 : 600 }}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </nav>

      {toast && <div style={styles.toast}>{toast}</div>}
    </div>
  );
}

const globalCss = `
* { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }

body {
  margin: 0;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background-color: #E5E7EB;
  color: #1F242D;
}

.neuro-card {
  background: #ECEEF2;
  border-radius: 26px;
  padding: 18px;
  box-shadow: 7px 7px 16px rgba(156, 163, 175, 0.45), -7px -7px 16px rgba(255, 255, 255, 0.85);
  border: 1px solid rgba(255, 255, 255, 0.65);
}

.btn-vulcanico {
  width: 100%;
  padding: 15px 18px;
  border-radius: 16px;
  border: none;
  background: linear-gradient(135deg, #E05A3B 0%, #C84B31 100%);
  color: #F8FAFC;
  font-size: 14px;
  font-weight: 800;
  cursor: pointer;
  box-shadow: 4px 6px 14px rgba(31, 36, 45, 0.25);
  transition: transform 0.15s ease;
}
.btn-vulcanico:active { transform: scale(0.98); }

.btn-silver-outline {
  width: 100%;
  padding: 14px 18px;
  border-radius: 16px;
  border: 1.5px solid #1F242D;
  background: transparent;
  color: #1F242D;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
}

.noturno-input {
  width: 100%;
  padding: 14px 16px;
  border-radius: 14px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: #1F242D;
  color: #F8FAFC;
  font-size: 14px;
  outline: none;
}

@keyframes pulseRing {
  0% { transform: scale(0.96); box-shadow: 0 0 0 0 rgba(224, 90, 59, 0.45); }
  70% { transform: scale(1.03); box-shadow: 0 0 0 14px rgba(224, 90, 59, 0); }
  100% { transform: scale(0.96); box-shadow: 0 0 0 0 rgba(224, 90, 59, 0); }
}

.animated-logo-ring {
  border-radius: 26px;
  animation: pulseRing 2.4s infinite ease-in-out;
}
`;

if (typeof document !== 'undefined') {
  const s = document.createElement('style');
  s.innerHTML = globalCss;
  document.head.appendChild(s);
}

const styles: Record<string, React.CSSProperties> = {
  centerScreen: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', backgroundColor: '#E5E7EB' },
  welcomeWrap: { width: '100%', maxWidth: '390px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px' },
  logoBadge: { width: '74px', height: '74px', borderRadius: '24px', backgroundColor: '#1F242D', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '6px 8px 18px rgba(31, 36, 45, 0.3)' },
  eyebrow: { fontSize: '10px', fontWeight: 800, color: '#C84B31', letterSpacing: '1.5px' },
  heroTitle: { fontSize: '24px', fontWeight: 800, color: '#1F242D', margin: '6px 0 8px 0' },
  heroSubtitle: { fontSize: '13px', color: '#4B5563', lineHeight: 1.5, margin: 0 },
  iosNote: { marginTop: '14px', padding: '10px 12px', borderRadius: '12px', backgroundColor: '#1F242D', color: '#F8FAFC', fontSize: '11px', lineHeight: 1.45 },
  linkBack: { background: 'none', border: 'none', color: '#4B5563', fontSize: '12px', fontWeight: 700, cursor: 'pointer', padding: 0 },
  inputLabel: { display: 'block', fontSize: '10px', fontWeight: 800, color: '#4B5563', letterSpacing: '0.8px', marginBottom: '6px' },
  appShell: { minHeight: '100vh', backgroundColor: '#E5E7EB', paddingBottom: '105px' },
  topHeader: { position: 'sticky', top: 0, zIndex: 50, backgroundColor: '#1F242D', padding: '14px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 4px 14px rgba(31, 36, 45, 0.25)' },
  headerRightCard: { display: 'flex', alignItems: 'center', gap: '10px', backgroundColor: '#282F3B', padding: '6px 10px 6px 12px', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.08)' },
  logoutIconBtn: { background: 'rgba(224, 90, 59, 0.2)', border: '1px solid rgba(224, 90, 59, 0.45)', color: '#FCA5A5', width: '28px', height: '28px', borderRadius: '10px', cursor: 'pointer', fontSize: '12px', fontWeight: 800 },
  mainBody: { maxWidth: '450px', margin: '0 auto', padding: '18px 16px' },
  cardHeaderRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' },
  cardTag: { fontSize: '10px', fontWeight: 800, color: '#C84B31', letterSpacing: '1px' },
  verifiedPill: { fontSize: '9px', fontWeight: 800, color: '#F8FAFC', backgroundColor: '#1F242D', padding: '4px 8px', borderRadius: '8px' },
  liveBadge: { fontSize: '9px', fontWeight: 800, color: '#C84B31', backgroundColor: 'rgba(200, 75, 49, 0.14)', padding: '4px 8px', borderRadius: '8px' },
  twoColGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' },
  threeColGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' },
  noturnoTile: { backgroundColor: '#282F3B', padding: '12px 14px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.06)' },
  tileLabel: { display: 'block', fontSize: '9px', fontWeight: 800, color: '#CBD5E1', letterSpacing: '0.6px', marginBottom: '4px' },
  tileValue: { fontSize: '16px', fontWeight: 800, color: '#F8FAFC' },
  miniToggle: { padding: '4px 8px', borderRadius: '8px', border: 'none', backgroundColor: 'rgba(255,255,255,0.08)', color: '#CBD5E1', fontSize: '10px', fontWeight: 700, cursor: 'pointer' },
  miniToggleActive: { padding: '4px 8px', borderRadius: '8px', border: 'none', backgroundColor: '#C84B31', color: '#F8FAFC', fontSize: '10px', fontWeight: 800, cursor: 'pointer' },
  announcementItem: { backgroundColor: '#E3E6EC', padding: '11px 13px', borderRadius: '14px' },
  editLinkBtn: { background: 'none', border: 'none', color: '#C84B31', fontSize: '11px', fontWeight: 800, cursor: 'pointer', padding: 0 },
  mealSlotCard: { backgroundColor: '#282F3B', padding: '12px 6px', borderRadius: '16px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', cursor: 'pointer' },
  mealSlotLabel: { fontSize: '8.5px', fontWeight: 800, color: '#CBD5E1', letterSpacing: '0.5px', marginTop: '4px' },
  mealSlotName: { fontSize: '11px', fontWeight: 700, color: '#F8FAFC', marginTop: '3px', wordBreak: 'break-word' },
  pageTitle: { fontSize: '20px', fontWeight: 800, color: '#1F242D', margin: '2px 0' },
  pageSub: { fontSize: '12px', color: '#4B5563', margin: 0 },
  noturnoRow: { backgroundColor: '#282F3B', padding: '12px 14px', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '12px' },
  timePill: { backgroundColor: '#C84B31', color: '#F8FAFC', fontSize: '10px', fontWeight: 800, padding: '5px 8px', borderRadius: '10px', whiteSpace: 'nowrap' },
  langBadge: { fontSize: '10px', fontWeight: 700, color: '#CBD5E1', backgroundColor: 'rgba(255,255,255,0.08)', padding: '4px 8px', borderRadius: '8px' },
  fixBtn: { backgroundColor: '#C84B31', color: '#F8FAFC', border: 'none', borderRadius: '10px', padding: '7px 11px', fontSize: '11px', fontWeight: 800, cursor: 'pointer' },
  chatFeed: { flex: 1, display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '10px', maxHeight: '42vh', overflowY: 'auto', paddingRight: '4px' },
  bottomNav: { position: 'fixed', bottom: '16px', left: '50%', transform: 'translateX(-50%)', width: 'calc(100% - 24px)', maxWidth: '430px', backgroundColor: '#1F242D', borderRadius: '26px', padding: '10px 8px', display: 'flex', justifyContent: 'space-around', alignItems: 'center', boxShadow: '0 10px 25px rgba(31, 36, 45, 0.38)', zIndex: 100 },
  navBtn: { background: 'none', border: 'none', color: '#94A3B8', display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, cursor: 'pointer', padding: '2px 0' },
  navBtnActive: { background: 'none', border: 'none', color: '#E05A3B', display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, cursor: 'pointer', padding: '2px 0' },
  toast: { position: 'fixed', bottom: '92px', left: '50%', transform: 'translateX(-50%)', backgroundColor: '#1F242D', color: '#F8FAFC', border: '1px solid #E05A3B', padding: '10px 18px', borderRadius: '18px', fontSize: '12px', fontWeight: 700, zIndex: 200, whiteSpace: 'nowrap' },
};
