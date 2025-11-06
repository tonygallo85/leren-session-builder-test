import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Check, AlertCircle, ChevronDown } from 'lucide-react';

// Mock data
const mockGroups = [
  { ID: 1, 'Group Code': 'BVEN.TOYO2502-SEBA', Schedule: 'WX / 7:00 - 9:00', Status: 'Active' },
  { ID: 2, 'Group Code': 'BINT.CENT2501-LINA', Schedule: 'MWF / 9:00 - 11:00', Status: 'Active' },
  { ID: 3, 'Group Code': 'BADV.NORT2503-CARL', Schedule: 'TX / 14:00 - 16:00', Status: 'Active' },
  { ID: 4, 'Group Code': 'BVEN.EAST2412-MARI', Schedule: 'S / 10:00 - 13:00', Status: 'Graduated' },
];

const mockPeriods = [
  { ID: 1, Name: 'Period 1', Year: 2025, Number: 1, StartDate: '2025-01-06', EndDate: '2025-02-28', Status: 'Finished' },
  { ID: 2, Name: 'Period 2', Year: 2025, Number: 2, StartDate: '2025-03-03', EndDate: '2025-04-25', Status: 'Active' },
  { ID: 3, Name: 'Period 3', Year: 2025, Number: 3, StartDate: '2025-04-28', EndDate: '2025-06-20', Status: 'Planned' },
  { ID: 4, Name: 'Period 4', Year: 2025, Number: 4, StartDate: '2025-06-23', EndDate: '2025-08-15', Status: 'Planned' },
];

const mockExistingSessions = [
  { GroupID: 1, PeriodID: 1 },
  { GroupID: 2, PeriodID: 1 },
];

const SessionsBuilder = () => {
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [selectedPeriod, setSelectedPeriod] = useState(null);
  const [sessionPreview, setSessionPreview] = useState([]);
  const [message, setMessage] = useState(null);
  const [isCreating, setIsCreating] = useState(false);

  const parseGroupCode = (code) => {
    const parts = code.split('.');
    if (parts.length >= 2) {
      const yearPeriod = parts[1].substring(4, 8);
      const year = 2000 + parseInt(yearPeriod.substring(0, 2));
      const period = parseInt(yearPeriod.substring(2, 4));
      return { year, period };
    }
    return null;
  };

  const parseSchedule = (schedule) => {
    const [daysStr, timesStr] = schedule.split(' / ');
    const [startTime, endTime] = timesStr.split(' - ');
    return { daysStr, startTime, endTime };
  };

  const getDayNames = (daysStr) => {
    const dayMap = { M: 'Monday', T: 'Tuesday', W: 'Wednesday', X: 'Thursday', F: 'Friday', S: 'Saturday' };
    const days = [];
    for (let char of daysStr) {
      if (dayMap[char]) days.push(dayMap[char]);
    }
    return days.join(', ');
  };

  const getAvailablePeriods = () => {
    if (!selectedGroup) return [];
    
    const groupInfo = parseGroupCode(selectedGroup['Group Code']);
    if (!groupInfo) return [];

    return mockPeriods.filter(period => {
      const isAfterStart = period.Year > groupInfo.year || 
        (period.Year === groupInfo.year && period.Number >= groupInfo.period);
      
      const hasExisting = mockExistingSessions.some(
        s => s.GroupID === selectedGroup.ID && s.PeriodID === period.ID
      );
      
      return isAfterStart && !hasExisting;
    });
  };

  useEffect(() => {
    if (!selectedGroup || !selectedPeriod) {
      setSessionPreview([]);
      return;
    }

    const { daysStr, startTime, endTime } = parseSchedule(selectedGroup.Schedule);
    const startDate = new Date(selectedPeriod.StartDate);
    const endDate = new Date(selectedPeriod.EndDate);
    
    const sessions = [];
    const dayIndices = {
      M: 1, T: 2, W: 3, X: 4, F: 5, S: 6
    };

    for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
      const dayOfWeek = d.getDay() === 0 ? 7 : d.getDay();
      
      for (let char of daysStr) {
        if (dayIndices[char] === dayOfWeek) {
          sessions.push({
            date: new Date(d),
            startTime,
            endTime
          });
        }
      }
    }

    setSessionPreview(sessions);
  }, [selectedGroup, selectedPeriod]);

  const handleCreateSessions = () => {
    setIsCreating(true);
    
    const hasDuplicate = mockExistingSessions.some(
      s => s.GroupID === selectedGroup.ID && s.PeriodID === selectedPeriod.ID
    );

    setTimeout(() => {
      if (hasDuplicate) {
        setMessage({
          type: 'warning',
          text: 'Sessions already exist for this group and period.'
        });
      } else {
        setMessage({
          type: 'success',
          text: `${sessionPreview.length} sessions created successfully!`
        });
        setSelectedGroup(null);
        setSelectedPeriod(null);
        setSessionPreview([]);
      }
      setIsCreating(false);
      
      setTimeout(() => setMessage(null), 3000);
    }, 1000);
  };

  const handleFocus = (e) => {
    e.target.style.borderColor = '#ffbf00';
  };

  const handleBlur = (e) => {
    e.target.style.borderColor = '#d1d5db';
  };

  const availableGroups = mockGroups.filter(g => g.Status !== 'Graduated');
  const availablePeriods = getAvailablePeriods();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="px-6 py-5 shadow-md" style={{ backgroundColor: '#ffbf00' }}>
        <h1 className="text-2xl font-semibold text-gray-900">Groups Assignments - Session Builder</h1>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          <div className="space-y-8">
            <div>
              <label className="block text-lg font-semibold text-gray-800 mb-3">
                1. Select Group
              </label>
              <div className="relative">
                <select
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none appearance-none bg-white text-gray-700"
                  value={selectedGroup?.ID || ''}
                  onChange={(e) => {
                    const group = availableGroups.find(g => g.ID === parseInt(e.target.value));
                    setSelectedGroup(group);
                    setSelectedPeriod(null);
                  }}
                  onFocus={handleFocus}
                  onBlur={handleBlur}
                >
                  <option value="">Type or select a group code (e.g., BVEN.TOYO2502-SEBA)</option>
                  {availableGroups.map(group => (
                    <option key={group.ID} value={group.ID}>
                      {group['Group Code']}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              </div>
            </div>

            {selectedGroup && (
              <div className="animate-fadeIn">
                <label className="block text-lg font-semibold text-gray-800 mb-3">
                  2. Select Academic Period
                </label>
                <div className="relative">
                  <select
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none appearance-none bg-white text-gray-700"
                    value={selectedPeriod?.ID || ''}
                    onChange={(e) => {
                      const period = availablePeriods.find(p => p.ID === parseInt(e.target.value));
                      setSelectedPeriod(period);
                    }}
                    onFocus={handleFocus}
                    onBlur={handleBlur}
                  >
                    <option value="">Select an available academic period</option>
                    {availablePeriods.map(period => (
                      <option key={period.ID} value={period.ID}>
                        {period.Name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                </div>
                {selectedPeriod && (
                  <p className="mt-2 text-sm text-gray-600">
                    Period: {selectedPeriod.Name} | {new Date(selectedPeriod.StartDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} - {new Date(selectedPeriod.EndDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </p>
                )}
              </div>
            )}

            {selectedGroup && (
              <div className="animate-fadeIn">
                <label className="block text-lg font-semibold text-gray-800 mb-3">
                  3. Group Schedule
                </label>
                <div className="bg-yellow-50 border-l-4 p-4 rounded" style={{ borderLeftColor: '#ffbf00' }}>
                  <p className="text-sm font-semibold text-gray-800 mb-1">This group meets on:</p>
                  <p className="text-sm text-gray-700">
                    {getDayNames(parseSchedule(selectedGroup.Schedule).daysStr)} from {parseSchedule(selectedGroup.Schedule).startTime} - {parseSchedule(selectedGroup.Schedule).endTime}
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-8">
            {selectedGroup && selectedPeriod && sessionPreview.length > 0 && (
              <div className="animate-fadeIn">
                <label className="block text-lg font-semibold text-gray-800 mb-3">
                  4. Preview Sessions ({sessionPreview.length} sessions will be created)
                </label>
                <div className="bg-white border-2 border-gray-200 rounded-lg overflow-hidden max-h-[calc(100vh-250px)] overflow-y-auto shadow-lg">
                  {sessionPreview.map((session, index) => (
                    <div
                      key={index}
                      className={`px-4 py-3 flex items-center justify-between border-b border-gray-100 last:border-b-0 ${
                        index % 2 === 0 ? 'bg-white' : 'bg-gray-50'
                      }`}
                    >
                      <div>
                        <p className="font-semibold text-gray-800 text-sm">
                          {session.date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                        </p>
                        <p className="text-xs text-gray-600 mt-1 flex items-center">
                          <Clock size={12} className="mr-1" />
                          {session.startTime} - {session.endTime}
                        </p>
                      </div>
                      <Calendar className="text-gray-400" size={24} style={{ color: '#ffbf00' }} />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="mt-8 space-y-4">
          {sessionPreview.length > 0 && (
            <div className="flex gap-4 animate-fadeIn">
              <button
                onClick={handleCreateSessions}
                disabled={isCreating}
                className="px-6 py-3 text-gray-900 font-semibold rounded-lg hover:opacity-90 disabled:bg-gray-400 disabled:cursor-not-allowed transition-all"
                style={{ backgroundColor: '#ffbf00' }}
              >
                {isCreating ? 'Creating...' : 'Create Sessions'}
              </button>
              <button
                onClick={() => {
                  setSelectedGroup(null);
                  setSelectedPeriod(null);
                  setSessionPreview([]);
                }}
                disabled={isCreating}
                className="px-6 py-3 bg-white font-semibold rounded-lg border-2 hover:bg-yellow-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                style={{ borderColor: '#ffbf00', color: '#ffbf00' }}
              >
                Cancel
              </button>
            </div>
          )}

          {message && (
            <div className={`p-4 rounded-lg border-2 flex items-center gap-3 animate-fadeIn ${
              message.type === 'success' 
                ? 'bg-green-50 border-green-500 text-green-800' 
                : 'bg-red-50 border-red-500 text-red-800'
            }`}>
              {message.type === 'success' ? (
                <Check size={20} className="flex-shrink-0" />
              ) : (
                <AlertCircle size={20} className="flex-shrink-0" />
              )}
              <p className="font-semibold">{message.text}</p>
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
      `}</style>
    </div>
  );
};

export default SessionsBuilder;