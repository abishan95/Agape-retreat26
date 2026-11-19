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

export default function App() {
  const [phoneInput, setPhoneInput] = useState("");
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [activeTab, setActiveTab] = useState("pass");

  // Data States
  const [attendees, setAttendees] = useState([]);
  const [songs, setSongs] = useState([]);
  const [schedule, setSchedule] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [mealRequests, setMealRequests] = useState([]);
  const [teamMeta, setTeamMeta] = useState({});
  const [lastSeenAlertCount, setLastSeenAlertCount] = useState(0);

  // UI Filter & Input States
  const [songSearch, setSongSearch] = useState("");
  const [selectedSong, setSelectedSong] = useState(null);
  const [newAnnouncement, setNewAnnouncement] = useState("");
  const [mealNote, setMealNote] = useState("");
  const [selectedMealSlot, setSelectedMealSlot] = useState("Day 1 - Dinner");

  // Admin Team Edit States
  const [leaderDrafts, setLeaderDrafts] = useState({});
  const [newTeamName, setNewTeamName] = useState("");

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
  }, []);

  useEffect(() => {
    if (activeTab === "alerts") {
      setLastSeenAlertCount(announcements.length);
      localStorage.setItem("agape_seen_alerts", String(announcements.length));
    }
  }, [activeTab, announcements.length]);

  useEffect(() => {
    if (!currentUser) return;

    const fetchInitialData = async () => {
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

  // 1. LOGIN SCREEN
  if (!currentUser) {
    return (
      <div className="min-h-dvh bg-[#F4F6F9] text-[#2C3038] flex flex-col items-center justify-center p-5 font-sans">
        <div className="w-full max-w-sm bg-[#F4F6F9] rounded-3xl p-7 shadow-[8px_8px_18px_#d8dde6,-8px_-8px_18px_#ffffff] border border-white/80 text-center">
          <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-[#F4F6F9] shadow-[5px_5px_12px_#d8dde6,-5px_-5px_12px_#ffffff] p-2 flex items-center justify-center border border-white overflow-hidden">
            <img
              src="/logo.png"
              alt="Agape Logo"
              className="w-full h-full object-contain"
            />
          </div>

          <h1 className="text-2xl font-black tracking-tight text-[#2C3038]">
            AGAPE <span className="text-[#FF5E1A]">2026</span>
          </h1>
          <p className="text-xs font-semibold text-[#2C3038]/60 mt-1 mb-5">
            Yelagiri • Dec 27 – 29, 2026
          </p>

          <form onSubmit={handleLogin} className="space-y-4 text-left">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#2C3038]/70 mb-1.5 ml-1">
                Registered Mobile Number
              </label>
              <div className="relative flex items-center">
                <Phone className="w-4 h-4 text-[#FF5E1A] absolute left-4" />
                <input
                  type="tel"
                  placeholder="Enter 10-digit number"
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-2xl bg-[#F4F6F9] text-[#2C3038] font-bold text-sm shadow-[inset_4px_4px_8px_#d8dde6,inset_-4px_-4px_8px_#ffffff] focus:outline-none focus:ring-2 focus:ring-[#FF5E1A]/50"
                />
              </div>
            </div>

            {errorMsg && (
              <p className="text-xs font-semibold text-red-600 bg-red-50 px-3 py-2 rounded-xl border border-red-200">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-2xl bg-[#FF5E1A] text-white font-extrabold text-sm tracking-wide shadow-[5px_5px_12px_rgba(255,94,26,0.35)] active:scale-[0.98] transition-all disabled:opacity-60"
            >
              {loading ? "Verifying Pass..." : "Enter Retreat Pass"}
            </button>
          </form>
        </div>
      </div>
    );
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

  const isHomeLocked = activeTab === "pass";

  // 2. MAIN APP SHELL
  return (
    <div
      className={`${
        isHomeLocked ? "h-dvh overflow-hidden flex flex-col" : "min-h-dvh pb-24"
      } bg-[#F4F6F9] text-[#2C3038] font-sans`}
    >
      {/* Fixed Top Brand & Exit Strip */}
      <header className="shrink-0 max-w-md w-full mx-auto px-4 pt-2.5 pb-1.5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[#F4F6F9] shadow-[3px_3px_6px_#d8dde6,-3px_-3px_6px_#ffffff] p-0.5 flex items-center justify-center border border-white overflow-hidden">
            <img
              src="/logo.png"
              alt="Agape Logo"
              className="w-full h-full object-contain"
            />
          </div>
          <span className="text-xs font-black tracking-tight text-[#2C3038]">
            AGAPE <span className="text-[#FF5E1A]">2026</span>
          </span>
          {isAdmin && (
            <span className="px-1.5 py-0.5 text-[9px] font-extrabold uppercase rounded-full bg-[#FF5E1A]/15 text-[#FF5E1A]">
              Admin
            </span>
          )}
        </div>

        <button
          onClick={handleLogout}
          title="Log out"
          className="px-2 py-1 rounded-lg bg-[#F4F6F9] shadow-[3px_3px_6px_#d8dde6,-3px_-3px_6px_#ffffff] text-[10px] font-bold text-[#2C3038]/70 hover:text-[#FF5E1A] flex items-center gap-1 active:scale-95 transition"
        >
          <LogOut className="w-3 h-3" />
          <span>Exit</span>
        </button>
      </header>

      {/* Main Content */}
      <main
        className={`max-w-md w-full mx-auto px-4 ${
          isHomeLocked
            ? "flex-1 min-h-0 overflow-hidden pb-16 flex flex-col justify-between gap-2"
            : "pt-2 space-y-3.5"
        }`}
      >
        {/* TAB 1: SINGLE-SCREEN FIXED HOME */}
        {activeTab === "pass" && (
          <>
            {/* Compact Retreat Pass Card */}
            <div className="shrink-0 rounded-2xl p-3 bg-[#F4F6F9] shadow-[6px_6px_14px_#d8dde6,-6px_-6px_14px_#ffffff] border border-white">
              <div className="flex justify-between items-center mb-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[9px] font-extrabold uppercase tracking-wider text-[#FF5E1A]">
                      Official Pass
                    </span>
                    <span className="text-[10px] font-bold text-[#2C3038]/55 truncate">
                      • {currentUser.Category} • {currentUser.Gender} •{" "}
                      {currentUser["Phone Number"]}
                    </span>
                  </div>
                  <h2 className="text-lg font-black text-[#2C3038] leading-tight">
                    {currentUser.Name}
                  </h2>
                </div>
                <div className="px-2.5 py-1 rounded-xl bg-[#FF5E1A] text-white text-[11px] font-black shadow shrink-0">
                  #{currentUser["Room Number"] || "TBA"}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="px-2.5 py-1.5 rounded-xl bg-[#F4F6F9] shadow-[inset_2px_2px_5px_#d8dde6,inset_-2px_-2px_5px_#ffffff] flex items-center justify-between">
                  <span className="text-[9px] font-bold uppercase text-[#2C3038]/50 flex items-center gap-1">
                    <Bus className="w-3 h-3 text-[#FF5E1A]" /> Bus
                  </span>
                  <span className="text-xs font-black text-[#2C3038]">
                    {currentUser["Bus Number"] || "TBA"}
                  </span>
                </div>

                <div className="px-2.5 py-1.5 rounded-xl bg-[#F4F6F9] shadow-[inset_2px_2px_5px_#d8dde6,inset_-2px_-2px_5px_#ffffff] flex items-center justify-between">
                  <span className="text-[9px] font-bold uppercase text-[#2C3038]/50 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-[#FF5E1A]" /> Point
                  </span>
                  <span className="text-xs font-black text-[#2C3038] truncate ml-1">
                    {currentUser["Boarding Point"] || "TBA"}
                  </span>
                </div>

                <div className="px-2.5 py-1.5 rounded-xl bg-[#F4F6F9] shadow-[inset_2px_2px_5px_#d8dde6,inset_-2px_-2px_5px_#ffffff] flex items-center justify-between">
                  <span className="text-[9px] font-bold uppercase text-[#2C3038]/50 flex items-center gap-1">
                    <UserCheck className="w-3 h-3 text-[#FF5E1A]" /> Leader
                  </span>
                  <span className="text-xs font-black text-[#2C3038] truncate ml-1">
                    {currentUser["Bus Leader"] || "TBA"}
                  </span>
                </div>

                <div className="px-2.5 py-1.5 rounded-xl bg-[#F4F6F9] shadow-[inset_2px_2px_5px_#d8dde6,inset_-2px_-2px_5px_#ffffff] flex items-center justify-between">
                  <span className="text-[9px] font-bold uppercase text-[#2C3038]/50 flex items-center gap-1">
                    <Home className="w-3 h-3 text-[#FF5E1A]" /> Room
                  </span>
                  <span className="text-xs font-black text-[#2C3038]">
                    {currentUser["Room Number"] || "TBA"}
                  </span>
                </div>
              </div>
            </div>

            {/* Single Latest Announcement Strip */}
            <div className="shrink-0 rounded-2xl px-3 py-2 bg-[#F4F6F9] shadow-[5px_5px_12px_#d8dde6,-5px_-5px_12px_#ffffff] border border-white">
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-1.5 text-[10px] font-black uppercase text-[#2C3038]">
                  <Megaphone className="w-3.5 h-3.5 text-[#FF5E1A]" />
                  <span>Latest Announcement</span>
                  {unreadAlertsCount > 0 && (
                    <span className="px-1.5 py-0.2 rounded-full bg-[#FF5E1A] text-white text-[9px] font-black">
                      {unreadAlertsCount} New
                    </span>
                  )}
                </div>
                <button
                  onClick={() => setActiveTab("alerts")}
                  className="text-[10px] font-extrabold text-[#FF5E1A]"
                >
                  All ({announcements.length}) →
                </button>
              </div>

              {announcements.length === 0 ? (
                <p className="text-[11px] font-semibold text-[#2C3038]/60 truncate">
                  No announcements posted yet.
                </p>
              ) : (
                <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-[#F4F6F9] shadow-[inset_2px_2px_5px_#d8dde6,inset_-2px_-2px_5px_#ffffff]">
                  <p className="text-xs font-bold text-[#2C3038] truncate">
                    {announcements[0].text}
                  </p>
                  {announcements[0].author && (
                    <span className="text-[10px] font-bold text-[#2C3038]/50 shrink-0">
                      {announcements[0].author}
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Compact Sports Squad + Live Standings Card */}
            <div className="flex-1 min-h-0 rounded-2xl p-3 bg-[#F4F6F9] shadow-[6px_6px_14px_#d8dde6,-6px_-6px_14px_#ffffff] border border-white flex flex-col justify-between gap-2 overflow-hidden">
              {/* My Team Summary Bar */}
              <div className="shrink-0 px-3 py-2 rounded-xl bg-[#2C3038] text-white flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <Trophy className="w-3.5 h-3.5 text-[#FF5E1A] shrink-0" />
                    <span className="text-sm font-black tracking-wide truncate">
                      {myTeamName ? `Team ${myTeamName}` : "Unassigned"}
                    </span>
                    {myTeamData && (
                      <span className="px-2 py-0.2 rounded-full bg-[#FF5E1A] text-white text-[10px] font-black shrink-0">
                        Rank #{myTeamData.rank}
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] text-white/70 font-semibold flex items-center gap-1 mt-0.5 truncate">
                    <Crown className="w-3 h-3 text-[#FF5E1A] shrink-0" />
                    <span>
                      Leader:{" "}
                      <strong className="text-white">
                        {myTeamData?.leader || "To Be Announced"}
                      </strong>
                    </span>
                  </div>
                </div>

                {myTeamData && (
                  <div className="text-right shrink-0">
                    <span className="text-base font-black text-[#FF5E1A] leading-none block">
                      {myTeamData.score}
                    </span>
                    <span className="text-[9px] font-bold uppercase text-white/60">
                      pts
                    </span>
                  </div>
                )}
              </div>

              {/* Horizontal Squad Roster Strip */}
              {myTeamData && (
                <div className="shrink-0 flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
                  <span className="text-[9px] font-extrabold uppercase text-[#2C3038]/55 flex items-center gap-1 shrink-0">
                    <Users className="w-3 h-3 text-[#FF5E1A]" />
                    Squad ({myTeamData.members.length}):
                  </span>
                  {myTeamData.members.length === 0 ? (
                    <span className="text-[10px] font-semibold text-[#2C3038]/50">
                      Sync sheet for full roster
                    </span>
                  ) : (
                    myTeamData.members.map((member) => {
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
                          className={`px-2 py-0.5 rounded-lg text-[10px] font-bold shrink-0 flex items-center gap-1 ${
                            isMe
                              ? "bg-[#FF5E1A]/15 text-[#FF5E1A] border border-[#FF5E1A]/30"
                              : "bg-[#F4F6F9] text-[#2C3038] shadow-[inset_2px_2px_4px_#d8dde6,inset_-2px_-2px_4px_#ffffff]"
                          }`}
                        >
                          {isLeader && <Crown className="w-2.5 h-2.5 text-[#FF5E1A]" />}
                          {member.Name}
                          {isMe ? " (You)" : ""}
                        </span>
                      );
                    })
                  )}
                </div>
              )}

              {/* Compact Team Rankings List */}
              <div className="flex-1 min-h-0 flex flex-col gap-1 overflow-y-auto pr-0.5">
                <span className="text-[9px] font-extrabold uppercase tracking-wider text-[#2C3038]/55 shrink-0">
                  Team Rankings
                </span>
                {leaderboard.map((team) => {
                  const isMyTeam =
                    team.name.toLowerCase() === myTeamName.toLowerCase();
                  return (
                    <div
                      key={team.name}
                      className={`px-2.5 py-1.5 rounded-xl flex items-center justify-between text-xs shrink-0 ${
                        isMyTeam
                          ? "bg-[#FF5E1A]/10 border border-[#FF5E1A]/30"
                          : "bg-[#F4F6F9] shadow-[inset_2px_2px_4px_#d8dde6,inset_-2px_-2px_4px_#ffffff]"
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`w-5 h-5 rounded-md font-black text-[10px] flex items-center justify-center shrink-0 ${
                            team.rank === 1
                              ? "bg-[#FF5E1A] text-white"
                              : "bg-[#2C3038]/10 text-[#2C3038]"
                          }`}
                        >
                          #{team.rank}
                        </span>
                        <span className="font-black text-xs text-[#2C3038] truncate">
                          Team {team.name}
                        </span>
                        <span className="text-[10px] font-semibold text-[#2C3038]/55 truncate">
                          • {team.leader || "TBA"}
                        </span>
                      </div>

                      <span className="font-black text-xs text-[#FF5E1A] shrink-0 ml-2">
                        {team.score} pts
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {/* TAB 2: ANNOUNCEMENTS (ALERTS) */}
        {activeTab === "alerts" && (
          <div className="space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-black text-[#2C3038] flex items-center gap-2">
                <Bell className="w-5 h-5 text-[#FF5E1A]" />
                All Announcements
              </h2>
              <span className="text-xs font-bold text-[#2C3038]/60">
                {announcements.length} updates
              </span>
            </div>

            {announcements.length === 0 ? (
              <div className="p-6 rounded-3xl bg-[#F4F6F9] shadow-[6px_6px_14px_#d8dde6,-6px_-6px_14px_#ffffff] text-center text-xs font-semibold text-[#2C3038]/60">
                No announcements posted yet. Live updates from admins will appear here.
              </div>
            ) : (
              announcements.map((ann, index) => (
                <div
                  key={ann.id}
                  className="p-4 rounded-2xl bg-[#F4F6F9] shadow-[6px_6px_14px_#d8dde6,-6px_-6px_14px_#ffffff] border border-white space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#FF5E1A]">
                      {index === 0 ? "Latest Alert" : "Update"}
                    </span>
                    {ann.author && (
                      <span className="text-[10px] font-bold text-[#2C3038]/50">
                        By {ann.author}
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-bold text-[#2C3038] leading-snug">
                    {ann.text}
                  </p>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 3: SCHEDULE */}
        {activeTab === "schedule" && (
          <div className="space-y-3.5">
            <h2 className="text-lg font-black text-[#2C3038] flex items-center gap-2">
              <Clock className="w-5 h-5 text-[#FF5E1A]" />
              Retreat Schedule
            </h2>

            {schedule.length === 0 ? (
              <div className="p-6 rounded-3xl bg-[#F4F6F9] shadow-[6px_6px_14px_#d8dde6,-6px_-6px_14px_#ffffff] text-center text-xs font-semibold text-[#2C3038]/60">
                Schedule items synced from your Google Sheet will appear here.
              </div>
            ) : (
              schedule.map((item, idx) => (
                <div
                  key={item.id || idx}
                  className="p-4 rounded-2xl bg-[#F4F6F9] shadow-[6px_6px_14px_#d8dde6,-6px_-6px_14px_#ffffff] border border-white flex items-start gap-3.5"
                >
                  <div className="px-2.5 py-1.5 rounded-xl bg-[#FF5E1A]/10 text-[#FF5E1A] text-xs font-black shrink-0">
                    {item.Time || item.time || "TBA"}
                  </div>
                  <div>
                    <span className="text-[10px] font-extrabold uppercase text-[#2C3038]/50">
                      {item.Day || item.day || "Session"}
                    </span>
                    <h3 className="text-sm font-black text-[#2C3038]">
                      {item.Event || item.title || "Activity"}
                    </h3>
                    {(item.Location || item.location) && (
                      <p className="text-xs text-[#2C3038]/60 mt-0.5">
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
          <div className="space-y-3.5">
            <h2 className="text-lg font-black text-[#2C3038] flex items-center gap-2">
              <Music className="w-5 h-5 text-[#FF5E1A]" />
              Retreat Songbook
            </h2>

            <div className="relative">
              <Search className="w-4 h-4 text-[#2C3038]/40 absolute left-4 top-3.5" />
              <input
                type="text"
                placeholder="Search song title or lyrics..."
                value={songSearch}
                onChange={(e) => setSongSearch(e.target.value)}
                className="w-full pl-11 pr-4 py-3 rounded-2xl bg-[#F4F6F9] text-sm font-semibold shadow-[inset_4px_4px_8px_#d8dde6,inset_-4px_-4px_8px_#ffffff] focus:outline-none"
              />
            </div>

            {selectedSong ? (
              <div className="p-5 rounded-3xl bg-[#F4F6F9] shadow-[8px_8px_20px_#d8dde6,-8px_-8px_20px_#ffffff] border border-white space-y-3">
                <button
                  onClick={() => setSelectedSong(null)}
                  className="text-xs font-extrabold text-[#FF5E1A]"
                >
                  ← Back to Song List
                </button>
                <h3 className="text-xl font-black text-[#2C3038]">
                  {selectedSong.Title || selectedSong.title}
                </h3>
                <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-[#2C3038]/85">
                  {selectedSong.Lyrics || selectedSong.lyrics || "Lyrics coming soon."}
                </pre>
              </div>
            ) : filteredSongs.length === 0 ? (
              <div className="p-6 rounded-3xl bg-[#F4F6F9] shadow-[6px_6px_14px_#d8dde6,-6px_-6px_14px_#ffffff] text-center text-xs font-semibold text-[#2C3038]/60">
                No songs synced yet. Add songs to your "Songs" sheet tab and sync!
              </div>
            ) : (
              <div className="space-y-2.5">
                {filteredSongs.map((song, idx) => (
                  <button
                    key={song.id || idx}
                    onClick={() => setSelectedSong(song)}
                    className="w-full text-left p-4 rounded-2xl bg-[#F4F6F9] shadow-[6px_6px_14px_#d8dde6,-6px_-6px_14px_#ffffff] border border-white flex items-center justify-between active:scale-[0.99] transition"
                  >
                    <div>
                      <span className="text-xs font-black text-[#FF5E1A] mr-2">
                        #{song.Number || idx + 1}
                      </span>
                      <span className="text-sm font-bold text-[#2C3038]">
                        {song.Title || song.title}
                      </span>
                    </div>
                    <span className="text-xs font-bold text-[#2C3038]/40">View →</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 5: MEAL & PRAYER MATCHMAKING */}
        {activeTab === "connect" && (
          <div className="space-y-3.5">
            <h2 className="text-lg font-black text-[#2C3038] flex items-center gap-2">
              <Utensils className="w-5 h-5 text-[#FF5E1A]" />
              Meal & Prayer Match
            </h2>

            <form
              onSubmit={handleCreateMealRequest}
              className="p-4 rounded-3xl bg-[#F4F6F9] shadow-[6px_6px_14px_#d8dde6,-6px_-6px_14px_#ffffff] border border-white space-y-3"
            >
              <select
                value={selectedMealSlot}
                onChange={(e) => setSelectedMealSlot(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F6F9] text-xs font-bold shadow-[inset_3px_3px_6px_#d8dde6,inset_-3px_-3px_6px_#ffffff] focus:outline-none"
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
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F6F9] text-xs font-semibold shadow-[inset_3px_3px_6px_#d8dde6,inset_-3px_-3px_6px_#ffffff] focus:outline-none"
              />

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#FF5E1A] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-md"
              >
                <Plus className="w-4 h-4" /> Invite a Companion
              </button>
            </form>

            <div className="space-y-2.5">
              {mealRequests.map((item) => {
                const isMatched = Boolean(item.partnerName);
                const isMine = item.hostPhone === currentUser["Phone Number"];
                return (
                  <div
                    key={item.id}
                    className="p-4 rounded-2xl bg-[#F4F6F9] shadow-[6px_6px_14px_#d8dde6,-6px_-6px_14px_#ffffff] border border-white flex items-center justify-between gap-3"
                  >
                    <div>
                      <span className="text-[10px] font-extrabold uppercase text-[#FF5E1A]">
                        {item.slot}
                      </span>
                      <h4 className="text-sm font-black text-[#2C3038]">
                        {item.hostName}{" "}
                        <span className="text-[11px] font-semibold text-[#2C3038]/50">
                          ({item.hostCategory})
                        </span>
                      </h4>
                      <p className="text-xs text-[#2C3038]/70 mt-0.5">{item.note}</p>
                      {isMatched && (
                        <p className="text-[11px] font-extrabold text-emerald-600 mt-1 flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Paired with{" "}
                          {item.partnerName}
                        </p>
                      )}
                    </div>

                    {!isMatched && !isMine && (
                      <button
                        onClick={() => handleJoinMeal(item)}
                        className="px-3.5 py-2 rounded-xl bg-[#2C3038] text-white text-xs font-extrabold shrink-0"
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
          <div className="space-y-4">
            <h2 className="text-lg font-black text-[#2C3038] flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#FF5E1A]" />
              Admin Control Center
            </h2>

            <div className="p-4 rounded-3xl bg-[#F4F6F9] shadow-[6px_6px_14px_#d8dde6,-6px_-6px_14px_#ffffff] border border-white space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase text-[#2C3038]/70 flex items-center gap-1.5">
                  <Trophy className="w-4 h-4 text-[#FF5E1A]" />
                  Sports Scoreboard & Leaders
                </span>
              </div>

              <form onSubmit={handleAddTeam} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Add team name (e.g., Lion)"
                  value={newTeamName}
                  onChange={(e) => setNewTeamName(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-xl bg-[#F4F6F9] text-xs font-semibold shadow-[inset_3px_3px_6px_#d8dde6,inset_-3px_-3px_6px_#ffffff] focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-3 py-2 rounded-xl bg-[#2C3038] text-white text-xs font-extrabold"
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
                      className="p-3 rounded-2xl bg-[#F4F6F9] shadow-[inset_3px_3px_6px_#d8dde6,inset_-3px_-3px_6px_#ffffff] space-y-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-xs font-black text-[#2C3038]">
                            #{team.rank} Team {team.name}
                          </span>
                          <span className="block text-[10px] font-bold text-[#2C3038]/55">
                            {team.members.length} members synced
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleAdjustTeamScore(team.name, -5)}
                            className="px-2 py-1 rounded-lg bg-red-50 text-red-600 text-xs font-black border border-red-200"
                          >
                            -5
                          </button>
                          <span className="min-w-[44px] text-center text-sm font-black text-[#FF5E1A]">
                            {team.score}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleAdjustTeamScore(team.name, 10)}
                            className="px-2 py-1 rounded-lg bg-[#FF5E1A] text-white text-xs font-black"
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
                          className="flex-1 px-2.5 py-1.5 rounded-xl bg-white/80 text-xs font-semibold text-[#2C3038] border border-white focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveTeamLeader(team.name)}
                          className="px-3 py-1.5 rounded-xl bg-[#2C3038] text-white text-[11px] font-extrabold"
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
              className="p-4 rounded-3xl bg-[#F4F6F9] shadow-[6px_6px_14px_#d8dde6,-6px_-6px_14px_#ffffff] border border-white space-y-3"
            >
              <label className="text-xs font-extrabold uppercase text-[#2C3038]/70">
                Broadcast Announcement Alert
              </label>
              <textarea
                rows="2"
                placeholder="Type announcement for all attendees..."
                value={newAnnouncement}
                onChange={(e) => setNewAnnouncement(e.target.value)}
                className="w-full p-3 rounded-xl bg-[#F4F6F9] text-xs font-semibold shadow-[inset_3px_3px_6px_#d8dde6,inset_-3px_-3px_6px_#ffffff] focus:outline-none"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#FF5E1A] text-white text-xs font-extrabold flex items-center justify-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" /> Post Alert
              </button>
            </form>

            <div className="space-y-2">
              <h3 className="text-xs font-extrabold uppercase text-[#2C3038]/60">
                Active Alerts ({announcements.length})
              </h3>
              {announcements.map((ann) => (
                <div
                  key={ann.id}
                  className="p-3.5 rounded-2xl bg-[#F4F6F9] shadow-[4px_4px_10px_#d8dde6,-4px_-4px_10px_#ffffff] flex items-center justify-between gap-2"
                >
                  <p className="text-xs font-semibold text-[#2C3038]">{ann.text}</p>
                  <button
                    onClick={() => handleDeleteAnnouncement(ann.id)}
                    className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-2xl bg-[#2C3038] text-white flex items-center justify-between">
              <span className="text-xs font-bold">Total Synced Attendees</span>
              <span className="text-lg font-black text-[#FF5E1A]">
                {attendees.length}
              </span>
            </div>
          </div>
        )}
      </main>

      {/* Bottom Navigation with Announcement Alert Badge */}
      <nav className="fixed bottom-0 inset-x-0 bg-[#F4F6F9]/95 backdrop-blur-md border-t border-white px-2 py-1.5 z-40">
        <div className="max-w-md mx-auto flex items-center justify-around">
          <button
            onClick={() => setActiveTab("pass")}
            className={`flex flex-col items-center gap-0.5 text-[10px] font-extrabold px-2 py-1 ${
              activeTab === "pass" ? "text-[#FF5E1A]" : "text-[#2C3038]/50"
            }`}
          >
            <UserCheck className="w-4 h-4" />
            Home
          </button>

          <button
            onClick={() => setActiveTab("alerts")}
            className={`relative flex flex-col items-center gap-0.5 text-[10px] font-extrabold px-2 py-1 ${
              activeTab === "alerts" ? "text-[#FF5E1A]" : "text-[#2C3038]/50"
            }`}
          >
            <div className="relative">
              <Bell className="w-4 h-4" />
              {unreadAlertsCount > 0 && (
                <span className="-top-1.5 -right-2 absolute min-w-[15px] h-3.5 px-1 rounded-full bg-[#FF5E1A] text-white text-[9px] font-black flex items-center justify-center shadow">
                  {unreadAlertsCount}
                </span>
              )}
            </div>
            Alerts
          </button>

          <button
            onClick={() => setActiveTab("schedule")}
            className={`flex flex-col items-center gap-0.5 text-[10px] font-extrabold px-2 py-1 ${
              activeTab === "schedule" ? "text-[#FF5E1A]" : "text-[#2C3038]/50"
            }`}
          >
            <Clock className="w-4 h-4" />
            Schedule
          </button>

          <button
            onClick={() => setActiveTab("songs")}
            className={`flex flex-col items-center gap-0.5 text-[10px] font-extrabold px-2 py-1 ${
              activeTab === "songs" ? "text-[#FF5E1A]" : "text-[#2C3038]/50"
            }`}
          >
            <Music className="w-4 h-4" />
            Songs
          </button>

          <button
            onClick={() => setActiveTab("connect")}
            className={`flex flex-col items-center gap-0.5 text-[10px] font-extrabold px-2 py-1 ${
              activeTab === "connect" ? "text-[#FF5E1A]" : "text-[#2C3038]/50"
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            Connect
          </button>

          {isAdmin && (
            <button
              onClick={() => setActiveTab("admin")}
              className={`flex flex-col items-center gap-0.5 text-[10px] font-extrabold px-2 py-1 ${
                activeTab === "admin" ? "text-[#FF5E1A]" : "text-[#2C3038]/50"
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              Admin
            </button>
          )}
        </div>
      </nav>
    </div>
  );
}