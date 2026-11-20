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
  deleteDoc,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import {
  Phone,
  LogOut,
  Bus,
  MapPin,
  UserCheck,
  Home,
  Trophy,
  Music,
  Utensils,
  MessageSquare,
  ShieldCheck,
  Search,
  Send,
  Plus,
  Trash2,
  CheckCircle2,
  Clock,
  Bell,
  Megaphone,
  Users,
  Crown,
  ChevronDown,
  ChevronUp,
  Download,
} from "lucide-react";

const FALLBACK_USERS = {
  "9578811268": {
    Name: "Abishan",
    "Phone Number": "9578811268",
    Gender: "Male",
    Category: "Teen",
    "Bus Number": "1",
    "Boarding Point": "Blu Irs",
    "Bus Leader": "John",
    "Room Number": "1",
    "Sports Team": "Tiger",
    IsAdmin: "TRUE",
  },
};

function SkeletonScreen({ statusText = "Loading Agape 2026..." }) {
  return (
    <div className="min-h-screen bg-[#1E2229] text-[#F3F5F8] pb-24 font-sans">
      <div className="fixed top-0 inset-x-0 h-1 bg-[#262B34] overflow-hidden z-50">
        <div className="h-full w-1/2 bg-gradient-to-r from-[#FF6A1A]/40 via-[#FF6A1A] to-[#C8D0DC]/60 animate-[shimmerSweep_1.2s_infinite]" />
      </div>

      <main className="max-w-md mx-auto px-4 pt-4 space-y-4">
        <div className="flex items-center justify-between px-1 reveal-1">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl skeleton-shimmer" />
            <div className="h-4 w-28 rounded-lg skeleton-shimmer" />
          </div>
          <div className="h-7 w-14 rounded-xl skeleton-shimmer" />
        </div>

        <div className="rounded-3xl p-5 bg-[#262B34] border border-[#9AA3B2]/25 shadow-xl space-y-4 reveal-1">
          <div className="flex justify-between items-start">
            <div className="space-y-2">
              <div className="h-2.5 w-24 rounded skeleton-shimmer" />
              <div className="h-6 w-36 rounded-lg skeleton-shimmer" />
              <div className="h-3 w-44 rounded skeleton-shimmer" />
            </div>
            <div className="h-7 w-11 rounded-xl skeleton-shimmer" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="h-14 rounded-2xl skeleton-shimmer" />
            <div className="h-14 rounded-2xl skeleton-shimmer" />
            <div className="h-14 rounded-2xl skeleton-shimmer" />
            <div className="h-14 rounded-2xl skeleton-shimmer" />
          </div>
        </div>

        <div className="rounded-3xl p-4 bg-[#262B34] border border-[#9AA3B2]/25 shadow-lg space-y-2.5 reveal-2">
          <div className="h-3.5 w-32 rounded skeleton-shimmer" />
          <div className="h-12 rounded-2xl skeleton-shimmer" />
          <div className="h-12 rounded-2xl skeleton-shimmer" />
        </div>

        <div className="rounded-3xl p-4 bg-[#262B34] border border-[#9AA3B2]/25 shadow-lg space-y-3 reveal-3">
          <div className="h-20 rounded-2xl skeleton-shimmer" />
          <div className="h-11 rounded-2xl skeleton-shimmer" />
          <div className="h-11 rounded-2xl skeleton-shimmer" />
        </div>

        <p className="text-center text-[11px] font-bold tracking-wide text-[#9AA3B2] pt-1">
          {statusText}
        </p>
      </main>
    </div>
  );
}

export default function App() {
  const [phoneInput, setPhoneInput] = useState("");
  const [currentUser, setCurrentUser] = useState(null);
  const [booting, setBooting] = useState(true);
  const [loading, setLoading] = useState(false);
  const [dataLoading, setDataLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [activeTab, setActiveTab] = useState("pass");

  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isStandaloneMode, setIsStandaloneMode] = useState(false);
  const [installNotice, setInstallNotice] = useState("");

  const [attendees, setAttendees] = useState([]);
  const [songs, setSongs] = useState([]);
  const [schedule, setSchedule] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [mealRequests, setMealRequests] = useState([]);
  const [teamMeta, setTeamMeta] = useState({});
  const [lastSeenAlertCount, setLastSeenAlertCount] = useState(0);

  const [songSearch, setSongSearch] = useState("");
  const [selectedSong, setSelectedSong] = useState(null);
  const [newAnnouncement, setNewAnnouncement] = useState("");
  const [mealNote, setMealNote] = useState("");
  const [selectedMealSlot, setSelectedMealSlot] = useState("Day 1 - Dinner");
  const [showAllSquad, setShowAllSquad] = useState(false);

  const [leaderDrafts, setLeaderDrafts] = useState({});
  const [newTeamName, setNewTeamName] = useState("");

  const launchInstalledApp = (showAlertFirst = true) => {
    setInstallNotice("App is already installed — opening Agape 2026...");
    if (showAlertFirst) {
      window.alert(
        "Agape 2026 is already installed on your phone. Opening the app now."
      );
    }
    window.open(
      window.location.origin + "/?launched=1",
      "_blank",
      "noopener,noreferrer"
    );
  };

  useEffect(() => {
    const savedUser = localStorage.getItem("agape_user");
    if (savedUser) {
      try {
        setCurrentUser(JSON.parse(savedUser));
      } catch {
        localStorage.removeItem("agape_user");
      }
    }
    const seen = Number(localStorage.getItem("agape_seen_alerts") || "0");
    setLastSeenAlertCount(seen);

    const bootTimer = setTimeout(() => {
      setBooting(false);
    }, 450);

    const runningStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      window.navigator.standalone === true;
    setIsStandaloneMode(runningStandalone);

    if (runningStandalone) {
      localStorage.setItem("agape_pwa_installed", "true");
      setIsInstalled(true);
    } else if (localStorage.getItem("agape_pwa_installed") === "true") {
      setIsInstalled(true);
    }

    if ("getInstalledRelatedApps" in navigator) {
      navigator
        .getInstalledRelatedApps()
        .then((apps) => {
          if (apps && apps.length > 0) {
            localStorage.setItem("agape_pwa_installed", "true");
            setIsInstalled(true);
          }
        })
        .catch(() => {});
    }

    if (window.deferredInstallPrompt) {
      setDeferredPrompt(window.deferredInstallPrompt);
      localStorage.removeItem("agape_pwa_installed");
      setIsInstalled(false);
    }

    const handleInstallReady = () => {
      if (window.deferredInstallPrompt) {
        setDeferredPrompt(window.deferredInstallPrompt);
        localStorage.removeItem("agape_pwa_installed");
        setIsInstalled(false);
      }
    };

    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      window.deferredInstallPrompt = e;
      setDeferredPrompt(e);
      localStorage.removeItem("agape_pwa_installed");
      setIsInstalled(false);
    };

    const handleAppInstalled = () => {
      localStorage.setItem("agape_pwa_installed", "true");
      setIsInstalled(true);
      window.deferredInstallPrompt = null;
      setDeferredPrompt(null);
      setInstallNotice(
        "Agape 2026 is installed! Opening the app now (or launch Agape 2026 from your home screen)..."
      );
      setTimeout(() => {
        window.open(
          window.location.origin + "/?launched=1",
          "_blank",
          "noopener,noreferrer"
        );
      }, 600);
    };

    window.addEventListener("pwa-install-ready", handleInstallReady);
    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      clearTimeout(bootTimer);
      window.removeEventListener("pwa-install-ready", handleInstallReady);
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const handleInstallApp = async () => {
    setInstallNotice("");
    const promptEvent = deferredPrompt || window.deferredInstallPrompt;

    if (promptEvent) {
      promptEvent.prompt();
      const { outcome } = await promptEvent.userChoice;
      if (outcome === "accepted") {
        localStorage.setItem("agape_pwa_installed", "true");
        setIsInstalled(true);
        setInstallNotice(
          "Agape 2026 installed! Opening app now — you can close this browser tab."
        );
      }
      window.deferredInstallPrompt = null;
      setDeferredPrompt(null);
      return;
    }

    if (isInstalled || localStorage.getItem("agape_pwa_installed") === "true") {
      launchInstalledApp(true);
      return;
    }

    const isIos = /iphone|ipad|ipod/i.test(window.navigator.userAgent);
    if (isIos) {
      setInstallNotice(
        "On iPhone Safari: tap Share (↑) at the bottom, then tap 'Add to Home Screen'."
      );
    } else {
      setInstallNotice(
        "Tap your browser menu (⋮) and choose 'Install app' or 'Add to Home screen'."
      );
    }
  };

  useEffect(() => {
    if (activeTab === "alerts") {
      setLastSeenAlertCount(announcements.length);
      localStorage.setItem("agape_seen_alerts", String(announcements.length));
    }
  }, [activeTab, announcements.length]);

  useEffect(() => {
    if (!currentUser) return;

    const fetchInitialData = async () => {
      setDataLoading(true);
      try {
        const attSnap = await getDocs(collection(db, "attendees"));
        const attList = attSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
        if (attList.length > 0) setAttendees(attList);

        const songSnap = await getDocs(collection(db, "songs"));
        const songList = songSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
        if (songList.length > 0) setSongs(songList);

        const schedSnap = await getDocs(collection(db, "schedule"));
        const schedList = schedSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
        if (schedList.length > 0) setSchedule(schedList);
      } catch (err) {
        console.error("Firestore fetch error:", err);
      } finally {
        setDataLoading(false);
      }
    };

    fetchInitialData();

    const unsubAnn = onSnapshot(
      collection(db, "announcements"),
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
        setAnnouncements(list);
      },
      (err) => console.error("Announcements listener error:", err)
    );

    const unsubMeals = onSnapshot(
      collection(db, "meal_matches"),
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
        setMealRequests(list);
      },
      (err) => console.error("Meals listener error:", err)
    );

    const unsubTeams = onSnapshot(
      collection(db, "sports_teams"),
      (snapshot) => {
        const map = {};
        snapshot.docs.forEach((d) => {
          map[d.id] = d.data();
        });
        setTeamMeta(map);
      },
      (err) => console.error("Sports teams listener error:", err)
    );

    return () => {
      unsubAnn();
      unsubMeals();
      unsubTeams();
    };
  }, [currentUser]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    const cleanPhone = phoneInput.replace(/\D/g, "").slice(-10);

    if (cleanPhone.length < 10) {
      setErrorMsg("Please enter a valid 10-digit mobile number.");
      return;
    }

    setLoading(true);
    try {
      const userRef = doc(db, "attendees", cleanPhone);
      const userSnap = await getDoc(userRef);

      if (userSnap.exists()) {
        const userData = userSnap.data();
        setCurrentUser(userData);
        localStorage.setItem("agape_user", JSON.stringify(userData));
      } else if (FALLBACK_USERS[cleanPhone]) {
        setCurrentUser(FALLBACK_USERS[cleanPhone]);
        localStorage.setItem("agape_user", JSON.stringify(FALLBACK_USERS[cleanPhone]));
      } else {
        setErrorMsg("Number not found in retreat list. Please contact the coordinator.");
      }
    } catch (err) {
      console.error("Login error:", err);
      if (FALLBACK_USERS[cleanPhone]) {
        setCurrentUser(FALLBACK_USERS[cleanPhone]);
        localStorage.setItem("agape_user", JSON.stringify(FALLBACK_USERS[cleanPhone]));
      } else {
        setErrorMsg("Connection issue. Please check your internet and try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("agape_user");
    setCurrentUser(null);
    setPhoneInput("");
    setActiveTab("pass");
  };

  const isAdmin =
    String(currentUser?.IsAdmin || "").toUpperCase() === "TRUE" ||
    currentUser?.IsAdmin === true;

  const unreadAlertsCount =
    activeTab === "alerts"
      ? 0
      : Math.max(0, announcements.length - lastSeenAlertCount);

  const myTeamName = String(currentUser?.["Sports Team"] || "").trim();

  const allTeamNamesSet = new Set();
  if (myTeamName) allTeamNamesSet.add(myTeamName);
  attendees.forEach((a) => {
    const t = String(a["Sports Team"] || "").trim();
    if (t && t.toLowerCase() !== "unassigned") {
      allTeamNamesSet.add(t);
    }
  });
  Object.keys(teamMeta).forEach((t) => {
    if (t.trim()) allTeamNamesSet.add(t.trim());
  });

  const rankedTeams = Array.from(allTeamNamesSet)
    .map((name) => {
      const info = teamMeta[name] || {};
      const members = attendees.filter(
        (a) => String(a["Sports Team"] || "").trim().toLowerCase() === name.toLowerCase()
      );
      return {
        name,
        score: Number(info.score || 0),
        leader: String(info.leader || "").trim(),
        members,
      };
    })
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));

  let currentRank = 1;
  const leaderboard = rankedTeams.map((team, idx) => {
    if (idx > 0 && team.score < rankedTeams[idx - 1].score) {
      currentRank = idx + 1;
    }
    return { ...team, rank: currentRank };
  });

  const myTeamData = leaderboard.find(
    (t) => t.name.toLowerCase() === myTeamName.toLowerCase()
  );

  const handleAdjustTeamScore = async (teamName, delta) => {
    const existing = teamMeta[teamName] || {};
    const nextScore = Math.max(0, Number(existing.score || 0) + delta);
    try {
      await setDoc(
        doc(db, "sports_teams", teamName),
        {
          score: nextScore,
          leader: existing.leader || "",
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    } catch (err) {
      console.error("Error updating team score:", err);
    }
  };

  const handleSaveTeamLeader = async (teamName) => {
    const existing = teamMeta[teamName] || {};
    const newLeader =
      leaderDrafts[teamName] !== undefined
        ? leaderDrafts[teamName].trim()
        : existing.leader || "";
    try {
      await setDoc(
        doc(db, "sports_teams", teamName),
        {
          score: Number(existing.score || 0),
          leader: newLeader,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    } catch (err) {
      console.error("Error saving team leader:", err);
    }
  };

  const handleAddTeam = async (e) => {
    e.preventDefault();
    const cleanName = newTeamName.trim();
    if (!cleanName) return;
    try {
      await setDoc(
        doc(db, "sports_teams", cleanName),
        {
          score: Number(teamMeta[cleanName]?.score || 0),
          leader: teamMeta[cleanName]?.leader || "",
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      setNewTeamName("");
    } catch (err) {
      console.error("Error adding team:", err);
    }
  };

  const handlePostAnnouncement = async (e) => {
    e.preventDefault();
    if (!newAnnouncement.trim()) return;
    try {
      await addDoc(collection(db, "announcements"), {
        text: newAnnouncement.trim(),
        author: currentUser.Name,
        createdAt: serverTimestamp(),
      });
      setNewAnnouncement("");
    } catch (err) {
      console.error("Error posting announcement:", err);
    }
  };

  const handleDeleteAnnouncement = async (id) => {
    try {
      await deleteDoc(doc(db, "announcements", id));
    } catch (err) {
      console.error("Error deleting announcement:", err);
    }
  };

  const handleCreateMealRequest = async (e) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, "meal_matches"), {
        hostName: currentUser.Name,
        hostPhone: currentUser["Phone Number"],
        hostCategory: currentUser.Category || "Attendee",
        slot: selectedMealSlot,
        note: mealNote.trim() || "Looking for a table companion!",
        partnerName: null,
        partnerPhone: null,
        createdAt: serverTimestamp(),
      });
      setMealNote("");
    } catch (err) {
      console.error("Error creating meal request:", err);
    }
  };

  const handleJoinMeal = async (item) => {
    if (item.hostPhone === currentUser["Phone Number"]) return;
    try {
      await updateDoc(doc(db, "meal_matches", item.id), {
        partnerName: currentUser.Name,
        partnerPhone: currentUser["Phone Number"],
      });
    } catch (err) {
      console.error("Error joining meal:", err);
    }
  };

  if (booting || loading) {
    return (
      <SkeletonScreen
        statusText={
          loading ? "Verifying your Retreat Pass..." : "Preparing Agape 2026..."
        }
      />
    );
  }

  // 1. LOGIN SCREEN (GRAPHITE 60% / SILVER MIST 30% / SOLAR ORANGE 10% + HOVER)
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-[#1E2229] text-[#F3F5F8] flex flex-col items-center justify-center p-5 font-sans">
        <div className="w-full max-w-sm bg-[#262B34] rounded-3xl p-7 shadow-2xl border border-[#9AA3B2]/30 text-center reveal-1 hover-lift">
          <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-[#2E343F] p-2 flex items-center justify-center border border-[#C8D0DC]/35 shadow-inner overflow-hidden hover:border-[#FF6A1A] transition-colors">
            <img
              src="/logo.png"
              alt="Agape Logo"
              className="w-full h-full object-contain"
            />
          </div>

          <h1 className="text-2xl font-black tracking-tight text-[#F3F5F8]">
            AGAPE <span className="text-[#FF6A1A]">2026</span>
          </h1>
          <p className="text-xs font-semibold text-[#C8D0DC]/75 mt-1 mb-5">
            Yelagiri • Dec 27 – 29, 2026
          </p>

          <form onSubmit={handleLogin} className="space-y-4 text-left reveal-2">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#C8D0DC] mb-1.5 ml-1">
                Registered Mobile Number
              </label>
              <div className="relative flex items-center">
                <Phone className="w-4 h-4 text-[#FF6A1A] absolute left-4" />
                <input
                  type="tel"
                  placeholder="Enter 10-digit number"
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-2xl bg-[#1E2229] text-[#F3F5F8] placeholder-[#9AA3B2]/60 font-bold text-sm border border-[#9AA3B2]/30 hover:border-[#C8D0DC]/60 focus:outline-none focus:border-[#FF6A1A] transition-colors"
                />
              </div>
            </div>

            {errorMsg && (
              <p className="text-xs font-semibold text-red-300 bg-red-950/60 px-3 py-2 rounded-xl border border-red-400/30">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-2xl bg-[#FF6A1A] text-white font-extrabold text-sm tracking-wide shadow-lg hover:bg-[#ff7b33] hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] transition-all disabled:opacity-60"
            >
              {loading ? "Verifying Pass..." : "Enter Retreat Pass"}
            </button>
          </form>

          {!isStandaloneMode && (
            <div className="mt-5 pt-4 border-t border-[#9AA3B2]/25 space-y-2 reveal-3">
              <button
                type="button"
                onClick={handleInstallApp}
                className="w-full py-2.5 px-4 rounded-2xl bg-[#2E343F] text-[#C8D0DC] font-extrabold text-xs tracking-wide border border-[#9AA3B2]/35 flex items-center justify-center gap-2 hover:text-white hover:border-[#FF6A1A] hover:bg-[#363D4B] active:scale-[0.98] transition-all"
              >
                <Download className="w-4 h-4 text-[#FF6A1A]" />
                <span>
                  {isInstalled ? "Open Installed App" : "Install App to Phone"}
                </span>
              </button>
              {installNotice && (
                <p className="text-[11px] font-semibold text-[#C8D0DC]/80 leading-snug">
                  {installNotice}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (dataLoading) {
    return <SkeletonScreen statusText="Syncing pass, alerts & squad standings..." />;
  }

  const filteredSongs = songs.filter(
    (s) =>
      String(s.Title || s.title || "")
        .toLowerCase()
        .includes(songSearch.toLowerCase()) ||
      String(s.Lyrics || s.lyrics || "")
        .toLowerCase()
        .includes(songSearch.toLowerCase())
  );

  // 2. MAIN APP SHELL (GRAPHITE 60% / SILVER MIST 30% / SOLAR ORANGE 10% + HOVER)
  return (
    <div className="min-h-screen bg-[#1E2229] text-[#F3F5F8] pb-24 font-sans">
      <main className="max-w-md mx-auto px-4 pt-4 space-y-4">
        <div className="flex items-center justify-between px-1 reveal-1">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#262B34] p-1 flex items-center justify-center border border-[#9AA3B2]/35 hover:border-[#FF6A1A] transition-colors overflow-hidden">
              <img
                src="/logo.png"
                alt="Agape Logo"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-black tracking-tight text-[#F3F5F8]">
                AGAPE <span className="text-[#FF6A1A]">2026</span>
              </span>
              {isAdmin && (
                <span className="px-2 py-0.5 text-[9px] font-extrabold uppercase rounded-full bg-[#FF6A1A]/20 text-[#FF6A1A] border border-[#FF6A1A]/40">
                  Admin
                </span>
              )}
            </div>
          </div>

          <button
            onClick={handleLogout}
            title="Log out"
            className="px-2.5 py-1.5 rounded-xl bg-[#262B34] border border-[#9AA3B2]/30 text-[11px] font-bold text-[#C8D0DC] hover:text-[#FF6A1A] hover:border-[#FF6A1A]/50 flex items-center gap-1.5 active:scale-95 transition-all"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Exit</span>
          </button>
        </div>

        {/* TAB 1: HOME (LOCKED STRUCTURE — NEW PALETTE & HOVER APPLIED) */}
        {activeTab === "pass" && (
          <div className="space-y-4">
            <div className="rounded-3xl p-5 bg-[#262B34] border border-[#9AA3B2]/30 shadow-xl reveal-1 hover-lift">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#FF6A1A]">
                    Official Retreat Pass
                  </span>
                  <h2 className="text-2xl font-black text-[#F3F5F8] mt-0.5">
                    {currentUser.Name}
                  </h2>
                  <p className="text-xs font-bold text-[#C8D0DC]/75 mt-0.5">
                    {currentUser.Category} • {currentUser.Gender} •{" "}
                    {currentUser["Phone Number"]}
                  </p>
                </div>
                <div className="px-3 py-1.5 rounded-xl bg-[#FF6A1A] text-white text-xs font-black shadow-md hover:bg-[#ff7b33] transition-colors">
                  #{currentUser["Room Number"] || "TBA"}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-2xl bg-[#1E2229] border border-[#9AA3B2]/20 hover:border-[#C8D0DC]/50 transition-colors">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-[#9AA3B2]">
                    <Bus className="w-3.5 h-3.5 text-[#FF6A1A]" />
                    Bus Number
                  </div>
                  <p className="text-sm font-black text-[#F3F5F8] mt-1">
                    Bus {currentUser["Bus Number"] || "TBA"}
                  </p>
                </div>

                <div className="p-3 rounded-2xl bg-[#1E2229] border border-[#9AA3B2]/20 hover:border-[#C8D0DC]/50 transition-colors">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-[#9AA3B2]">
                    <MapPin className="w-3.5 h-3.5 text-[#FF6A1A]" />
                    Boarding Point
                  </div>
                  <p className="text-sm font-black text-[#F3F5F8] mt-1">
                    {currentUser["Boarding Point"] || "TBA"}
                  </p>
                </div>

                <div className="p-3 rounded-2xl bg-[#1E2229] border border-[#9AA3B2]/20 hover:border-[#C8D0DC]/50 transition-colors">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-[#9AA3B2]">
                    <UserCheck className="w-3.5 h-3.5 text-[#FF6A1A]" />
                    Bus Leader
                  </div>
                  <p className="text-sm font-black text-[#F3F5F8] mt-1">
                    {currentUser["Bus Leader"] || "TBA"}
                  </p>
                </div>

                <div className="p-3 rounded-2xl bg-[#1E2229] border border-[#9AA3B2]/20 hover:border-[#C8D0DC]/50 transition-colors">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-[#9AA3B2]">
                    <Home className="w-3.5 h-3.5 text-[#FF6A1A]" />
                    Room Number
                  </div>
                  <p className="text-sm font-black text-[#F3F5F8] mt-1">
                    Room {currentUser["Room Number"] || "TBA"}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-3xl p-4 bg-[#262B34] border border-[#9AA3B2]/30 shadow-lg space-y-2.5 reveal-2 hover-lift">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-black text-[#F3F5F8]">
                  <Megaphone className="w-4 h-4 text-[#FF6A1A]" />
                  <span>Announcements</span>
                  {unreadAlertsCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-[#FF6A1A] text-white text-[10px] font-black">
                      {unreadAlertsCount} New
                    </span>
                  )}
                </div>
                <button
                  onClick={() => setActiveTab("alerts")}
                  className="text-[11px] font-extrabold text-[#FF6A1A] hover:underline"
                >
                  All ({announcements.length}) →
                </button>
              </div>

              {announcements.length === 0 ? (
                <p className="text-xs font-semibold text-[#C8D0DC]/75 bg-[#1E2229] p-3 rounded-2xl border border-[#9AA3B2]/20">
                  No announcements posted yet.
                </p>
              ) : (
                <div className="space-y-2">
                  {announcements.slice(0, 2).map((ann, idx) => (
                    <div
                      key={ann.id}
                      className="p-3 rounded-2xl bg-[#1E2229] border border-[#9AA3B2]/20 hover:border-[#FF6A1A]/40 transition-colors"
                    >
                      <div className="flex items-center justify-between text-[10px] font-extrabold uppercase text-[#FF6A1A] mb-0.5">
                        <span>{idx === 0 ? "Latest Alert" : "Update"}</span>
                        {ann.author && (
                          <span className="text-[#9AA3B2] normal-case font-bold">
                            {ann.author}
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-bold text-[#F3F5F8] leading-snug">
                        {ann.text}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-3xl p-4 bg-[#262B34] border border-[#9AA3B2]/30 shadow-lg space-y-3.5 reveal-3 hover-lift">
              <div className="p-4 rounded-2xl bg-[#1E2229] border border-[#9AA3B2]/25 text-white space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-[#FF6A1A]/20 text-[#FF6A1A]">
                      <Trophy className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#9AA3B2] block">
                        My Sports Squad
                      </span>
                      <span className="text-lg font-black tracking-wide text-[#F3F5F8]">
                        {myTeamName ? `Team ${myTeamName}` : "Unassigned"}
                      </span>
                    </div>
                  </div>

                  {myTeamData && (
                    <div className="text-right">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#FF6A1A] text-white text-[11px] font-black">
                        Rank #{myTeamData.rank}
                      </span>
                      <span className="block text-sm font-black text-[#C8D0DC] mt-1">
                        {myTeamData.score} pts
                      </span>
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t border-[#9AA3B2]/20 flex items-center justify-between text-xs">
                  <span className="text-[#9AA3B2] font-semibold flex items-center gap-1.5">
                    <Crown className="w-3.5 h-3.5 text-[#FF6A1A]" />
                    Team Leader
                  </span>
                  <span className="font-extrabold text-[#C8D0DC]">
                    {myTeamData?.leader
                      ? myTeamData.leader
                      : "To Be Announced"}
                  </span>
                </div>
              </div>

              {myTeamData && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#C8D0DC]/80 flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-[#FF6A1A]" />
                      Squad Members ({myTeamData.members.length})
                    </span>
                    {myTeamData.members.length > 8 && (
                      <button
                        type="button"
                        onClick={() => setShowAllSquad(!showAllSquad)}
                        className="text-[11px] font-extrabold text-[#FF6A1A] hover:underline flex items-center gap-0.5"
                      >
                        {showAllSquad ? (
                          <>
                            Show Less <ChevronUp className="w-3.5 h-3.5" />
                          </>
                        ) : (
                          <>
                            View All <ChevronDown className="w-3.5 h-3.5" />
                          </>
                        )}
                      </button>
                    )}
                  </div>

                  {myTeamData.members.length === 0 ? (
                    <p className="text-xs font-semibold text-[#9AA3B2] px-1">
                      Sync all attendees from your sheet to see your full squad roster.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {(showAllSquad
                        ? myTeamData.members
                        : myTeamData.members.slice(0, 8)
                      ).map((member) => {
                        const isMe =
                          String(member["Phone Number"]) ===
                          String(currentUser["Phone Number"]);
                        const isLeader =
                          myTeamData.leader &&
                          String(member.Name || "").toLowerCase() ===
                            myTeamData.leader.toLowerCase();
                        return (
                          <span
                            key={member.id || member["Phone Number"]}
                            className={`px-2.5 py-1 rounded-xl text-[11px] font-bold flex items-center gap-1 transition-colors ${
                              isMe
                                ? "bg-[#FF6A1A]/20 text-[#FF6A1A] border border-[#FF6A1A]/50"
                                : "bg-[#1E2229] text-[#C8D0DC] border border-[#9AA3B2]/20 hover:border-[#C8D0DC]/50"
                            }`}
                          >
                            {isLeader && <Crown className="w-3 h-3 text-[#FF6A1A]" />}
                            {member.Name}
                            {isMe ? " (You)" : ""}
                          </span>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {leaderboard.length > 0 && (
                <div className="space-y-2 pt-1">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#C8D0DC]/80 block">
                    Live Team Standings
                  </span>
                  <div className="space-y-1.5">
                    {leaderboard.map((team) => {
                      const isMyTeam =
                        team.name.toLowerCase() === myTeamName.toLowerCase();
                      return (
                        <div
                          key={team.name}
                          className={`px-3 py-2.5 rounded-2xl flex items-center justify-between text-xs transition-colors ${
                            isMyTeam
                              ? "bg-[#FF6A1A]/15 border border-[#FF6A1A]/45"
                              : "bg-[#1E2229] border border-[#9AA3B2]/20 hover:border-[#C8D0DC]/45"
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <span
                              className={`w-6 h-6 rounded-lg font-black text-[11px] flex items-center justify-center ${
                                team.rank === 1
                                  ? "bg-[#FF6A1A] text-white"
                                  : "bg-[#2E343F] text-[#C8D0DC]"
                              }`}
                            >
                              #{team.rank}
                            </span>
                            <div>
                              <span className="font-black text-[#F3F5F8]">
                                Team {team.name}
                              </span>
                              <span className="block text-[10px] font-semibold text-[#9AA3B2]">
                                {team.leader
                                  ? `Leader: ${team.leader}`
                                  : "Leader: TBA"}
                              </span>
                            </div>
                          </div>

                          <span className="font-black text-sm text-[#FF6A1A]">
                            {team.score} <span className="text-[10px]">pts</span>
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: ANNOUNCEMENTS (ALERTS) */}
        {activeTab === "alerts" && (
          <div className="space-y-3.5 reveal-1">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-black text-[#F3F5F8] flex items-center gap-2">
                <Bell className="w-5 h-5 text-[#FF6A1A]" />
                All Announcements
              </h2>
              <span className="text-xs font-bold text-[#9AA3B2]">
                {announcements.length} updates
              </span>
            </div>

            {announcements.length === 0 ? (
              <div className="p-6 rounded-3xl bg-[#262B34] border border-[#9AA3B2]/30 text-center text-xs font-semibold text-[#C8D0DC]/75 reveal-2">
                No announcements posted yet. Live updates from admins will appear here.
              </div>
            ) : (
              announcements.map((ann, index) => (
                <div
                  key={ann.id}
                  style={{ animationDelay: `${Math.min(index * 55, 350)}ms` }}
                  className="p-4 rounded-2xl bg-[#262B34] border border-[#9AA3B2]/30 space-y-1.5 reveal-1 hover-lift"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#FF6A1A]">
                      {index === 0 ? "Latest Alert" : "Update"}
                    </span>
                    {ann.author && (
                      <span className="text-[10px] font-bold text-[#9AA3B2]">
                        By {ann.author}
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-bold text-[#F3F5F8] leading-snug">
                    {ann.text}
                  </p>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 3: SCHEDULE */}
        {activeTab === "schedule" && (
          <div className="space-y-3.5 reveal-1">
            <h2 className="text-lg font-black text-[#F3F5F8] flex items-center gap-2">
              <Clock className="w-5 h-5 text-[#FF6A1A]" />
              Retreat Schedule
            </h2>

            {schedule.length === 0 ? (
              <div className="p-6 rounded-3xl bg-[#262B34] border border-[#9AA3B2]/30 text-center text-xs font-semibold text-[#C8D0DC]/75 reveal-2">
                Schedule items synced from your Google Sheet will appear here.
              </div>
            ) : (
              schedule.map((item, idx) => (
                <div
                  key={item.id || idx}
                  style={{ animationDelay: `${Math.min(idx * 55, 350)}ms` }}
                  className="p-4 rounded-2xl bg-[#262B34] border border-[#9AA3B2]/30 flex items-start gap-3.5 reveal-1 hover-lift"
                >
                  <div className="px-2.5 py-1.5 rounded-xl bg-[#FF6A1A]/20 text-[#FF6A1A] border border-[#FF6A1A]/35 text-xs font-black shrink-0">
                    {item.Time || item.time || "TBA"}
                  </div>
                  <div>
                    <span className="text-[10px] font-extrabold uppercase text-[#9AA3B2]">
                      {item.Day || item.day || "Session"}
                    </span>
                    <h3 className="text-sm font-black text-[#F3F5F8]">
                      {item.Event || item.title || "Activity"}
                    </h3>
                    {(item.Location || item.location) && (
                      <p className="text-xs text-[#C8D0DC]/75 mt-0.5">
                        📍 {item.Location || item.location}
                      </p>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 4: SONGBOOK */}
        {activeTab === "songs" && (
          <div className="space-y-3.5 reveal-1">
            <h2 className="text-lg font-black text-[#F3F5F8] flex items-center gap-2">
              <Music className="w-5 h-5 text-[#FF6A1A]" />
              Retreat Songbook
            </h2>

            <div className="relative reveal-1">
              <Search className="w-4 h-4 text-[#9AA3B2] absolute left-4 top-3.5" />
              <input
                type="text"
                placeholder="Search song title or lyrics..."
                value={songSearch}
                onChange={(e) => setSongSearch(e.target.value)}
                className="w-full pl-11 pr-4 py-3 rounded-2xl bg-[#262B34] text-[#F3F5F8] placeholder-[#9AA3B2]/60 text-sm font-semibold border border-[#9AA3B2]/30 hover:border-[#C8D0DC]/50 focus:outline-none focus:border-[#FF6A1A] transition-colors"
              />
            </div>

            {selectedSong ? (
              <div className="p-5 rounded-3xl bg-[#262B34] border border-[#9AA3B2]/30 shadow-xl space-y-3 reveal-1">
                <button
                  onClick={() => setSelectedSong(null)}
                  className="text-xs font-extrabold text-[#FF6A1A] hover:underline"
                >
                  ← Back to Song List
                </button>
                <h3 className="text-xl font-black text-[#F3F5F8]">
                  {selectedSong.Title || selectedSong.title}
                </h3>
                <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-[#C8D0DC]">
                  {selectedSong.Lyrics || selectedSong.lyrics || "Lyrics coming soon."}
                </pre>
              </div>
            ) : filteredSongs.length === 0 ? (
              <div className="p-6 rounded-3xl bg-[#262B34] border border-[#9AA3B2]/30 text-center text-xs font-semibold text-[#C8D0DC]/75 reveal-2">
                No songs synced yet. Add songs to your "Songs" sheet tab and sync!
              </div>
            ) : (
              <div className="space-y-2.5">
                {filteredSongs.map((song, idx) => (
                  <button
                    key={song.id || idx}
                    style={{ animationDelay: `${Math.min(idx * 45, 320)}ms` }}
                    onClick={() => setSelectedSong(song)}
                    className="w-full text-left p-4 rounded-2xl bg-[#262B34] border border-[#9AA3B2]/30 flex items-center justify-between active:scale-[0.99] transition reveal-1 hover-lift"
                  >
                    <div>
                      <span className="text-xs font-black text-[#FF6A1A] mr-2">
                        #{song.Number || idx + 1}
                      </span>
                      <span className="text-sm font-bold text-[#F3F5F8]">
                        {song.Title || song.title}
                      </span>
                    </div>
                    <span className="text-xs font-bold text-[#9AA3B2]">View →</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 5: MEAL & PRAYER MATCHMAKING */}
        {activeTab === "connect" && (
          <div className="space-y-3.5 reveal-1">
            <h2 className="text-lg font-black text-[#F3F5F8] flex items-center gap-2">
              <Utensils className="w-5 h-5 text-[#FF6A1A]" />
              Meal & Prayer Match
            </h2>

            <form
              onSubmit={handleCreateMealRequest}
              className="p-4 rounded-3xl bg-[#262B34] border border-[#9AA3B2]/30 shadow-lg space-y-3 reveal-2"
            >
              <select
                value={selectedMealSlot}
                onChange={(e) => setSelectedMealSlot(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#1E2229] text-[#F3F5F8] text-xs font-bold border border-[#9AA3B2]/30 focus:outline-none focus:border-[#FF6A1A]"
              >
                <option>Day 1 - Dinner</option>
                <option>Day 2 - Breakfast</option>
                <option>Day 2 - Lunch</option>
                <option>Day 2 - Dinner</option>
                <option>Day 3 - Breakfast</option>
                <option>Morning Prayer Walk</option>
              </select>

              <input
                type="text"
                placeholder="Add a note (e.g., Let's grab dinner & pray together)"
                value={mealNote}
                onChange={(e) => setMealNote(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#1E2229] text-[#F3F5F8] placeholder-[#9AA3B2]/60 text-xs font-semibold border border-[#9AA3B2]/30 focus:outline-none focus:border-[#FF6A1A]"
              />

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#FF6A1A] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-md hover:bg-[#ff7b33] active:scale-[0.98] transition-all"
              >
                <Plus className="w-4 h-4" /> Invite a Companion
              </button>
            </form>

            <div className="space-y-2.5">
              {mealRequests.map((item, idx) => {
                const isMatched = Boolean(item.partnerName);
                const isMine = item.hostPhone === currentUser["Phone Number"];
                return (
                  <div
                    key={item.id}
                    style={{ animationDelay: `${Math.min(idx * 55, 350)}ms` }}
                    className="p-4 rounded-2xl bg-[#262B34] border border-[#9AA3B2]/30 flex items-center justify-between gap-3 reveal-1 hover-lift"
                  >
                    <div>
                      <span className="text-[10px] font-extrabold uppercase text-[#FF6A1A]">
                        {item.slot}
                      </span>
                      <h4 className="text-sm font-black text-[#F3F5F8]">
                        {item.hostName}{" "}
                        <span className="text-[11px] font-semibold text-[#9AA3B2]">
                          ({item.hostCategory})
                        </span>
                      </h4>
                      <p className="text-xs text-[#C8D0DC]/80 mt-0.5">{item.note}</p>
                      {isMatched && (
                        <p className="text-[11px] font-extrabold text-emerald-400 mt-1 flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Paired with{" "}
                          {item.partnerName}
                        </p>
                      )}
                    </div>

                    {!isMatched && !isMine && (
                      <button
                        onClick={() => handleJoinMeal(item)}
                        className="px-3.5 py-2 rounded-xl bg-[#2E343F] border border-[#C8D0DC]/35 text-[#F3F5F8] hover:bg-[#FF6A1A] hover:border-[#FF6A1A] text-xs font-extrabold shrink-0 active:scale-95 transition-all"
                      >
                        Join
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 6: ADMIN PANEL */}
        {activeTab === "admin" && isAdmin && (
          <div className="space-y-4 reveal-1">
            <h2 className="text-lg font-black text-[#F3F5F8] flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#FF6A1A]" />
              Admin Control Center
            </h2>

            <div className="p-4 rounded-3xl bg-[#262B34] border border-[#9AA3B2]/30 shadow-lg space-y-3 reveal-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase text-[#C8D0DC] flex items-center gap-1.5">
                  <Trophy className="w-4 h-4 text-[#FF6A1A]" />
                  Sports Scoreboard & Leaders
                </span>
              </div>

              <form onSubmit={handleAddTeam} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Add team name (e.g., Lion)"
                  value={newTeamName}
                  onChange={(e) => setNewTeamName(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-xl bg-[#1E2229] text-[#F3F5F8] placeholder-[#9AA3B2]/60 text-xs font-semibold border border-[#9AA3B2]/30 focus:outline-none focus:border-[#FF6A1A]"
                />
                <button
                  type="submit"
                  className="px-3 py-2 rounded-xl bg-[#2E343F] border border-[#C8D0DC]/35 hover:border-[#FF6A1A] text-[#F3F5F8] text-xs font-extrabold transition-colors"
                >
                  + Team
                </button>
              </form>

              <div className="space-y-3">
                {leaderboard.map((team) => {
                  const draftVal =
                    leaderDrafts[team.name] !== undefined
                      ? leaderDrafts[team.name]
                      : team.leader;
                  return (
                    <div
                      key={team.name}
                      className="p-3 rounded-2xl bg-[#1E2229] border border-[#9AA3B2]/20 hover:border-[#C8D0DC]/40 transition-colors space-y-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-xs font-black text-[#F3F5F8]">
                            #{team.rank} Team {team.name}
                          </span>
                          <span className="block text-[10px] font-bold text-[#9AA3B2]">
                            {team.members.length} members synced
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleAdjustTeamScore(team.name, -5)}
                            className="px-2 py-1 rounded-lg bg-red-950/60 text-red-300 text-xs font-black border border-red-400/30 hover:bg-red-900/60 transition-colors"
                          >
                            -5
                          </button>
                          <span className="min-w-[44px] text-center text-sm font-black text-[#FF6A1A]">
                            {team.score}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleAdjustTeamScore(team.name, 10)}
                            className="px-2 py-1 rounded-lg bg-[#FF6A1A] text-white text-xs font-black hover:bg-[#ff7b33] transition-colors"
                          >
                            +10
                          </button>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Assign team leader..."
                          value={draftVal}
                          onChange={(e) =>
                            setLeaderDrafts({
                              ...leaderDrafts,
                              [team.name]: e.target.value,
                            })
                          }
                          className="flex-1 px-2.5 py-1.5 rounded-xl bg-[#262B34] text-xs font-semibold text-[#F3F5F8] placeholder-[#9AA3B2]/60 border border-[#9AA3B2]/25 focus:outline-none focus:border-[#FF6A1A]"
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveTeamLeader(team.name)}
                          className="px-3 py-1.5 rounded-xl bg-[#2E343F] border border-[#C8D0DC]/35 hover:border-[#FF6A1A] text-[#F3F5F8] text-[11px] font-extrabold transition-colors"
                        >
                          Save
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <form
              onSubmit={handlePostAnnouncement}
              className="p-4 rounded-3xl bg-[#262B34] border border-[#9AA3B2]/30 shadow-lg space-y-3 reveal-3"
            >
              <label className="text-xs font-extrabold uppercase text-[#C8D0DC]">
                Broadcast Announcement Alert
              </label>
              <textarea
                rows="2"
                placeholder="Type announcement for all attendees..."
                value={newAnnouncement}
                onChange={(e) => setNewAnnouncement(e.target.value)}
                className="w-full p-3 rounded-xl bg-[#1E2229] text-[#F3F5F8] placeholder-[#9AA3B2]/60 text-xs font-semibold border border-[#9AA3B2]/30 focus:outline-none focus:border-[#FF6A1A]"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#FF6A1A] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 hover:bg-[#ff7b33] transition-colors"
              >
                <Send className="w-3.5 h-3.5" /> Post Alert
              </button>
            </form>

            <div className="space-y-2 reveal-3">
              <h3 className="text-xs font-extrabold uppercase text-[#9AA3B2]">
                Active Alerts ({announcements.length})
              </h3>
              {announcements.map((ann) => (
                <div
                  key={ann.id}
                  className="p-3.5 rounded-2xl bg-[#262B34] border border-[#9AA3B2]/25 flex items-center justify-between gap-2 hover:border-[#FF6A1A]/40 transition-colors"
                >
                  <p className="text-xs font-semibold text-[#F3F5F8]">{ann.text}</p>
                  <button
                    onClick={() => handleDeleteAnnouncement(ann.id)}
                    className="p-1.5 text-red-400 hover:bg-red-950/60 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-2xl bg-[#2E343F] border border-[#C8D0DC]/30 text-[#F3F5F8] flex items-center justify-between reveal-3">
              <span className="text-xs font-bold text-[#C8D0DC]">Total Synced Attendees</span>
              <span className="text-lg font-black text-[#FF6A1A]">
                {attendees.length}
              </span>
            </div>
          </div>
        )}
      </main>

      <nav className="fixed bottom-0 inset-x-0 bg-[#262B34]/95 backdrop-blur-md border-t border-[#9AA3B2]/30 px-2 py-2 z-40">
        <div className="max-w-md mx-auto flex items-center justify-around">
          <button
            onClick={() => setActiveTab("pass")}
            className={`flex flex-col items-center gap-0.5 text-[10px] font-extrabold px-2 py-1 rounded-xl hover:bg-[#2E343F] transition-all active:scale-90 ${
              activeTab === "pass" ? "text-[#FF6A1A]" : "text-[#C8D0DC]/75 hover:text-[#F3F5F8]"
            }`}
          >
            <UserCheck className="w-5 h-5" />
            Home
          </button>

          <button
            onClick={() => setActiveTab("alerts")}
            className={`relative flex flex-col items-center gap-0.5 text-[10px] font-extrabold px-2 py-1 rounded-xl hover:bg-[#2E343F] transition-all active:scale-90 ${
              activeTab === "alerts" ? "text-[#FF6A1A]" : "text-[#C8D0DC]/75 hover:text-[#F3F5F8]"
            }`}
          >
            <div className="relative">
              <Bell className="w-5 h-5" />
              {unreadAlertsCount > 0 && (
                <span className="-top-1.5 -right-2 absolute min-w-[16px] h-4 px-1 rounded-full bg-[#FF6A1A] text-white text-[9px] font-black flex items-center justify-center shadow">
                  {unreadAlertsCount}
                </span>
              )}
            </div>
            Alerts
          </button>

          <button
            onClick={() => setActiveTab("schedule")}
            className={`flex flex-col items-center gap-0.5 text-[10px] font-extrabold px-2 py-1 rounded-xl hover:bg-[#2E343F] transition-all active:scale-90 ${
              activeTab === "schedule" ? "text-[#FF6A1A]" : "text-[#C8D0DC]/75 hover:text-[#F3F5F8]"
            }`}
          >
            <Clock className="w-5 h-5" />
            Schedule
          </button>

          <button
            onClick={() => setActiveTab("songs")}
            className={`flex flex-col items-center gap-0.5 text-[10px] font-extrabold px-2 py-1 rounded-xl hover:bg-[#2E343F] transition-all active:scale-90 ${
              activeTab === "songs" ? "text-[#FF6A1A]" : "text-[#C8D0DC]/75 hover:text-[#F3F5F8]"
            }`}
          >
            <Music className="w-5 h-5" />
            Songs
          </button>

          <button
            onClick={() => setActiveTab("connect")}
            className={`flex flex-col items-center gap-0.5 text-[10px] font-extrabold px-2 py-1 rounded-xl hover:bg-[#2E343F] transition-all active:scale-90 ${
              activeTab === "connect" ? "text-[#FF6A1A]" : "text-[#C8D0DC]/75 hover:text-[#F3F5F8]"
            }`}
          >
            <MessageSquare className="w-5 h-5" />
            Connect
          </button>

          {isAdmin && (
            <button
              onClick={() => setActiveTab("admin")}
              className={`flex flex-col items-center gap-0.5 text-[10px] font-extrabold px-2 py-1 rounded-xl hover:bg-[#2E343F] transition-all active:scale-90 ${
                activeTab === "admin" ? "text-[#FF6A1A]" : "text-[#C8D0DC]/75 hover:text-[#F3F5F8]"
              }`}
            >
              <ShieldCheck className="w-5 h-5" />
              Admin
            </button>
          )}
        </div>
      </nav>
    </div>
  );
}