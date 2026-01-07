import React, { useState, useEffect } from 'react';
import { User, Target, Calendar, Clock, LogOut, RefreshCw, ChevronDown, X } from 'lucide-react';
// Time slots for the day
const timeSlots = [
  '5:00 AM - 7:00 AM',
  '7:00 AM - 9:00 AM',
  '9:00 AM - 11:00 AM',
  '11:00 AM - 1:00 PM',
  '1:00 PM - 3:00 PM',
  '3:00 PM - 5:00 PM',
  '5:00 PM - 7:00 PM',
  '7:00 PM - 9:00 PM'
];

// Initialize user data structure
const initializeUserData = (userId, participantId) => {
  const key = `user_${userId}_${participantId}`;
  const existing = localStorage.getItem(key);
  
  if (existing) {
    return JSON.parse(existing);
  }
  
  // Default initial data
  return {
    goal: 130000000, // 13 Crore
    totalContribution: 0,
    dateEntries: {} // { 'YYYY-MM-DD': { todayContribution: 0, slots: {...} } }
  };
};

// Hardcoded family data for login
const familyData = {
  '1001': [
    { id: 1, name: 'Ashwini Jadhav' },
    { id: 2, name: 'Rajesh Jadhav' },
    { id: 3, name: 'Priya Jadhav' }
  ],
  '5678': [
    { id: 4, name: 'Suresh Kumar' }
  ]
};

const NaamJapTracker = () => {
  const [screen, setScreen] = useState('login');
  const [userId, setUserId] = useState('');
  const [participants, setParticipants] = useState([]);
  const [selectedParticipant, setSelectedParticipant] = useState(null);
  const [showParticipantSelector, setShowParticipantSelector] = useState(false);
  const [tempSelectedId, setTempSelectedId] = useState(null);
  
  // User data state
  const [userData, setUserData] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [todayContribution, setTodayContribution] = useState(0);
  const [slotStatuses, setSlotStatuses] = useState({});
  
  // Modal state
  const [showEntryModal, setShowEntryModal] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [japCountInput, setJapCountInput] = useState('');
  const [expandedSlot, setExpandedSlot] = useState(null);

  // Load user data when participant is selected
  useEffect(() => {
    if (selectedParticipant) {
      const data = initializeUserData(userId, selectedParticipant.id);
      setUserData(data);
      loadDateData(data, selectedDate);
    }
  }, [selectedParticipant, userId]);

  // Load data for selected date
  const loadDateData = (data, date) => {
    const dateEntry = data.dateEntries[date] || {
      todayContribution: 0,
      slots: {}
    };
    
    setTodayContribution(dateEntry.todayContribution);
    setSlotStatuses(dateEntry.slots);
  };

  // Save user data to localStorage
  const saveUserData = (updatedData) => {
    const key = `user_${userId}_${selectedParticipant.id}`;
    localStorage.setItem(key, JSON.stringify(updatedData));
    setUserData(updatedData);
  };

  const handleLogin = () => {
    const familyMembers = familyData[userId];
    if (familyMembers) {
      setParticipants(familyMembers);
      if (familyMembers.length === 1) {
        setSelectedParticipant(familyMembers[0]);
        setScreen('dashboard');
      } else {
        setShowParticipantSelector(true);
        setTempSelectedId(familyMembers[0].id);
      }
    } else {
      alert('Invalid User ID');
    }
  };

  const handleGoToParticipant = () => {
    const participant = participants.find(p => p.id === tempSelectedId);
    setSelectedParticipant(participant);
    setShowParticipantSelector(false);
    setScreen('dashboard');
  };

  const handleParticipantChange = (id) => {
    const participant = participants.find(p => p.id === id);
    setSelectedParticipant(participant);
    setShowParticipantSelector(false);
  };

  const handleDateChange = (e) => {
    const newDate = e.target.value;
    setSelectedDate(newDate);
    loadDateData(userData, newDate);
  };

  const handleSlotClick = (slotIndex) => {
    if (slotStatuses[slotIndex]?.completed) {
      setExpandedSlot(expandedSlot === slotIndex ? null : slotIndex);
    } else {
      setSelectedSlot(slotIndex);
      setShowEntryModal(true);
      setJapCountInput('');
    }
  };

  const handleSubmitEntry = () => {
    const count = parseInt(japCountInput);
    if (!count || count <= 0) {
      alert('Please enter a valid JAP count');
      return;
    }

    // Update slot status
    const updatedSlots = {
      ...slotStatuses,
      [selectedSlot]: {
        completed: true,
        count: count
      }
    };

    // Update today's contribution
    const newTodayContribution = todayContribution + count;

    // Update total contribution
    const newTotalContribution = userData.totalContribution + count;

    // Update date entry
    const updatedDateEntries = {
      ...userData.dateEntries,
      [selectedDate]: {
        todayContribution: newTodayContribution,
        slots: updatedSlots
      }
    };

    // Save updated data
    const updatedUserData = {
      ...userData,
      totalContribution: newTotalContribution,
      dateEntries: updatedDateEntries
    };

    saveUserData(updatedUserData);
    setTodayContribution(newTodayContribution);
    setSlotStatuses(updatedSlots);
    setShowEntryModal(false);
    setSelectedSlot(null);
    setJapCountInput('');
  };

  const handleResetToday = () => {
    if (!window.confirm('Are you sure you want to reset today\'s JAP count? This will only reset today\'s progress, not your total contribution.')) {
      return;
    }

    // Get today's contribution to subtract from total
    const todayCount = todayContribution;

    // Reset today's data
    const updatedDateEntries = {
      ...userData.dateEntries,
      [selectedDate]: {
        todayContribution: 0,
        slots: {}
      }
    };

    // Update total contribution (subtract today's count)
    const updatedUserData = {
      ...userData,
      totalContribution: Math.max(0, userData.totalContribution - todayCount),
      dateEntries: updatedDateEntries
    };

    saveUserData(updatedUserData);
    setTodayContribution(0);
    setSlotStatuses({});
  };

  const handleLogout = () => {
    setScreen('login');
    setUserId('');
    setParticipants([]);
    setSelectedParticipant(null);
    setUserData(null);
    setSelectedDate(new Date().toISOString().split('T')[0]);
    setTodayContribution(0);
    setSlotStatuses({});
  };

  const formatNumber = (num) => {
    return num.toLocaleString('en-IN');
  };

  const formatDateDisplay = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  if (screen === 'login' && !showParticipantSelector) {
    return ( 
  <div className="w-screen h-screen bg-gradient-to-br from-orange-400 via-orange-300 to-orange-200 flex items-center justify-center">

  
  {/* CARD */}
  <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full border-4 border-orange-200">
    
    <div className="flex justify-center mb-6">
           <div className="w-24 h-24 rounded-full overflow-hidden">

        <img
          src="/image.png"
          alt="Logo"
          className="w-full h-full rounded-full"
        />
      </div>
    </div>

    <div className="text-center mb-8">
      <p className="text-red-700 font-semibold mb-4">
        || श्री राम जय राम जय जय राम ||
      </p>
      <h1 className="text-5xl font-bold text-orange-600 mb-4">
        Naam Jap Shibir
      </h1>
      <p className="text-gray-600 text-lg">
        Welcome! Please enter your participant ID
      </p>
    </div>

    <div className="mb-6">
      <div className="flex items-center gap-2 mb-3 text-purple-700">
        <User size={20} />
        <span className="font-semibold">Participant User ID</span>
      </div>

      <input
        type="password"
        maxLength="4"
        value={userId}
        onChange={(e) => setUserId(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && handleLogin()}
        className="w-full border-4 border-orange-300 rounded-2xl px-6 py-4 text-center text-3xl tracking-widest focus:outline-none focus:border-orange-500"
        placeholder="••••"
      />

      <p className="text-gray-500 text-sm text-center mt-2">
        Enter your 4-digit code
      </p>
    </div>

    <button
      onClick={handleLogin}
      className="w-full bg-gradient-to-r from-orange-400 to-orange-500 text-white py-4 rounded-2xl font-semibold text-lg hover:from-orange-500 hover:to-orange-600 transition-all"
    >
      Continue to Dashboard →
    </button>
  </div>
</div>

    
    );
  }

  if (showParticipantSelector) {
    return (
      <div className="w-screen h-screen bg-gradient-to-br from-orange-400 via-orange-300 to-orange-200 flex items-center justify-center">
        <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full border-4 border-orange-200">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-orange-600 mb-2">Select Participant</h2>
            <p className="text-gray-600">Multiple participants found for this ID</p>
          </div>

          <div className="mb-6">
            <select
              value={tempSelectedId}
              onChange={(e) => setTempSelectedId(Number(e.target.value))}
              className="w-full border-4 border-orange-300 rounded-2xl px-6 py-4 text-lg focus:outline-none focus:border-orange-500"
            >
              {participants.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>

          <button
            onClick={handleGoToParticipant}
            className="w-full bg-gradient-to-r from-orange-500 to-orange-400 text-white py-4 rounded-2xl font-semibold text-lg hover:from-orange-600 hover:to-orange-500 transition-all"
          >
            Go →
          </button>
        </div>
      </div>
    );
  }

  if (screen === 'dashboard' && userData) {
    const pendingTarget = userData.goal - userData.totalContribution;

    return (
    <div className="min-h-screen w-screen bg-orange-500 flex flex-col">

        {/* Header */}
        <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white p-6 rounded-b-3xl shadow-lg">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center">
                <span className="text-2xl">🙏</span>
              </div>
              <h1 className="text-3xl font-bold">Naam Jap Shibir</h1>
            </div>
            <div className="flex items-center gap-4">
              {participants.length > 1 && (
                <div className="relative">
                  <button
                    onClick={() => setShowParticipantSelector(true)}
                    className="bg-white text-orange-600 px-6 py-2 rounded-full font-semibold flex items-center gap-2 hover:bg-orange-50 transition-all"
                  >
                    <User size={20} />
                    {selectedParticipant.name}
                    <ChevronDown size={16} />
                  </button>
                </div>
              )}
              {participants.length === 1 && (
                <div className="bg-white text-orange-600 px-6 py-2 rounded-full font-semibold flex items-center gap-2">
                  <User size={20} />
                  {selectedParticipant.name}
                </div>
              )}
              <div className="bg-white text-orange-600 px-4 py-2 rounded-full text-sm">
                || श्री राम जय राम जय जय राम ||
              </div>
              <button 
                onClick={handleResetToday}
                className="bg-orange-700 p-2 rounded-full hover:bg-orange-800 transition-all"
                title="Reset Today's JAP Count"
              >
                <RefreshCw size={20} />
              </button>
             
            </div>
          </div>
        </div>

        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-blue-50 border-2 border-blue-200 rounded-3xl p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="bg-blue-500 p-3 rounded-2xl">
                  <Target className="text-white" size={24} />
                </div>
                <span className="text-blue-600 font-semibold">Goal</span>
              </div>
              <p className="text-gray-600 text-sm mb-2">Jap Target</p>
              <p className="text-3xl font-bold text-gray-800">{formatNumber(userData.goal)}</p>
            </div>

            <div className="bg-red-50 border-2 border-red-200 rounded-3xl p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="bg-red-400 p-3 rounded-2xl">
                  <Clock className="text-white" size={24} />
                </div>
                <span className="text-red-600 font-semibold">Remaining</span>
              </div>
              <p className="text-gray-600 text-sm mb-2">Pending Target</p>
              <p className="text-3xl font-bold text-gray-800">{formatNumber(Math.max(0, pendingTarget))}</p>
            </div>

            <div className="bg-green-50 border-2 border-green-200 rounded-3xl p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="bg-green-500 p-3 rounded-2xl">
                  <span className="text-white text-2xl">✓</span>
                </div>
                <span className="text-green-600 font-semibold">Today</span>
              </div>
              <p className="text-gray-600 text-sm mb-2">Today's total contribution</p>
              <p className="text-3xl font-bold text-gray-800">{formatNumber(todayContribution)}</p>
            </div>

            <div className="bg-purple-50 border-2 border-purple-200 rounded-3xl p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="bg-purple-500 p-3 rounded-2xl">
                  <User className="text-white" size={24} />
                </div>
                <span className="text-purple-600 font-semibold">You</span>
              </div>
              <p className="text-gray-600 text-sm mb-2">My Contribution</p>
              <p className="text-3xl font-bold text-gray-800">{formatNumber(userData.totalContribution)}</p>
            </div>
          </div>

          {/* Date Selector */}
          <div className="bg-white rounded-3xl p-6 mb-6 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <Calendar className="text-blue-500" size={28} />
                <h2 className="text-2xl font-bold text-gray-800">Select Date</h2>
              </div>
              <span className="text-gray-500">{formatDateDisplay(selectedDate)}</span>
            </div>
            <input
              type="date"
              value={selectedDate}
              onChange={handleDateChange}
              max={new Date().toISOString().split('T')[0]}
              className="w-full border-2 border-gray-300 rounded-2xl px-6 py-4 text-lg focus:outline-none focus:border-orange-500"
            />
            <div className="flex justify-between mt-4 text-sm">
              <span className="text-pink-600 flex items-center gap-2">
                <span className="text-2xl">📍</span>
                Start: Dec 29, 2025
              </span>
              <span className="text-gray-600 flex items-center gap-2">
                <span className="text-2xl">🏁</span>
                End: Jan 1, 2026
              </span>
            </div>
          </div>

          {/* Time Slots */}
          <div className="bg-white rounded-3xl p-6 shadow-lg">
            <div className="flex items-center gap-3 mb-6">
              <Clock className="text-orange-500" size={28} />
              <h2 className="text-2xl font-bold text-gray-800">Time Slots</h2>
              <span className="bg-gray-200 text-gray-700 px-3 py-1 rounded-full text-sm">
                {timeSlots.length} slots
              </span>
            </div>

            <div className="space-y-4">
              {timeSlots.map((slot, index) => {
                const slotData = slotStatuses[index];
                const isCompleted = slotData?.completed;

                return (
                  <div
                    key={index}
                    className={`rounded-2xl p-4 border-2 transition-all cursor-pointer ${
                      isCompleted
                        ? 'bg-green-50 border-green-300'
                        : 'bg-white border-orange-300'
                    } ${expandedSlot === index && isCompleted ? 'border-green-500' : ''}`}
                    onClick={() => handleSlotClick(index)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div
                          className={`p-3 rounded-2xl ${
                            isCompleted ? 'bg-green-500' : 'bg-orange-500'
                          }`}
                        >
                          {isCompleted ? (
                            <span className="text-white text-xl">✓</span>
                          ) : (
                            <Clock className="text-white" size={24} />
                          )}
                        </div>
                        <div>
                          <p className="text-xl font-bold text-gray-800">{slot}</p>
                          <p className="text-sm text-gray-600">
                            {isCompleted ? '✓ Entry completed' : '• Ready for entry'}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span
                          className={`px-4 py-2 rounded-full font-semibold ${
                            isCompleted
                              ? 'bg-green-500 text-white'
                              : 'bg-orange-500 text-white'
                          }`}
                        >
                          {isCompleted ? 'DONE' : 'PENDING'}
                        </span>
                        <ChevronDown
                          size={24}
                          className={`text-gray-600 transition-transform ${
                            expandedSlot === index ? 'rotate-180' : ''
                          }`}
                        />
                      </div>
                    </div>
                    {isCompleted && expandedSlot === index && (
                      <div className="mt-3 pl-16">
                        <p className="text-green-700 font-semibold flex items-center gap-2">
                          <span className="text-xl">✓</span>
                          Entry recorded successfully - {formatNumber(slotData.count)} JAPs
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="w-full mt-8 bg-white border-2 border-gray-300 text-gray-700 py-4 rounded-2xl font-semibold text-lg hover:bg-gray-50 transition-all flex items-center justify-center gap-3"
          >
            <LogOut size={24} />
            Logout
          </button>
        </div>

        {/* Entry Modal */}
        {showEntryModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-3xl p-6 max-w-2xl w-full border-4 border-orange-300">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="bg-orange-500 p-3 rounded-2xl">
                    <Clock className="text-white" size={24} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-gray-800">{timeSlots[selectedSlot]}</h3>
                    <p className="text-gray-600">Ready for entry</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowEntryModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-full transition-all"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="mb-6">
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-2xl">📝</span>
                  <span className="font-semibold text-gray-800">Enter Jap Count for {timeSlots[selectedSlot]}</span>
                </div>
                <div className="relative">
                  <input
                    type="number"
                    value={japCountInput}
                    onChange={(e) => setJapCountInput(e.target.value)}
                    placeholder="e.g., 108, 216, 1008..."
                    className="w-full border-4 border-orange-300 rounded-2xl px-6 py-4 text-xl focus:outline-none focus:border-orange-500"
                    autoFocus
                  />
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 bg-blue-500 text-white px-3 py-1 rounded-lg text-sm font-semibold">
                    123
                  </div>
                </div>
                <p className="text-gray-500 text-sm mt-2 flex items-center gap-2">
                  <span>💡</span>
                  Tip: Enter the total number of Japs you completed during this time slot
                </p>
              </div>

              <div className="flex gap-4">
                <button
                  onClick={handleSubmitEntry}
                  className="flex-1 bg-gradient-to-r from-orange-300 to-orange-200 text-white py-4 rounded-2xl font-semibold text-lg hover:from-orange-400 hover:to-orange-300 transition-all flex items-center justify-center gap-2"
                >
                  <span className="text-xl">✓</span>
                  Submit Entry
                </button>
                <button
                  onClick={() => setShowEntryModal(false)}
                  className="px-8 py-4 bg-white border-2 border-gray-300 text-gray-700 rounded-2xl font-semibold text-lg hover:bg-gray-50 transition-all"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return null;
};

export default NaamJapTracker;