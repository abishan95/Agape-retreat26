import React, { useState, useEffect } from "react";
import { db } from "./firebase";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  setDoc,
  updateDoc,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import {
  Home,
  Music,
  HeartHandshake,
  MessageCircle,
  Bell,
  ShieldCheck,
  Bus,
  MapPin,
  Phone,
  BedDouble,
  Trophy,
  Download,
  LogOut,
  Send,
  FileText,
  Search,
  Sparkles,
  Calendar,
  PlusCircle,
  CheckCircle2,
  Users,
} from "lucide-react";

// Built-in fallback so your Admin number works immediately even before Firestore is populated
const FALLBACK_USERS = {
  "9578811268": {
    Name: "Abishail",
    "Phone Number": "9578811268",
    Gender: "Male",
    Category: "Campus",
    "Bus Number": "Bus 1",
    "Boarding Point": "Main Gate",
    "Bus Leader": "Leader John",
    "Room Number": "Room 101",
    "Sports Team": "Team Agape",
    IsAdmin: "TRUE",
  },
};

export default function App() {
  const [user, setUser] = useState(null);
  const [phoneInput, setPhoneInput] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loadingLogin, setLoadingLogin] = useState(false);
  const [activeTab, setActiveTab] = useState("home");

  // PWA Install Prompt state
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(false);

  // Live Firestore Data
  const [attendees, setAttendees] = useState([]);
  const [songs, setSongs] = useState([]);
  const [schedule, setSchedule] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [messages, setMessages] = useState([]);
  const [mealBookings, setMealBookings] = useState([]);
  const [prayerMatch, setPrayerMatch] = useState(null);
  const [songPdfUrl, setSongPdfUrl] = useState("");

  useEffect(() => {
    // Check saved session
    const saved = localStorage.getItem("agape_user");
    if (saved) {
      setUser(JSON.parse(saved));
    }

    // Check if running as installed PWA
    if (window.matchMedia("(display-mode: standalone)").matches) {
      setIsInstalled(true);
    }

    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    return () => window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
  }, []);

  // Load Firestore data once logged in
  useEffect(() => {
    if (!user) return;

    const unsubAnnouncements = onSnapshot(
      query(collection(db, "announcements"), orderBy("createdAt", "desc")),
      (snap) => setAnnouncements(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      () => {}
    );

    const unsubChat = onSnapshot(
      query(collection(db, "group_chat"), orderBy("createdAt", "asc")),
      (snap) => setMessages(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      () => {}
    );

    const unsubMeals = onSnapshot(
      collection(db, "meal_appointments"),
      (snap) => setMealBookings(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      () => {}
    );

    const fetchStaticCollections = async () => {
      try {
        const attSnap = await getDocs(collection(db, "attendees"));
        const attList = attSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setAttendees(attList.length ? attList : Object.values(FALLBACK_USERS));

        const songSnap = await getDocs(collection(db, "songs"));
        setSongs(songSnap.docs.map((d) => ({ id: d.id, ...d.data() })));

        const schedSnap = await getDocs(collection(db, "schedule"));
        setSchedule(schedSnap.docs.map((d) => ({ id: d.id, ...d.data() })));

        const configSnap = await getDoc(doc(db, "config", "songbook"));
        if (configSnap.exists()) {
          setSongPdfUrl(configSnap.data().pdfUrl || "");
        }

        const myPhone = String(user["Phone Number"]).trim();
        const matchSnap = await getDoc(doc(db, "prayer_matches", myPhone));
        if (matchSnap.exists()) {
          setPrayerMatch(matchSnap.data());
        }
      } catch (err) {
        setAttendees(Object.values(FALLBACK_USERS));
      }
    };

    fetchStaticCollections();
    return () => {
      unsubAnnouncements();
      unsubChat();
      unsubMeals();
    };
  }, [user]);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === "accepted") setIsInstalled(true);
      setDeferredPrompt(null);
    } else {
      alert(
        "To install Agape:\n• Android Chrome: Tap the 3 dots (⋮) → 'Install app'\n• iPhone Safari: Tap the Share icon (□↑) → 'Add to Home Screen'"
      );
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    const cleaned = phoneInput.replace(/\D/g, "").slice(-10);
    if (cleaned.length < 10) {
      setLoginError("Please enter a valid 10-digit mobile number.");
      return;
    }
    setLoadingLogin(true);
    setLoginError("");

    try {
      const docRef = doc(db, "attendees", cleaned);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const userData = docSnap.data();
        setUser(userData);
        localStorage.setItem("agape_user", JSON.stringify(userData));
      } else if (FALLBACK_USERS[cleaned]) {
        setUser(FALLBACK_USERS[cleaned]);
        localStorage.setItem("agape_user", JSON.stringify(FALLBACK_USERS[cleaned]));
      } else {
        setLoginError("Number not found in retreat list. Contact an admin.");
      }
    } catch (err) {
      if (FALLBACK_USERS[cleaned]) {
        setUser(FALLBACK_USERS[cleaned]);
        localStorage.setItem("agape_user", JSON.stringify(FALLBACK_USERS[cleaned]));
      } else {
        setLoginError("Unable to connect. Check Firebase config or try demo number.");
      }
    } finally {
      setLoadingLogin(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("agape_user");
    setUser(null);
    setPhoneInput("");
    setActiveTab("home");
  };

  // ==========================================
  // LOGIN & ONE-CLICK INSTALL SCREEN
  // ==========================================
  if (!user) {
    return (
      <div className="min-h-screen bg-arctic text-graphite flex flex-col justify-between p-6 max-w-md mx-auto">
        {/* One-Click Install Banner */}
        {!isInstalled && (
          <div className="bg-arctic shadow-neu-sm rounded-2xl p-4 flex items-center justify-between border border-white">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-arcade">
                Yelagiri Retreat • Dec 27–29
              </p>
              <p className="text-sm font-semibold text-graphite">
                Install Agape on your phone
              </p>
            </div>
            <button
              onClick={handleInstallClick}
              className="bg-arcade text-white px-4 py-2.5 rounded-xl text-xs font-bold shadow-md flex items-center gap-1.5 active:scale-95 transition"
            >
              <Download className="w-4 h-4" /> Install
            </button>
          </div>
        )}

        {/* Main Soft-Neumorphic Login Card */}
        <div className="bg-arctic shadow-neu rounded-3xl p-8 my-auto border border-white/80">
          {/* Logo Placeholder Slot */}
          <div className="w-20 h-20 mx-auto mb-5 rounded-2xl bg-arctic shadow-neu-inset flex flex-col items-center justify-center border border-graphite-soft">
            <span className="text-[10px] font-extrabold tracking-widest text-arcade">
              AGAPE
            </span>
            <span className="text-[9px] text-graphite/50 font-medium">LOGO SLOT</span>
          </div>

          <h1 className="text-3xl font-extrabold text-center tracking-tight text-graphite">
            Agape
          </h1>
          <p className="text-center text-sm text-graphite/60 mt-1 mb-8">
            Yelagiri Church Retreat • Dec 27–29
          </p>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-graphite/70 mb-2">
                Mobile Number
              </label>
              <input
                type="tel"
                maxLength={10}
                placeholder="Enter 10-digit number"
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                className="w-full px-4 py-4 rounded-2xl bg-arctic shadow-neu-inset text-graphite font-semibold text-lg tracking-wide focus:outline-none focus:ring-2 focus:ring-arcade/40"
              />
            </div>

            {loginError && (
              <p className="text-xs font-semibold text-arcade text-center">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={loadingLogin}
              className="w-full py-4 rounded-2xl bg-arcade text-white font-bold text-base shadow-lg shadow-arcade/30 active:scale-98 transition"
            >
              {loadingLogin ? "Verifying..." : "Enter Retreat Pass"}
            </button>
          </form>
        </div>

        <p className="text-center text-xs text-graphite/40">
          Passwordless Access • Synced with Retreat Desk
        </p>
      </div>
    );
  }

  const isAdmin = String(user.IsAdmin).toUpperCase() === "TRUE";

  return (
    <div className="min-h-screen bg-arctic text-graphite pb-28 max-w-md mx-auto relative">
      {/* Top App Bar with Logo Placeholder */}
      <header className="sticky top-0 z-20 bg-arctic/85 backdrop-blur-md px-5 py-4 flex items-center justify-between border-b border-graphite-soft/60">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-arctic shadow-neu-sm flex items-center justify-center border border-white text-[9px] font-extrabold text-arcade">
            LOGO
          </div>
          <div>
            <h1 className="text-lg font-extrabold leading-none text-graphite">
              Agape
            </h1>
            <p className="text-[11px] font-medium text-graphite/60 mt-0.5">
              Yelagiri • Dec 27–29
            </p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          title="Logout"
          className="p-2.5 rounded-xl bg-arctic shadow-neu-sm text-graphite/70 hover:text-arcade active:shadow-neu-inset"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </header>

      {/* Main Content Area */}
      <main className="p-5 space-y-6">
        {activeTab === "home" && (
          <HomeTab user={user} schedule={schedule} />
        )}
        {activeTab === "songs" && (
          <SongsTab songs={songs} pdfUrl={songPdfUrl} />
        )}
        {activeTab === "appointments" && (
          <AppointmentsTab
            user={user}
            attendees={attendees}
            mealBookings={mealBookings}
            prayerMatch={prayerMatch}
            setPrayerMatch={setPrayerMatch}
          />
        )}
        {activeTab === "chat" && (
          <ChatTab user={user} messages={messages} />
        )}
        {activeTab === "alerts" && (
          <AlertsTab announcements={announcements} />
        )}
        {activeTab === "admin" && isAdmin && (
          <AdminTab
            attendees={attendees}
            setAttendees={setAttendees}
            songPdfUrl={songPdfUrl}
            setSongPdfUrl={setSongPdfUrl}
          />
        )}
      </main>

      {/* Floating Glassmorphic Bottom Navigation Bar */}
      <nav className="fixed bottom-4 left-1/2 -translate-x-1/2 w-[94%] max-w-md z-30 rounded-3xl bg-arctic/80 backdrop-blur-xl border border-white/90 shadow-neu px-2 py-2 flex justify-around items-center">
        <NavBtn
          icon={Home}
          label="Pass"
          active={activeTab === "home"}
          onClick={() => setActiveTab("home")}
        />
        <NavBtn
          icon={Music}
          label="Songs"
          active={activeTab === "songs"}
          onClick={() => setActiveTab("songs")}
        />
        <NavBtn
          icon={HeartHandshake}
          label="Meetups"
          active={activeTab === "appointments"}
          onClick={() => setActiveTab("appointments")}
        />
        <NavBtn
          icon={MessageCircle}
          label="Chat"
          active={activeTab === "chat"}
          onClick={() => setActiveTab("chat")}
        />
        <NavBtn
          icon={Bell}
          label="Alerts"
          active={activeTab === "alerts"}
          onClick={() => setActiveTab("alerts")}
          badge={announcements.length > 0}
        />
        {isAdmin && (
          <NavBtn
            icon={ShieldCheck}
            label="Admin"
            active={activeTab === "admin"}
            onClick={() => setActiveTab("admin")}
          />
        )}
      </nav>
    </div>
  );
}

function NavBtn({ icon: Icon, label, active, onClick, badge }) {
  return (
    <button
      onClick={onClick}
      className={`relative flex flex-col items-center justify-center py-1.5 px-2.5 rounded-2xl transition-all ${
        active
          ? "bg-arcade text-white shadow-md shadow-arcade/30 scale-105"
          : "text-graphite/60 hover:text-graphite"
      }`}
    >
      <Icon className="w-4 h-4" />
      <span className="text-[10px] font-bold mt-1">{label}</span>
      {badge && !active && (
        <span className="absolute top-1.5 right-2 w-2 h-2 rounded-full bg-arcade" />
      )}
    </button>
  );
}

// ==========================================
// 1. HOME / PERSONALIZED PASS TAB
// ==========================================
function HomeTab({ user, schedule }) {
  return (
    <div className="space-y-5">
      {/* Greeting Banner */}
      <div className="bg-arctic shadow-neu rounded-3xl p-6 border border-white">
        <div className="flex items-center justify-between">
          <div>
            <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-arcade/10 text-arcade">
              {user.Category} • {user.Gender}
            </span>
            <h2 className="text-2xl font-extrabold text-graphite mt-2">
              {user.Name}
            </h2>
            <p className="text-xs text-graphite/60 font-medium">
              ID: {user["Phone Number"]}
            </p>
          </div>
          <div className="text-right">
            <span className="text-[10px] uppercase font-bold text-graphite/50 block">
              Sports Team
            </span>
            <span className="inline-flex items-center gap-1 mt-1 px-3 py-1.5 rounded-xl bg-graphite text-white text-xs font-bold">
              <Trophy className="w-3.5 h-3.5 text-arcade" />
              {user["Sports Team"] || "TBA"}
            </span>
          </div>
        </div>
      </div>

      {/* Travel & Boarding Card */}
      <div className="bg-arctic shadow-neu rounded-3xl p-5 border border-white space-y-4">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-graphite/50 flex items-center gap-2">
          <Bus className="w-4 h-4 text-arcade" /> Travel & Boarding
        </h3>
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3.5 rounded-2xl bg-arctic shadow-neu-inset">
            <p className="text-[11px] text-graphite/50 font-semibold">Bus Number</p>
            <p className="text-base font-extrabold text-graphite mt-0.5">
              {user["Bus Number"] || "TBA"}
            </p>
          </div>
          <div className="p-3.5 rounded-2xl bg-arctic shadow-neu-inset">
            <p className="text-[11px] text-graphite/50 font-semibold">Bus Leader</p>
            <p className="text-base font-extrabold text-graphite mt-0.5">
              {user["Bus Leader"] || "TBA"}
            </p>
          </div>
        </div>
        <div className="p-3.5 rounded-2xl bg-arctic shadow-neu-inset flex items-center gap-3">
          <MapPin className="w-5 h-5 text-arcade shrink-0" />
          <div>
            <p className="text-[11px] text-graphite/50 font-semibold">Boarding Point</p>
            <p className="text-sm font-bold text-graphite">
              {user["Boarding Point"] || "TBA"}
            </p>
          </div>
        </div>
      </div>

      {/* Stay / Accommodation Card */}
      <div className="bg-arctic shadow-neu rounded-3xl p-5 border border-white flex items-center justify-between">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-arcade/10 text-arcade flex items-center justify-center">
            <BedDouble className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-graphite/50">Room / Dormitory</p>
            <p className="text-lg font-extrabold text-graphite">
              {user["Room Number"] || "TBA"}
            </p>
          </div>
        </div>
        <span className="text-xs font-bold text-arcade bg-arcade/10 px-3 py-1 rounded-xl">
          Yelagiri
        </span>
      </div>

      {/* Schedule Preview */}
      {schedule.length > 0 && (
        <div className="bg-arctic shadow-neu rounded-3xl p-5 border border-white space-y-3">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-graphite/50 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-arcade" /> Retreat Schedule
          </h3>
          {schedule.map((item, idx) => (
            <div
              key={idx}
              className="p-3 rounded-2xl bg-arctic shadow-neu-inset flex justify-between items-center"
            >
              <div>
                <p className="text-xs font-bold text-arcade">{item.Day}</p>
                <p className="text-sm font-bold text-graphite">
                  {item["Time Event"] || item.Event}
                </p>
              </div>
              <span className="text-xs font-semibold text-graphite/60">
                {item.Location}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ==========================================
// 2. SONGS & PDF SONGBOOK TAB
// ==========================================
function SongsTab({ songs, pdfUrl }) {
  const [mode, setMode] = useState("pdf");
  const [search, setSearch] = useState("");
  const [selectedSong, setSelectedSong] = useState(null);
  const [fontSize, setFontSize] = useState(16);

  const filtered = songs.filter((s) =>
    String(s["Song Title"] || "")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="flex p-1.5 rounded-2xl bg-arctic shadow-neu-inset">
        <button
          onClick={() => setMode("pdf")}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition ${
            mode === "pdf" ? "bg-arcade text-white shadow" : "text-graphite/60"
          }`}
        >
          Songbook PDF
        </button>
        <button
          onClick={() => setMode("lyrics")}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition ${
            mode === "lyrics" ? "bg-arcade text-white shadow" : "text-graphite/60"
          }`}
        >
          Synced Song List
        </button>
      </div>

      {mode === "pdf" ? (
        <div className="bg-arctic shadow-neu rounded-3xl p-5 border border-white space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-graphite flex items-center gap-2">
              <FileText className="w-5 h-5 text-arcade" /> Retreat Songbook PDF
            </h2>
            {pdfUrl && (
              <a
                href={pdfUrl}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-bold bg-arcade text-white px-3 py-1.5 rounded-xl"
              >
                Open Fullscreen
              </a>
            )}
          </div>
          {pdfUrl ? (
            <iframe
              src={pdfUrl}
              title="Retreat Songbook"
              className="w-full h-[60vh] rounded-2xl border border-graphite-soft"
            />
          ) : (
            <div className="p-8 text-center rounded-2xl bg-arctic shadow-neu-inset">
              <FileText className="w-10 h-10 text-graphite/30 mx-auto mb-2" />
              <p className="text-sm font-bold text-graphite">
                Songbook PDF Not Attached Yet
              </p>
              <p className="text-xs text-graphite/60 mt-1">
                Admins can paste the Google Drive / PDF link in the Admin tab to display it here.
              </p>
            </div>
          )}
        </div>
      ) : selectedSong ? (
        <div className="bg-arctic shadow-neu rounded-3xl p-5 border border-white space-y-4">
          <div className="flex justify-between items-center">
            <button
              onClick={() => setSelectedSong(null)}
              className="text-xs font-bold text-arcade"
            >
              ← Back to Songs
            </button>
            <div className="flex gap-2">
              <button
                onClick={() => setFontSize((f) => Math.max(12, f - 2))}
                className="px-2.5 py-1 rounded-lg bg-arctic shadow-neu-sm text-xs font-bold"
              >
                A-
              </button>
              <button
                onClick={() => setFontSize((f) => Math.min(26, f + 2))}
                className="px-2.5 py-1 rounded-lg bg-arctic shadow-neu-sm text-xs font-bold"
              >
                A+
              </button>
            </div>
          </div>
          <h3 className="text-xl font-extrabold text-graphite">
            {selectedSong["Song Title"]}
          </h3>
          <pre
            style={{ fontSize: `${fontSize}px` }}
            className="whitespace-pre-wrap font-sans leading-relaxed text-graphite/90"
          >
            {selectedSong["Lyrics / PDF Link"] || "Lyrics coming soon."}
          </pre>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-graphite/40 absolute left-4 top-3.5" />
            <input
              type="text"
              placeholder="Search retreat songs..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-2xl bg-arctic shadow-neu-inset text-sm focus:outline-none"
            />
          </div>
          {filtered.length === 0 ? (
            <p className="text-center text-xs text-graphite/50 py-6">
              No songs synced from Google Sheet yet.
            </p>
          ) : (
            filtered.map((song, i) => (
              <button
                key={i}
                onClick={() => setSelectedSong(song)}
                className="w-full text-left p-4 rounded-2xl bg-arctic shadow-neu-sm border border-white flex justify-between items-center"
              >
                <div>
                  <p className="font-bold text-sm text-graphite">
                    {song["Song Title"]}
                  </p>
                  <p className="text-xs text-graphite/50">{song.Language}</p>
                </div>
                <span className="text-xs font-bold text-arcade">View →</span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}

// ==========================================
// 3. APPOINTMENTS (MEALS & PRAYER MATCHMAKING)
// ==========================================
function AppointmentsTab({
  user,
  attendees,
  mealBookings,
  prayerMatch,
  setPrayerMatch,
}) {
  const [subTab, setSubTab] = useState("meals");
  const [day, setDay] = useState("Dec 27");
  const [meal, setMeal] = useState("Lunch");
  const [partnerPhone, setPartnerPhone] = useState("");
  const [matching, setMatching] = useState(false);

  const myGender = String(user.Gender || "").toLowerCase();
  const myCategory = String(user.Category || "").toLowerCase();
  const myPhone = String(user["Phone Number"]).trim();

  // Strict same-gender filter for meal appointments
  const sameGenderPeers = attendees.filter(
    (a) =>
      String(a.Gender || "").toLowerCase() === myGender &&
      String(a["Phone Number"]).trim() !== myPhone
  );

  const handleBookMeal = async (e) => {
    e.preventDefault();
    if (!partnerPhone) return;
    const partner = sameGenderPeers.find(
      (p) => String(p["Phone Number"]).trim() === partnerPhone
    );
    if (!partner) return;

    await addDoc(collection(db, "meal_appointments"), {
      day,
      meal,
      gender: user.Gender,
      fromName: user.Name,
      fromPhone: myPhone,
      toName: partner.Name,
      toPhone: partnerPhone,
      createdAt: serverTimestamp(),
    });
    setPartnerPhone("");
  };

  // Prayer Matchmaking Algorithm:
  // 1. Same gender only (Brother <-> Brother, Sister <-> Sister)
  // 2. Teen <-> Teen or Campus
  // 3. Campus <-> Teen or Campus
  // 4. Single / Married <-> Single or Married
  const handleFindPrayerPartner = async () => {
    setMatching(true);
    try {
      const eligiblePool = sameGenderPeers.filter((candidate) => {
        const candCat = String(candidate.Category || "").toLowerCase();
        if (myCategory === "teen" || myCategory === "campus") {
          return candCat === "teen" || candCat === "campus";
        }
        return candCat === "single" || candCat === "married";
      });

      if (eligiblePool.length === 0) {
        alert(
          "No eligible prayer partners available in your group yet. Once more attendees are added to the sheet, try again!"
        );
        setMatching(false);
        return;
      }

      const chosen =
        eligiblePool[Math.floor(Math.random() * eligiblePool.length)];
      const matchData = {
        partnerName: chosen.Name,
        partnerPhone: chosen["Phone Number"],
        partnerCategory: chosen.Category,
        partnerRoom: chosen["Room Number"] || "TBA",
        matchedAt: new Date().toISOString(),
      };

      await setDoc(doc(db, "prayer_matches", myPhone), matchData);
      setPrayerMatch(matchData);
    } finally {
      setMatching(false);
    }
  };

  const myMeals = mealBookings.filter(
    (m) => m.fromPhone === myPhone || m.toPhone === myPhone
  );

  return (
    <div className="space-y-5">
      <div className="flex p-1.5 rounded-2xl bg-arctic shadow-neu-inset">
        <button
          onClick={() => setSubTab("meals")}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition ${
            subTab === "meals" ? "bg-arcade text-white shadow" : "text-graphite/60"
          }`}
        >
          Meal Time-Spending
        </button>
        <button
          onClick={() => setSubTab("prayer")}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition ${
            subTab === "prayer"
              ? "bg-arcade text-white shadow"
              : "text-graphite/60"
          }`}
        >
          Prayer Matchmaking
        </button>
      </div>

      {subTab === "meals" ? (
        <div className="space-y-5">
          <form
            onSubmit={handleBookMeal}
            className="bg-arctic shadow-neu rounded-3xl p-5 border border-white space-y-4"
          >
            <h3 className="text-sm font-extrabold text-graphite">
              Book Fellowship Meal ({myGender === "male" ? "Brothers" : "Sisters"} Only)
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <select
                value={day}
                onChange={(e) => setDay(e.target.value)}
                className="p-3 rounded-xl bg-arctic shadow-neu-inset text-xs font-bold"
              >
                <option>Dec 27</option>
                <option>Dec 28</option>
                <option>Dec 29</option>
              </select>
              <select
                value={meal}
                onChange={(e) => setMeal(e.target.value)}
                className="p-3 rounded-xl bg-arctic shadow-neu-inset text-xs font-bold"
              >
                <option>Breakfast</option>
                <option>Lunch</option>
                <option>Dinner</option>
              </select>
            </div>

            <select
              value={partnerPhone}
              onChange={(e) => setPartnerPhone(e.target.value)}
              className="w-full p-3.5 rounded-xl bg-arctic shadow-neu-inset text-xs font-bold"
            >
              <option value="">
                Select a {myGender === "male" ? "Brother" : "Sister"}...
              </option>
              {sameGenderPeers.map((p) => (
                <option key={p["Phone Number"]} value={p["Phone Number"]}>
                  {p.Name} ({p.Category})
                </option>
              ))}
            </select>

            <button
              type="submit"
              className="w-full py-3.5 rounded-2xl bg-arcade text-white text-xs font-bold shadow-md"
            >
              Confirm Meal Appointment
            </button>
          </form>

          {/* Confirmed Appointments List */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-graphite/50">
              My Confirmed Meals
            </h4>
            {myMeals.length === 0 ? (
              <p className="text-xs text-graphite/50">No meal appointments yet.</p>
            ) : (
              myMeals.map((m) => (
                <div
                  key={m.id}
                  className="p-4 rounded-2xl bg-arctic shadow-neu-sm border border-white flex justify-between items-center"
                >
                  <div>
                    <p className="text-xs font-bold text-arcade">
                      {m.day} • {m.meal}
                    </p>
                    <p className="text-sm font-extrabold text-graphite">
                      {m.fromPhone === myPhone ? m.toName : m.fromName}
                    </p>
                  </div>
                  <CheckCircle2 className="w-5 h-5 text-arcade" />
                </div>
              ))
            )}
          </div>
        </div>
      ) : (
        <div className="bg-arctic shadow-neu rounded-3xl p-6 border border-white text-center space-y-4">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-arcade/10 text-arcade flex items-center justify-center">
            <Sparkles className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-extrabold text-graphite">
            Retreat Prayer Partner
          </h3>
          <p className="text-xs text-graphite/60 leading-relaxed">
            Automatically pairs{" "}
            <span className="font-bold text-graphite">
              {myCategory === "teen" || myCategory === "campus"
                ? "Teen & Campus"
                : "Singles & Married"}
            </span>{" "}
            {myGender === "male" ? "Brothers" : "Sisters"} to pray for one another during the retreat.
          </p>

          {prayerMatch ? (
            <div className="p-5 rounded-2xl bg-arctic shadow-neu-inset text-left space-y-1.5">
              <p className="text-[11px] font-bold uppercase text-arcade">
                Your Matched Prayer Partner
              </p>
              <p className="text-xl font-extrabold text-graphite">
                {prayerMatch.partnerName}
              </p>
              <p className="text-xs font-semibold text-graphite/70">
                Group: {prayerMatch.partnerCategory} • Room:{" "}
                {prayerMatch.partnerRoom}
              </p>
              <p className="text-xs font-bold text-graphite mt-1">
                Phone: {prayerMatch.partnerPhone}
              </p>
            </div>
          ) : (
            <button
              onClick={handleFindPrayerPartner}
              disabled={matching}
              className="w-full py-4 rounded-2xl bg-arcade text-white font-bold text-sm shadow-lg shadow-arcade/30"
            >
              {matching ? "Matching..." : "Match My Prayer Partner"}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

// ==========================================
// 4. COMMUNITY GROUP CHAT TAB
// ==========================================
function ChatTab({ user, messages }) {
  const [text, setText] = useState("");
  const myPhone = String(user["Phone Number"]).trim();

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    await addDoc(collection(db, "group_chat"), {
      senderName: user.Name,
      senderPhone: myPhone,
      category: user.Category,
      text: text.trim(),
      createdAt: serverTimestamp(),
    });
    setText("");
  };

  return (
    <div className="flex flex-col h-[72vh] bg-arctic shadow-neu rounded-3xl p-4 border border-white">
      <div className="pb-3 border-b border-graphite-soft flex items-center justify-between">
        <h2 className="text-sm font-extrabold text-graphite flex items-center gap-2">
          <Users className="w-4 h-4 text-arcade" /> Yelagiri Retreat Group Chat
        </h2>
        <span className="text-[10px] font-bold text-arcade bg-arcade/10 px-2.5 py-1 rounded-full">
          Live
        </span>
      </div>

      <div className="flex-1 overflow-y-auto py-4 space-y-3">
        {messages.length === 0 && (
          <p className="text-center text-xs text-graphite/50 my-auto">
            Start the retreat conversation!
          </p>
        )}
        {messages.map((msg) => {
          const isMe = msg.senderPhone === myPhone;
          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
            >
              <span className="text-[10px] font-bold text-graphite/50 mb-1 px-1">
                {msg.senderName} • {msg.category}
              </span>
              <div
                className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm ${
                  isMe
                    ? "bg-arcade text-white rounded-br-sm shadow"
                    : "bg-arctic shadow-neu-sm text-graphite rounded-bl-sm border border-white"
                }`}
              >
                {msg.text}
              </div>
            </div>
          );
        })}
      </div>

      <form onSubmit={sendMessage} className="pt-2 flex gap-2">
        <input
          type="text"
          placeholder="Message everyone..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="flex-1 px-4 py-3 rounded-2xl bg-arctic shadow-neu-inset text-sm focus:outline-none"
        />
        <button
          type="submit"
          className="p-3.5 rounded-2xl bg-arcade text-white shadow-md active:scale-95"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}

// ==========================================
// 5. ANNOUNCEMENTS TAB
// ==========================================
function AlertsTab({ announcements }) {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-extrabold text-graphite">
        Retreat Announcements
      </h2>
      {announcements.length === 0 ? (
        <div className="bg-arctic shadow-neu rounded-3xl p-8 text-center border border-white">
          <Bell className="w-8 h-8 text-graphite/30 mx-auto mb-2" />
          <p className="text-sm font-bold text-graphite">No Announcements Yet</p>
          <p className="text-xs text-graphite/50 mt-1">
            Important bus, meal, and session alerts will appear here live.
          </p>
        </div>
      ) : (
        announcements.map((a) => (
          <div
            key={a.id}
            className="bg-arctic shadow-neu rounded-3xl p-5 border border-white space-y-1.5"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-arcade/10 text-arcade">
                Official Alert
              </span>
            </div>
            <h3 className="text-base font-extrabold text-graphite">{a.title}</h3>
            <p className="text-sm text-graphite/80 leading-relaxed">{a.body}</p>
          </div>
        ))
      )}
    </div>
  );
}

// ==========================================
// 6. 4-ADMIN CONTROL PANEL TAB
// ==========================================
function AdminTab({ attendees, setAttendees, songPdfUrl, setSongPdfUrl }) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [pdfInput, setPdfInput] = useState(songPdfUrl);
  const [searchPhone, setSearchPhone] = useState("");

  const postAnnouncement = async (e) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    await addDoc(collection(db, "announcements"), {
      title: title.trim(),
      body: body.trim(),
      createdAt: serverTimestamp(),
    });
    setTitle("");
    setBody("");
    alert("Announcement sent to all retreat attendees!");
  };

  const saveSongbookPdf = async (e) => {
    e.preventDefault();
    await setDoc(doc(db, "config", "songbook"), { pdfUrl: pdfInput.trim() });
    setSongPdfUrl(pdfInput.trim());
    alert("Songbook PDF link updated!");
  };

  const handleQuickEdit = async (phone, field, value) => {
    await updateDoc(doc(db, "attendees", phone), { [field]: value });
    setAttendees((prev) =>
      prev.map((a) =>
        String(a["Phone Number"]) === phone ? { ...a, [field]: value } : a
      )
    );
  };

  const filteredAttendees = attendees.filter(
    (a) =>
      String(a.Name || "")
        .toLowerCase()
        .includes(searchPhone.toLowerCase()) ||
      String(a["Phone Number"] || "").includes(searchPhone)
  );

  return (
    <div className="space-y-6">
      {/* Quick Announcement Sender */}
      <form
        onSubmit={postAnnouncement}
        className="bg-arctic shadow-neu rounded-3xl p-5 border border-white space-y-3"
      >
        <h3 className="text-sm font-extrabold text-graphite flex items-center gap-2">
          <PlusCircle className="w-4 h-4 text-arcade" /> Send Quick Announcement
        </h3>
        <input
          type="text"
          placeholder="Alert Title (e.g., Bus 1 Boarding Now)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full p-3 rounded-xl bg-arctic shadow-neu-inset text-xs font-bold"
        />
        <textarea
          rows={2}
          placeholder="Write announcement details..."
          value={body}
          onChange={(e) => setBody(e.target.value)}
          className="w-full p-3 rounded-xl bg-arctic shadow-neu-inset text-xs"
        />
        <button
          type="submit"
          className="w-full py-3 rounded-xl bg-arcade text-white text-xs font-bold shadow"
        >
          Broadcast Announcement
        </button>
      </form>

      {/* Attach Songbook PDF Link */}
      <form
        onSubmit={saveSongbookPdf}
        className="bg-arctic shadow-neu rounded-3xl p-5 border border-white space-y-3"
      >
        <h3 className="text-sm font-extrabold text-graphite">
          Attach Songbook PDF Link
        </h3>
        <input
          type="url"
          placeholder="Paste PDF link (Google Drive preview or Firebase URL)"
          value={pdfInput}
          onChange={(e) => setPdfInput(e.target.value)}
          className="w-full p-3 rounded-xl bg-arctic shadow-neu-inset text-xs"
        />
        <button
          type="submit"
          className="w-full py-2.5 rounded-xl bg-graphite text-white text-xs font-bold"
        >
          Save Songbook PDF
        </button>
      </form>

      {/* Live Attendee Room/Bus/Team Override */}
      <div className="bg-arctic shadow-neu rounded-3xl p-5 border border-white space-y-3">
        <h3 className="text-sm font-extrabold text-graphite">
          Quick Edit Attendee Details
        </h3>
        <input
          type="text"
          placeholder="Search by name or phone..."
          value={searchPhone}
          onChange={(e) => setSearchPhone(e.target.value)}
          className="w-full p-3 rounded-xl bg-arctic shadow-neu-inset text-xs"
        />
        <div className="space-y-3 max-h-64 overflow-y-auto">
          {filteredAttendees.map((att) => {
            const ph = String(att["Phone Number"]);
            return (
              <div
                key={ph}
                className="p-3 rounded-2xl bg-arctic shadow-neu-inset space-y-2 text-xs"
              >
                <p className="font-extrabold text-graphite">
                  {att.Name} ({ph})
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    defaultValue={att["Room Number"]}
                    onBlur={(e) =>
                      handleQuickEdit(ph, "Room Number", e.target.value)
                    }
                    placeholder="Room"
                    className="p-2 rounded-lg bg-arctic border border-graphite-soft"
                  />
                  <input
                    defaultValue={att["Bus Number"]}
                    onBlur={(e) =>
                      handleQuickEdit(ph, "Bus Number", e.target.value)
                    }
                    placeholder="Bus"
                    className="p-2 rounded-lg bg-arctic border border-graphite-soft"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}