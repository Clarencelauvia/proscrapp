import { useState, useEffect, useRef } from "react";
import type { FormEvent } from "react";
import { FaCalendar, FaClock, FaPlus, FaEdit, FaTrash, FaChevronLeft, FaChevronRight, FaCalendarDay, FaBell, FaBellSlash, FaVolumeUp } from "react-icons/fa";
import { format, addMonths, subMonths, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isToday, startOfWeek, endOfWeek, addDays, isSameDay, isAfter, differenceInMinutes } from "date-fns";

// Define TypeScript interfaces
interface Event {
  id: number;
  title: string;
  date: Date;
  startTime: string;
  endTime: string;
  color: string;
  textColor: string;
  reminder: number; // Reminder minutes before event (0 = no reminder, 5 = 5 minutes before, etc.)
}

interface TimeSlot {
  hour: number;
  display: string;
  military: string;
}

interface EventFormData {
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  color: string;
  textColor: string;
  reminder: number;
}

interface AlarmNotification {
  id: number;
  eventId: number;
  title: string;
  message: string;
  time: Date;
  isRead: boolean;
}

const ProsAppTable = () => {
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [events, setEvents] = useState<Event[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [showEventModal, setShowEventModal] = useState<boolean>(false);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [formData, setFormData] = useState<EventFormData>({
    title: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    startTime: '09:00',
    endTime: '10:00',
    color: 'bg-indigo-100',
    textColor: 'text-indigo-700',
    reminder: 0 // Default: no reminder
  });
  const [alarmNotifications, setAlarmNotifications] = useState<AlarmNotification[]>([]);
  const [showAlarms, setShowAlarms] = useState<boolean>(false);
  const [isPlayingSound, setIsPlayingSound] = useState<boolean>(false);
  const [audio] = useState<HTMLAudioElement>(new Audio('/alarm-sound.mp3')); // You need to add an alarm sound file
  const alarmIntervalRef = useRef<number | null>(null);
  
  // Time slots from 6 AM to 10 PM
  const timeSlots: TimeSlot[] = Array.from({ length: 17 }, (_, i: number) => {
    const hour = i + 6;
    return {
      hour,
      display: hour <= 12 ? `${hour} AM` : `${hour - 12} PM`,
      military: hour.toString().padStart(2, '0') + ':00'
    };
  });

  // Days of the week
  const daysOfWeek: string[] = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Reminder options (minutes before event)
  const reminderOptions = [
    { value: 0, label: 'No reminder' },
    { value: 5, label: '5 minutes before' },
    { value: 10, label: '10 minutes before' },
    { value: 15, label: '15 minutes before' },
    { value: 30, label: '30 minutes before' },
    { value: 60, label: '1 hour before' },
    { value: 1440, label: '1 day before' }
  ];

  // Get current month days
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);
  
  const days = eachDayOfInterval({ start: startDate, end: endDate });

  // Sample events data with reminders
  const sampleEvents: Event[] = [
    { 
      id: 1, 
      title: 'Team Meeting', 
      date: new Date(), 
      startTime: '09:00', 
      endTime: '10:00', 
      color: 'bg-indigo-100', 
      textColor: 'text-indigo-700',
      reminder: 15 // 15 minutes before
    },
    { 
      id: 2, 
      title: 'Lunch Break', 
      date: new Date(), 
      startTime: '12:00', 
      endTime: '13:00', 
      color: 'bg-green-100', 
      textColor: 'text-green-700',
      reminder: 5 // 5 minutes before
    },
    { 
      id: 3, 
      title: 'Project Review', 
      date: new Date(new Date().setDate(new Date().getDate() + 1)), 
      startTime: '14:00', 
      endTime: '15:30', 
      color: 'bg-purple-100', 
      textColor: 'text-purple-700',
      reminder: 30 // 30 minutes before
    },
  ];

  useEffect(() => {
    // In a real app, fetch events from API
    setEvents(sampleEvents);
    
    // Load notifications from localStorage
    const savedNotifications = localStorage.getItem('alarmNotifications');
    if (savedNotifications) {
      const parsed = JSON.parse(savedNotifications);
      // Convert date strings back to Date objects
      const notificationsWithDates = parsed.map((n: any) => ({
        ...n,
        time: new Date(n.time)
      }));
      setAlarmNotifications(notificationsWithDates);
    }
  }, []);

  useEffect(() => {
    // Save notifications to localStorage
    localStorage.setItem('alarmNotifications', JSON.stringify(alarmNotifications));
  }, [alarmNotifications]);

  useEffect(() => {
    // Setup alarm checking interval
    alarmIntervalRef.current = window.setInterval(checkAlarms, 60000); // Check every minute
    
    return () => {
      if (alarmIntervalRef.current) {
        clearInterval(alarmIntervalRef.current);
      }
    };
  }, [events]);

  const checkAlarms = () => {
    const now = new Date();
    const newNotifications: AlarmNotification[] = [];
    
    events.forEach(event => {
      if (event.reminder && event.reminder > 0) {
        const eventDateTime = new Date(event.date);
        const [hours, minutes] = event.startTime.split(':').map(Number);
        eventDateTime.setHours(hours, minutes, 0, 0);
        
        const reminderTime = new Date(eventDateTime.getTime() - event.reminder * 60000);
        
        // Check if reminder time is within the last minute
        const timeDiff = differenceInMinutes(now, reminderTime);
        if (timeDiff >= 0 && timeDiff < 1) {
          // Check if notification already exists
          const existingNotification = alarmNotifications.find(
            n => n.eventId === event.id && isSameDay(n.time, reminderTime)
          );
          
          if (!existingNotification) {
            newNotifications.push({
              id: Date.now(),
              eventId: event.id,
              title: 'Event Reminder',
              message: `${event.title} starts in ${event.reminder} minute${event.reminder === 1 ? '' : 's'}`,
              time: new Date(),
              isRead: false
            });
          }
        }
      }
    });
    
    if (newNotifications.length > 0) {
      setAlarmNotifications(prev => [...prev, ...newNotifications]);
      triggerAlarmSound();
    }
  };

  const triggerAlarmSound = () => {
    if (!isPlayingSound) {
      setIsPlayingSound(true);
      audio.loop = true;
      audio.play().catch(e => console.log('Audio play failed:', e));
    }
  };

  const stopAlarmSound = () => {
    setIsPlayingSound(false);
    audio.pause();
    audio.currentTime = 0;
  };

  useEffect(() => {
    // Update form data when editingEvent changes
    if (editingEvent && editingEvent.id !== 0) {
      setFormData({
        title: editingEvent.title,
        date: format(new Date(editingEvent.date), 'yyyy-MM-dd'),
        startTime: editingEvent.startTime,
        endTime: editingEvent.endTime,
        color: editingEvent.color,
        textColor: editingEvent.textColor,
        reminder: editingEvent.reminder
      });
    } else if (editingEvent && editingEvent.id === 0) {
      // New event from time slot click
      setFormData({
        title: '',
        date: format(new Date(editingEvent.date), 'yyyy-MM-dd'),
        startTime: editingEvent.startTime,
        endTime: editingEvent.endTime,
        color: 'bg-indigo-100',
        textColor: 'text-indigo-700',
        reminder: 0
      });
    }
  }, [editingEvent]);

  const getEventsForDate = (date: Date): Event[] => {
    return events.filter(event => isSameDay(new Date(event.date), date));
  };

  const getEventsForDayAndHour = (date: Date, hour: number): Event[] => {
    return events.filter(event => {
      const eventDate = new Date(event.date);
      const startHour = parseInt(event.startTime.split(':')[0]);
      const endHour = parseInt(event.endTime.split(':')[0]);
      
      return isSameDay(eventDate, date) && 
             startHour <= hour &&
             endHour > hour;
    });
  };

  const handlePrevMonth = (): void => {
    setCurrentDate(subMonths(currentDate, 1));
  };

  const handleNextMonth = (): void => {
    setCurrentDate(addMonths(currentDate, 1));
  };

  const handleAddEvent = (): void => {
    setEditingEvent(null);
    setFormData({
      title: '',
      date: format(selectedDate, 'yyyy-MM-dd'),
      startTime: '09:00',
      endTime: '10:00',
      color: 'bg-indigo-100',
      textColor: 'text-indigo-700',
      reminder: 0
    });
    setShowEventModal(true);
  };

  const handleDeleteEvent = (eventId: number): void => {
    setEvents(events.filter(event => event.id !== eventId));
    // Also remove related notifications
    setAlarmNotifications(prev => prev.filter(notification => notification.eventId !== eventId));
  };

  const handleTodayClick = (): void => {
    const today = new Date();
    setCurrentDate(today);
    setSelectedDate(today);
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    
    if (!formData.title.trim()) {
      alert('Please enter an event title');
      return;
    }

    const newEvent: Event = {
      id: editingEvent && editingEvent.id !== 0 ? editingEvent.id : Date.now(),
      title: formData.title,
      date: new Date(formData.date),
      startTime: formData.startTime,
      endTime: formData.endTime,
      color: formData.color,
      textColor: formData.textColor,
      reminder: formData.reminder
    };

    if (editingEvent && editingEvent.id !== 0) {
      // Update existing event
      setEvents(events.map(event => event.id === editingEvent.id ? newEvent : event));
    } else {
      // Add new event
      setEvents([...events, newEvent]);
    }

    // Reset form and close modal
    setFormData({
      title: '',
      date: format(new Date(), 'yyyy-MM-dd'),
      startTime: '09:00',
      endTime: '10:00',
      color: 'bg-indigo-100',
      textColor: 'text-indigo-700',
      reminder: 0
    });
    setShowEventModal(false);
    setEditingEvent(null);
  };

  const handleFormChange = (field: keyof EventFormData, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleColorSelect = (color: string, textColor: string) => {
    setFormData(prev => ({
      ...prev,
      color,
      textColor
    }));
  };

  const markNotificationAsRead = (notificationId: number) => {
    setAlarmNotifications(prev =>
      prev.map(notification =>
        notification.id === notificationId
          ? { ...notification, isRead: true }
          : notification
      )
    );
    stopAlarmSound();
  };

  const dismissAllNotifications = () => {
    setAlarmNotifications(prev =>
      prev.map(notification => ({ ...notification, isRead: true }))
    );
    stopAlarmSound();
  };

  const deleteNotification = (notificationId: number) => {
    setAlarmNotifications(prev =>
      prev.filter(notification => notification.id !== notificationId)
    );
  };

  const getUpcomingAlarms = () => {
    const now = new Date();
    return events
      .filter(event => event.reminder > 0)
      .map(event => {
        const eventDateTime = new Date(event.date);
        const [hours, minutes] = event.startTime.split(':').map(Number);
        eventDateTime.setHours(hours, minutes, 0, 0);
        
        const reminderTime = new Date(eventDateTime.getTime() - event.reminder * 60000);
        
        return {
          event,
          reminderTime,
          isPast: isAfter(now, reminderTime)
        };
      })
      .sort((a, b) => a.reminderTime.getTime() - b.reminderTime.getTime());
  };

  const unreadNotificationsCount = alarmNotifications.filter(n => !n.isRead).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-sky-50 p-4 md:p-6">
      {/* Alarm Sound Playing Indicator */}
      {isPlayingSound && (
        <div className="fixed top-4 right-4 z-50 bg-red-500 text-white px-4 py-2 rounded-lg shadow-lg animate-pulse flex items-center space-x-2">
          <FaVolumeUp />
          <span>Alarm is ringing!</span>
          <button
            onClick={stopAlarmSound}
            className="ml-2 bg-white text-red-500 px-2 py-1 rounded text-sm hover:bg-red-50"
          >
            Stop Sound
          </button>
        </div>
      )}
      
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                Proscrapp
              </h1>
              <p className="text-slate-600 mt-2">
                Organize your schedule for {format(currentDate, 'MMMM yyyy')}
              </p>
            </div>
            
            <div className="flex items-center space-x-4 mt-4 md:mt-0">
              {/* Alarm Bell Button */}
              <div className="relative">
                <button
                  onClick={() => setShowAlarms(!showAlarms)}
                  className={`p-3 rounded-xl ${showAlarms ? 'bg-indigo-100 text-indigo-600' : 'bg-white text-slate-600'} border border-indigo-200 hover:bg-indigo-50 transition-all duration-300 relative`}
                >
                  <FaBell size={20} />
                  {unreadNotificationsCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                      {unreadNotificationsCount}
                    </span>
                  )}
                </button>
                
                {/* Alarm Notifications Dropdown */}
                {showAlarms && (
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-2xl border border-slate-200 z-50">
                    <div className="p-4 border-b border-slate-200">
                      <div className="flex justify-between items-center">
                        <h3 className="font-bold text-slate-800">Alarms & Reminders</h3>
                        {alarmNotifications.length > 0 && (
                          <button
                            onClick={dismissAllNotifications}
                            className="text-sm text-indigo-600 hover:text-indigo-800"
                          >
                            Dismiss All
                          </button>
                        )}
                      </div>
                    </div>
                    
                    <div className="max-h-96 overflow-y-auto">
                      {alarmNotifications.length === 0 ? (
                        <div className="p-6 text-center text-slate-500">
                          <FaBellSlash className="mx-auto mb-2 text-slate-400" size={24} />
                          <p>No alarms or notifications</p>
                        </div>
                      ) : (
                        <div className="divide-y divide-slate-100">
                          {alarmNotifications.map(notification => (
                            <div
                              key={notification.id}
                              className={`p-4 ${notification.isRead ? 'bg-white' : 'bg-indigo-50'} hover:bg-slate-50 transition-colors`}
                            >
                              <div className="flex justify-between items-start">
                                <div className="flex-1">
                                  <div className="flex items-center space-x-2 mb-1">
                                    <FaBell className={`${notification.isRead ? 'text-slate-400' : 'text-indigo-500'}`} />
                                    <h4 className="font-semibold text-slate-800">{notification.title}</h4>
                                  </div>
                                  <p className="text-sm text-slate-600 mb-1">{notification.message}</p>
                                  <p className="text-xs text-slate-500">
                                    {format(notification.time, 'hh:mm a')}
                                  </p>
                                </div>
                                <div className="flex space-x-1">
                                  {!notification.isRead && (
                                    <button
                                      onClick={() => markNotificationAsRead(notification.id)}
                                      className="text-xs text-indigo-600 hover:text-indigo-800"
                                    >
                                      Mark read
                                    </button>
                                  )}
                                  <button
                                    onClick={() => deleteNotification(notification.id)}
                                    className="text-xs text-red-500 hover:text-red-700 ml-2"
                                  >
                                    Delete
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
              
              <button
                onClick={handleAddEvent}
                className="flex items-center bg-gradient-to-r from-indigo-500 to-indigo-600 text-white px-4 py-2 rounded-xl hover:from-indigo-600 hover:to-indigo-700 transition-all duration-300 shadow-md hover:shadow-lg"
              >
                <FaPlus className="mr-2" />
                Add Event
              </button>
              
              <button 
                onClick={handleTodayClick}
                className="flex items-center bg-white border border-indigo-200 text-indigo-600 px-4 py-2 rounded-xl hover:bg-indigo-50 transition-all duration-300"
              >
                <FaCalendarDay className="mr-2" />
                Today
              </button>
            </div>
          </div>

          {/* Month Navigation */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6 mb-6 border border-white/40">
            <div className="flex items-center justify-between mb-6">
              <button
                onClick={handlePrevMonth}
                className="p-2 rounded-lg hover:bg-indigo-50 text-indigo-600 transition-colors"
              >
                <FaChevronLeft />
              </button>
              
              <div className="text-center">
                <h2 className="text-2xl font-bold text-slate-800">
                  {format(currentDate, 'MMMM yyyy')}
                </h2>
                <p className="text-slate-600 text-sm mt-1">
                  Current week: {format(startOfWeek(new Date()), 'MMM dd')} - {format(endOfWeek(new Date()), 'MMM dd')}
                </p>
              </div>
              
              <button
                onClick={handleNextMonth}
                className="p-2 rounded-lg hover:bg-indigo-50 text-indigo-600 transition-colors"
              >
                <FaChevronRight />
              </button>
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-2 mb-2">
              {daysOfWeek.map((day: string, index: number) => (
                <div key={day} className="text-center p-3">
                  <div className={`font-semibold ${index === 0 ? 'text-red-500' : index === 6 ? 'text-blue-500' : 'text-slate-700'}`}>
                    {day}
                  </div>
                </div>
              ))}
            </div>
            
            <div className="grid grid-cols-7 gap-2">
              {days.map((day: Date, index: number) => {
                const dayEvents = getEventsForDate(day);
                const isCurrentMonth = isSameMonth(day, currentDate);
                const isTodayDate = isToday(day);
                const isSelected = isSameDay(day, selectedDate);
                
                return (
                  <div
                    key={index}
                    onClick={() => setSelectedDate(day)}
                    className={`
                      min-h-24 p-2 rounded-xl border-2 transition-all duration-300 cursor-pointer
                      ${isCurrentMonth ? 'bg-white' : 'bg-slate-50'}
                      ${isTodayDate ? 'border-indigo-400 bg-indigo-50' : 'border-slate-200'}
                      ${isSelected ? 'ring-2 ring-indigo-300 border-indigo-300' : ''}
                      hover:border-indigo-300 hover:shadow-md
                    `}
                  >
                    <div className="flex justify-between items-center mb-1">
                      <span className={`
                        font-semibold text-lg
                        ${isTodayDate ? 'bg-indigo-500 text-white w-8 h-8 flex items-center justify-center rounded-full' : ''}
                        ${!isCurrentMonth ? 'text-slate-400' : 'text-slate-700'}
                      `}>
                        {format(day, 'd')}
                      </span>
                      {dayEvents.length > 0 && (
                        <span className="text-xs bg-indigo-100 text-indigo-600 px-2 py-1 rounded-full">
                          {dayEvents.length}
                        </span>
                      )}
                    </div>
                    
                    {/* Events for the day */}
                    <div className="space-y-1">
                      {dayEvents.slice(0, 2).map((event: Event) => (
                        <div
                          key={event.id}
                          className={`text-xs p-1 rounded ${event.color} ${event.textColor} truncate flex justify-between items-center`}
                        >
                          <span>{event.title}</span>
                          {event.reminder > 0 && (
                            <FaBell className="text-xs ml-1" />
                          )}
                        </div>
                      ))}
                      {dayEvents.length > 2 && (
                        <div className="text-xs text-slate-500 text-center">
                          +{dayEvents.length - 2} more
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Weekly Timetable */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6 border border-white/40">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-slate-800 flex items-center">
              <FaClock className="mr-2 text-indigo-500" />
              Weekly Schedule: {format(selectedDate, 'EEEE, MMMM dd, yyyy')}
            </h2>
            <p className="text-slate-600 text-sm mt-1">
              Click on a time slot to add an event
            </p>
          </div>

          {/* Timetable Grid */}
          <div className="overflow-x-auto">
            <div className="grid grid-cols-8 gap-2 min-w-[800px]">
              {/* Time column */}
              <div className="col-span-1">
                <div className="h-12"></div>
                {timeSlots.map((timeSlot: TimeSlot) => (
                  <div key={timeSlot.hour} className="h-16 border-b border-slate-200 flex items-center justify-end pr-3">
                    <span className="text-sm text-slate-600 font-medium">
                      {timeSlot.display}
                    </span>
                  </div>
                ))}
              </div>

              {/* Days columns */}
              {Array.from({ length: 7 }).map((_, dayIndex: number) => {
                const day = addDays(startOfWeek(selectedDate), dayIndex);
                return (
                  <div key={dayIndex} className="col-span-1">
                    {/* Day header */}
                    <div className={`
                      h-12 rounded-xl mb-2 flex flex-col items-center justify-center
                      ${isToday(day) ? 'bg-indigo-500 text-white' : 'bg-indigo-50 text-slate-700'}
                    `}>
                      <div className="font-semibold">{daysOfWeek[dayIndex]}</div>
                      <div className="text-sm">{format(day, 'dd')}</div>
                    </div>

                    {/* Time slots */}
                    {timeSlots.map((timeSlot: TimeSlot) => {
                      const slotEvents = getEventsForDayAndHour(day, timeSlot.hour);
                      return (
                        <div
                          key={`${dayIndex}-${timeSlot.hour}`}
                          className="h-16 border border-slate-200 rounded-lg mb-2 p-1 cursor-pointer hover:bg-indigo-50 transition-colors relative group"
                          onClick={() => {
                            setEditingEvent({
                              id: 0,
                              title: '',
                              date: day,
                              startTime: timeSlot.military,
                              endTime: `${(timeSlot.hour + 1).toString().padStart(2, '0')}:00`,
                              color: 'bg-indigo-100',
                              textColor: 'text-indigo-700',
                              reminder: 0
                            });
                            setShowEventModal(true);
                          }}
                        >
                          {slotEvents.map((event: Event) => {
                            const startMinutes = parseInt(event.startTime.split(':')[1]) || 0;
                            const endMinutes = parseInt(event.endTime.split(':')[1]) || 0;
                            const startHour = parseInt(event.startTime.split(':')[0]);
                            const endHour = parseInt(event.endTime.split(':')[0]);
                            
                            const startTotalMinutes = startHour * 60 + startMinutes;
                            const endTotalMinutes = endHour * 60 + endMinutes;
                            const durationMinutes = endTotalMinutes - startTotalMinutes;
                            
                            const topPercentage = (startMinutes / 60) * 100;
                            const heightPercentage = (durationMinutes / 60) * 100;
                            
                            return (
                              <div
                                key={event.id}
                                className={`absolute left-0 right-0 ${event.color} ${event.textColor} text-xs p-1 rounded border-l-4 border-current overflow-hidden truncate`}
                                style={{
                                  top: `${topPercentage}%`,
                                  height: `${heightPercentage}%`
                                }}
                              >
                                <div className="flex justify-between">
                                  <span className="font-medium">{event.title}</span>
                                  <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                    {event.reminder > 0 && (
                                      <FaBell className="text-xs" title={`Reminder: ${event.reminder} minutes before`} />
                                    )}
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setEditingEvent(event);
                                        setShowEventModal(true);
                                      }}
                                      className="hover:text-indigo-800"
                                    >
                                      <FaEdit size={10} />
                                    </button>
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleDeleteEvent(event.id);
                                      }}
                                      className="hover:text-red-600"
                                    >
                                      <FaTrash size={10} />
                                    </button>
                                  </div>
                                </div>
                                <div className="text-xs opacity-75">
                                  {event.startTime} - {event.endTime}
                                  {event.reminder > 0 && (
                                    <span className="ml-2 text-xs">⏰ {event.reminder}m before</span>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                          
                          {slotEvents.length === 0 && (
                            <div className="text-slate-400 text-xs opacity-0 group-hover:opacity-100 transition-opacity h-full flex items-center justify-center">
                              Click to add event
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Upcoming Events Sidebar */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6 border border-white/40 mb-6">
              <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
                <FaBell className="mr-2 text-indigo-500" />
                Upcoming Events This Week
              </h3>
              <div className="space-y-3">
                {events
                  .filter((event: Event) => {
                    const eventDate = new Date(event.date);
                    const weekStart = startOfWeek(new Date());
                    const weekEnd = endOfWeek(new Date());
                    return eventDate >= weekStart && eventDate <= weekEnd;
                  })
                  .sort((a: Event, b: Event) => new Date(a.date).getTime() - new Date(b.date).getTime())
                  .map((event: Event) => (
                    <div key={event.id} className={`p-4 rounded-xl ${event.color} border-l-4 ${event.textColor.replace('text-', 'border-')}`}>
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center">
                            <h4 className="font-bold text-slate-800">{event.title}</h4>
                            {event.reminder > 0 && (
                              <FaBell className="ml-2 text-xs text-indigo-600" title={`Reminder set for ${event.reminder} minutes before`} />
                            )}
                          </div>
                          <div className="flex items-center text-sm text-slate-600 mt-1">
                            <FaCalendar className="mr-2" />
                            {format(new Date(event.date), 'EEEE, MMMM dd')}
                          </div>
                          <div className="flex items-center text-sm text-slate-600 mt-1">
                            <FaClock className="mr-2" />
                            {event.startTime} - {event.endTime}
                            {event.reminder > 0 && (
                              <span className="ml-3 text-xs bg-indigo-100 text-indigo-600 px-2 py-1 rounded-full">
                                ⏰ {event.reminder}m before
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => {
                              setEditingEvent(event);
                              setShowEventModal(true);
                            }}
                            className="text-indigo-600 hover:text-indigo-800"
                          >
                            <FaEdit />
                          </button>
                          <button
                            onClick={() => handleDeleteEvent(event.id)}
                            className="text-red-500 hover:text-red-700"
                          >
                            <FaTrash />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
            
            {/* Upcoming Alarms */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6 border border-white/40">
              <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
                <FaBell className="mr-2 text-yellow-500" />
                Scheduled Alarms
              </h3>
              <div className="space-y-3">
                {getUpcomingAlarms().length === 0 ? (
                  <p className="text-slate-500 text-center py-4">No alarms scheduled</p>
                ) : (
                  getUpcomingAlarms().map(({ event, reminderTime, isPast }) => (
                    <div key={event.id} className={`p-3 rounded-lg ${isPast ? 'bg-slate-100' : 'bg-yellow-50'} border-l-4 ${isPast ? 'border-slate-400' : 'border-yellow-400'}`}>
                      <div className="flex justify-between items-center">
                        <div>
                          <h4 className="font-semibold text-slate-800">{event.title}</h4>
                          <p className="text-sm text-slate-600">
                            Reminder at {format(reminderTime, 'hh:mm a')} • 
                            Event at {event.startTime} ({event.reminder} minutes before)
                          </p>
                        </div>
                        <span className={`text-xs px-2 py-1 rounded-full ${isPast ? 'bg-slate-200 text-slate-600' : 'bg-yellow-100 text-yellow-700'}`}>
                          {isPast ? 'Past' : 'Upcoming'}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Statistics & Quick Actions */}
          <div className="space-y-6">
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6 border border-white/40">
              <h3 className="text-lg font-bold text-slate-800 mb-4">Month Overview</h3>
              <div className="space-y-4">
                <div className="p-4 bg-indigo-50 rounded-xl">
                  <div className="text-2xl font-bold text-indigo-600">{events.length}</div>
                  <div className="text-sm text-slate-600">Total Events</div>
                </div>
                <div className="p-4 bg-green-50 rounded-xl">
                  <div className="text-2xl font-bold text-green-600">
                    {events.filter((e: Event) => new Date(e.date) >= new Date()).length}
                  </div>
                  <div className="text-sm text-slate-600">Upcoming Events</div>
                </div>
                <div className="p-4 bg-purple-50 rounded-xl">
                  <div className="text-2xl font-bold text-purple-600">
                    {events.filter((e: Event) => e.reminder > 0).length}
                  </div>
                  <div className="text-sm text-slate-600">Events with Alarms</div>
                </div>
              </div>
            </div>

            {/* Quick Alarm Actions */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6 border border-white/40">
              <h3 className="text-lg font-bold text-slate-800 mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <button
                  onClick={() => {
                    // Test alarm sound
                    triggerAlarmSound();
                    setTimeout(stopAlarmSound, 3000);
                  }}
                  className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 text-white px-4 py-3 rounded-xl hover:from-yellow-600 hover:to-yellow-700 transition-all duration-300 flex items-center justify-center"
                >
                  <FaVolumeUp className="mr-2" />
                  Test Alarm Sound
                </button>
                <button
                  onClick={() => {
                    const eventDateTime = new Date();
                    eventDateTime.setMinutes(eventDateTime.getMinutes() + 5); // 5 minutes from now
                    
                    setEditingEvent({
                      id: 0,
                      title: 'Quick Reminder',
                      date: eventDateTime,
                      startTime: format(eventDateTime, 'HH:mm'),
                      endTime: format(new Date(eventDateTime.getTime() + 30 * 60000), 'HH:mm'),
                      color: 'bg-blue-100',
                      textColor: 'text-blue-700',
                      reminder: 2 // 2 minutes before
                    });
                    setShowEventModal(true);
                  }}
                  className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white px-4 py-3 rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-300 flex items-center justify-center"
                >
                  <FaPlus className="mr-2" />
                  Add Quick Reminder
                </button>
                <button
                  onClick={dismissAllNotifications}
                  className="w-full bg-gradient-to-r from-slate-500 to-slate-600 text-white px-4 py-3 rounded-xl hover:from-slate-600 hover:to-slate-700 transition-all duration-300 flex items-center justify-center"
                >
                  <FaBellSlash className="mr-2" />
                  Dismiss All Alarms
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Event Modal */}
      {showEventModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md">
            <h3 className="text-xl font-bold text-slate-800 mb-4">
              {editingEvent?.id ? 'Edit Event' : 'Add New Event'}
            </h3>
            
            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Event Title
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => handleFormChange('title', e.target.value)}
                  className="w-full px-4 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  placeholder="Enter event title"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Date
                </label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => handleFormChange('date', e.target.value)}
                  className="w-full px-4 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  required
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Start Time
                  </label>
                  <input
                    type="time"
                    value={formData.startTime}
                    onChange={(e) => handleFormChange('startTime', e.target.value)}
                    className="w-full px-4 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    End Time
                  </label>
                  <input
                    type="time"
                    value={formData.endTime}
                    onChange={(e) => handleFormChange('endTime', e.target.value)}
                    className="w-full px-4 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                    required
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Reminder Alarm
                </label>
                <div className="flex items-center space-x-2 mb-2">
                  <FaBell className="text-indigo-500" />
                  <select
                    value={formData.reminder}
                    onChange={(e) => handleFormChange('reminder', parseInt(e.target.value))}
                    className="w-full px-4 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  >
                    {reminderOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
                <p className="text-xs text-slate-500">
                  {formData.reminder > 0 
                    ? `Alarm will ring ${formData.reminder} minute${formData.reminder === 1 ? '' : 's'} before the event starts`
                    : 'No alarm will be set for this event'}
                </p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Color Theme
                </label>
                <div className="flex space-x-2">
                  {[
                    { color: 'bg-indigo-100', text: 'text-indigo-700', label: 'Indigo' },
                    { color: 'bg-green-100', text: 'text-green-700', label: 'Green' },
                    { color: 'bg-purple-100', text: 'text-purple-700', label: 'Purple' },
                    { color: 'bg-blue-100', text: 'text-blue-700', label: 'Blue' },
                    { color: 'bg-pink-100', text: 'text-pink-700', label: 'Pink' },
                  ].map((theme) => (
                    <button
                      key={theme.label}
                      type="button"
                      onClick={() => handleColorSelect(theme.color, theme.text)}
                      className={`w-8 h-8 rounded-full ${theme.color} border-2 ${formData.color === theme.color ? 'border-indigo-500 scale-110' : 'border-slate-300'} hover:scale-110 transition-transform`}
                      title={theme.label}
                    />
                  ))}
                </div>
              </div>
              
              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowEventModal(false);
                    setEditingEvent(null);
                    setFormData({
                      title: '',
                      date: format(new Date(), 'yyyy-MM-dd'),
                      startTime: '09:00',
                      endTime: '10:00',
                      color: 'bg-indigo-100',
                      textColor: 'text-indigo-700',
                      reminder: 0
                    });
                  }}
                  className="px-4 py-2 text-slate-600 hover:text-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-gradient-to-r from-indigo-500 to-indigo-600 text-white rounded-xl hover:from-indigo-600 hover:to-indigo-700 transition-all duration-300"
                >
                  {editingEvent?.id ? 'Update Event' : 'Add Event'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProsAppTable;