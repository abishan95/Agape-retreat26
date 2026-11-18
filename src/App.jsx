import React, { useState, useEffect } from "react";
import { db } from "./firebase";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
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
  Calendar,
  Utensils,
  MessageSquare,
  ShieldCheck,
  Search,
  Send,
  Plus,
  Trash2,
  CheckCircle2,
  Clock,
  Sparkles,
  Users,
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

  // UI Filter & Input States
  const [songSearch, setSongSearch] = useState("");
  const [selectedSong, setSelectedSong] = useState(null);
  const [newAnnouncement, setNewAnnouncement] = useState("");
  const [mealNote, setMealNote] = useState("");
  const [selectedMealSlot, setSelectedMealSlot] = useState("Day 1 - Dinner");

  // Restore cached session on load
  useEffect(() => {
    const savedUser = localStorage.getItem("agape_user");
    if (savedUser) {
      try {
        setCurrentUser(JSON.parse(savedUser));
      } catch {
        localStorage.removeItem("agape_user");
      }
    }
  }, []);

  // Load Firestore data once logged in
  useEffect(() => {
    if (!currentUser) return;

    const fetchInitialData = async () => {
      try {
        // Attendees
        const attSnap = await getDocs(collection(db, "attendees"));
        const attList = attSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
        if (attList.length > 0) setAttendees(attList);

        // Songs
        const songSnap = await getDocs(collection(db, "songs"));
        const songList = songSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
        if (songList.length > 0) setSongs(songList);

        // Schedule
        const schedSnap = await getDocs(collection(db, "schedule"));
        const schedList = schedSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
        if (schedList.length > 0) setSchedule(schedList);
      } catch (err) {
        console.error("Firestore fetch error:", err);
      }
    };

    fetchInitialData();

    // Real-time Announcements
    const unsubAnn = onSnapshot(
      collection(db, "announcements"),
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
        setAnnouncements(list);
      },
      (err) => console.error("Announcements listener error:", err)
    );

    // Real-time Meal / Prayer Matchmaking
    const unsubMeals = onSnapshot(
      collection(db, "meal_matches"),
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
        setMealRequests(list);
      },
      (err) => console.error("Meals listener error:", err)
    );

    return () => {
      unsubAnn();
      unsubMeals();
    };
  }, [currentUser]);

  // Handle Passwordless Phone Login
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

  // Admin: Post Announcement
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

  // Meal & Prayer Companion Matchmaking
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

  // ==========================================
  // 1. LOGIN SCREEN (WITH LOGO)
  // ==========================================
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-[#F4F6F9] text-[#2C3038] flex flex-col items-center justify-center p-6 font-sans">
        <div className="w-full max-w-sm bg-[#F4F6F9] rounded-3xl p-8 shadow-[10px_10px_24px_#d8dde6,-10px_-10px_24px_#ffffff] border border-white/80 text-center">
          {/* Agape Logo */}
          <div className="w-24 h-24 mx-auto mb-5 rounded-2xl bg-[#F4F6F9] shadow-[6px_6px_14px_#d8dde6,-6px_-6px_14px_#ffffff] p-2 flex items-center justify-center border border-white overflow-hidden">
            <img
              src="/logo.png"
              alt="Agape Logo"
              className="w-full h-full object-contain rounded-xl"
            />
          </div>

          <h1 className="text-2xl font-black tracking-tight text-[#2C3038]">
            AGAPE <span className="text-[#FF5E1A]">2026</span>
          </h1>
          <p className="text-xs font-semibold text-[#2C3038]/60 mt-1 mb-6">
            Yelagiri Hills • Dec 27 – 29, 2026
          </p>

          <form onSubmit={handleLogin} className="space-y-4 text-left">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#2C3038]/70 mb-2 ml-1">
                Registered Mobile Number
              </label>
              <div className="relative flex items-center">
                <Phone className="w-4 h-4 text-[#FF5E1A] absolute left-4" />
                <input
                  type="tel"
                  placeholder="Enter 10-digit number"
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-[#F4F6F9] text-[#2C3038] font-bold text-sm shadow-[inset_5px_5px_10px_#d8dde6,inset_-5px_-5px_10px_#ffffff] focus:outline-none focus:ring-2 focus:ring-[#FF5E1A]/50"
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
              className="w-full py-3.5 rounded-2xl bg-[#FF5E1A] text-white font-extrabold text-sm tracking-wide shadow-[6px_6px_14px_rgba(255,94,26,0.35)] active:scale-[0.98] transition-all disabled:opacity-60"
            >
              {loading ? "Verifying Pass..." : "Enter Retreat Pass"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Filter songs
  const filteredSongs = songs.filter(
    (s) =>
      String(s.Title || s.title || "")
        .toLowerCase()
        .includes(songSearch.toLowerCase()) ||
      String(s.Lyrics || s.lyrics || "")
        .toLowerCase()
        .includes(songSearch.toLowerCase())
  );

  // ==========================================
  // 2. MAIN APP SHELL (WITH TOP BAR LOGO)
  // ==========================================
  return (
    <div className="min-h-screen bg-[#F4F6F9] text-[#2C3038] pb-24 font-sans">
      {/* Top Header Bar */}
      <header className="sticky top-0 z-30 bg-[#F4F6F9]/90 backdrop-blur-md px-5 py-3.5 flex items-center justify-between border-b border-white shadow-sm">
        <div className="flex items-center gap-3">
          {/* Header Logo */}
          <div className="w-10 h-10 rounded-xl bg-[#F4F6F9] shadow-[4px_4px_8px_#d8dde6,-4px_-4px_8px_#ffffff] p-1 flex items-center justify-center border border-white overflow-hidden">
            <img
              src="/logo.png"
              alt="Agape Logo"
              className="w-full h-full object-contain rounded-lg"
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-black tracking-tight text-[#2C3038]">
                AGAPE <span className="text-[#FF5E1A]">2026</span>
              </h1>
              {isAdmin && (
                <span className="px-2 py-0.5 text-[10px] font-extrabold uppercase rounded-full bg-[#FF5E1A]/15 text-[#FF5E1A]">
                  Admin
                </span>
              )}
            </div>
            <p className="text-[11px] font-semibold text-[#2C3038]/60">
              Yelagiri Retreat • Dec 27–29
            </p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          title="Log out"
          className="p-2.5 rounded-xl bg-[#F4F6F9] shadow-[4px_4px_10px_#d8dde6,-4px_-4px_10px_#ffffff] text-[#2C3038]/70 hover:text-[#FF5E1A] active:scale-95 transition"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </header>

      {/* Main Content Container */}
      <main className="max-w-md mx-auto px-5 pt-5 space-y-5">
        {/* Live Announcements Banner */}
        {announcements.length > 0 && (
          <div className="p-4 rounded-2xl bg-[#2C3038] text-white shadow-lg flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-[#FF5E1A] shrink-0 mt-0.5" />
            <div className="text-xs leading-relaxed">
              <span className="font-extrabold uppercase tracking-wider text-[#FF5E1A] block mb-0.5">
                Latest Update
              </span>
              <p className="font-medium text-white/95">{announcements[0].text}</p>
            </div>
          </div>
        )}

        {/* TAB 1: MY PASS */}
        {activeTab === "pass" && (
          <div className="space-y-5">
            {/* Digital Pass Card */}
            <div className="rounded-3xl p-6 bg-[#F4F6F9] shadow-[8px_8px_20px_#d8dde6,-8px_-8px_20px_#ffffff] border border-white relative overflow-hidden">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#FF5E1A]">
                    Official Retreat Pass
                  </span>
                  <h2 className="text-2xl font-black text-[#2C3038] mt-0.5">
                    {currentUser.Name}
                  </h2>
                  <p className="text-xs font-bold text-[#2C3038]/60 mt-0.5">
                    {currentUser.Category} • {currentUser.Gender} •{" "}
                    {currentUser["Phone Number"]}
                  </p>
                </div>
                <div className="px-3 py-1.5 rounded-xl bg-[#FF5E1A] text-white text-xs font-black shadow-md">
                  #{currentUser["Room Number"] || "TBA"}
                </div>
              </div>

              {/* Grid Details */}
              <div className="grid grid-cols-2 gap-3 mt-5">
                <div className="p-3.5 rounded-2xl bg-[#F4F6F9] shadow-[inset_4px_4px_8px_#d8dde6,inset_-4px_-4px_8px_#ffffff]">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-[#2C3038]/50">
                    <Bus className="w-3.5 h-3.5 text-[#FF5E1A]" />
                    Bus Number
                  </div>
                  <p className="text-sm font-black text-[#2C3038] mt-1">
                    Bus {currentUser["Bus Number"] || "TBA"}
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#F4F6F9] shadow-[inset_4px_4px_8px_#d8dde6,inset_-4px_-4px_8px_#ffffff]">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-[#2C3038]/50">
                    <MapPin className="w-3.5 h-3.5 text-[#FF5E1A]" />
                    Boarding Point
                  </div>
                  <p className="text-sm font-black text-[#2C3038] mt-1">
                    {currentUser["Boarding Point"] || "TBA"}
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#F4F6F9] shadow-[inset_4px_4px_8px_#d8dde6,inset_-4px_-4px_8px_#ffffff]">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-[#2C3038]/50">
                    <UserCheck className="w-3.5 h-3.5 text-[#FF5E1A]" />
                    Bus Leader
                  </div>
                  <p className="text-sm font-black text-[#2C3038] mt-1">
                    {currentUser["Bus Leader"] || "TBA"}
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#F4F6F9] shadow-[inset_4px_4px_8px_#d8dde6,inset_-4px_-4px_8px_#ffffff]">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-[#2C3038]/50">
                    <Home className="w-3.5 h-3.5 text-[#FF5E1A]" />
                    Room Number
                  </div>
                  <p className="text-sm font-black text-[#2C3038] mt-1">
                    Room {currentUser["Room Number"] || "TBA"}
                  </p>
                </div>
              </div>

              {/* Sports Team Banner */}
              <div className="mt-4 p-4 rounded-2xl bg-gradient-to-r from-[#2C3038] to-[#3c424d] text-white flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-[#FF5E1A]/20 text-[#FF5E1A]">
                    <Trophy className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-white/60 block">
                      Sports Team
                    </span>
                    <span className="text-base font-black tracking-wide">
                      {currentUser["Sports Team"] || "Unassigned"}
                    </span>
                  </div>
                </div>
                <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-white/10">
                  Team Spirit
                </span>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: SCHEDULE */}
        {activeTab === "schedule" && (
          <div className="space-y-4">
            <h2 className="text-lg font-black text-[#2C3038] flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[#FF5E1A]" />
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

        {/* TAB 3: SONGBOOK */}
        {activeTab === "songs" && (
          <div className="space-y-4">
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
              <div className="p-6 rounded-3xl bg-[#F4F6F9] shadow-[8px_8px_20px_#d8dde6,-8px_-8px_20px_#ffffff] border border-white space-y-4">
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
              <div className="space-y-3">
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

        {/* TAB 4: MEAL & PRAYER MATCHMAKING */}
        {activeTab === "connect" && (
          <div className="space-y-4">
            <h2 className="text-lg font-black text-[#2C3038] flex items-center gap-2">
              <Utensils className="w-5 h-5 text-[#FF5E1A]" />
              Meal & Prayer Match
            </h2>

            {/* Post Request Form */}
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

            {/* Open Invitations */}
            <div className="space-y-3">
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

        {/* TAB 5: ADMIN PANEL */}
        {activeTab === "admin" && isAdmin && (
          <div className="space-y-5">
            <h2 className="text-lg font-black text-[#2C3038] flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#FF5E1A]" />
              Admin Control Center
            </h2>

            {/* Broadcast Announcement */}
            <form
              onSubmit={handlePostAnnouncement}
              className="p-4 rounded-3xl bg-[#F4F6F9] shadow-[6px_6px_14px_#d8dde6,-6px_-6px_14px_#ffffff] border border-white space-y-3"
            >
              <label className="text-xs font-extrabold uppercase text-[#2C3038]/70">
                Broadcast Live Announcement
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
                <Send className="w-3.5 h-3.5" /> Send to All Phones
              </button>
            </form>

            {/* Manage Announcements */}
            <div className="space-y-2">
              <h3 className="text-xs font-extrabold uppercase text-[#2C3038]/60">
                Active Broadcasts ({announcements.length})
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

            {/* Synced Attendees Count */}
            <div className="p-4 rounded-2xl bg-[#2C3038] text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Users className="w-5 h-5 text-[#FF5E1A]" />
                <span className="text-xs font-bold">Total Synced Attendees</span>
              </div>
              <span className="text-lg font-black text-[#FF5E1A]">
                {attendees.length}
              </span>
            </div>
          </div>
        )}
      </main>

      {/* Bottom Navigation Bar */}
      <nav className="fixed bottom-0 inset-x-0 bg-[#F4F6F9]/95 backdrop-blur-md border-t border-white px-4 py-2.5 z-40">
        <div className="max-w-md mx-auto flex items-center justify-around">
          <button
            onClick={() => setActiveTab("pass")}
            className={`flex flex-col items-center gap-1 text-[10px] font-extrabold ${
              activeTab === "pass" ? "text-[#FF5E1A]" : "text-[#2C3038]/50"
            }`}
          >
            <UserCheck className="w-5 h-5" />
            My Pass
          </button>

          <button
            onClick={() => setActiveTab("schedule")}
            className={`flex flex-col items-center gap-1 text-[10px] font-extrabold ${
              activeTab === "schedule" ? "text-[#FF5E1A]" : "text-[#2C3038]/50"
            }`}
          >
            <Clock className="w-5 h-5" />
            Schedule
          </button>

          <button
            onClick={() => setActiveTab("songs")}
            className={`flex flex-col items-center gap-1 text-[10px] font-extrabold ${
              activeTab === "songs" ? "text-[#FF5E1A]" : "text-[#2C3038]/50"
            }`}
          >
            <Music className="w-5 h-5" />
            Songs
          </button>

          <button
            onClick={() => setActiveTab("connect")}
            className={`flex flex-col items-center gap-1 text-[10px] font-extrabold ${
              activeTab === "connect" ? "text-[#FF5E1A]" : "text-[#2C3038]/50"
            }`}
          >
            <MessageSquare className="w-5 h-5" />
            Connect
          </button>

          {isAdmin && (
            <button
              onClick={() => setActiveTab("admin")}
              className={`flex flex-col items-center gap-1 text-[10px] font-extrabold ${
                activeTab === "admin" ? "text-[#FF5E1A]" : "text-[#2C3038]/50"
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