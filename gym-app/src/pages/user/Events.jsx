import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, MapPin, Users, Clock, ChevronRight, CalendarPlus } from 'lucide-react';
import { GlassCard, GradientButton, Badge } from '../../components/ui/UIComponents';
import { eventService } from '../../services/firestore';
import { formatDate } from '../../utils/helpers';
import toast from 'react-hot-toast';

const FILTER_TABS = [
  { value: 'all', label: 'All' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'past', label: 'Past' },
];

function EventCard({ event, isPast, isRsvp, onRsvp }) {
  const eventDate = new Date(event.date);
  const attendeeCount = event.attendees?.length || 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`glass-card p-6 space-y-4 ${isPast ? 'opacity-75' : ''}`}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-semibold text-[var(--text-primary)] truncate">{event.title}</h3>
            {isPast ? (
              <Badge variant="warning">Past</Badge>
            ) : (
              <Badge variant="success">Upcoming</Badge>
            )}
          </div>
          {event.description && (
            <p className="text-sm text-[var(--text-secondary)] mt-1 line-clamp-2">{event.description}</p>
          )}
        </div>
        <div className="w-14 h-14 gradient-bg rounded-xl flex flex-col items-center justify-center shrink-0 ml-4">
          <span className="text-lg font-bold text-white leading-none">{eventDate.getDate()}</span>
          <span className="text-[10px] text-white/80 uppercase">{formatDate(eventDate, 'MMM')}</span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4 text-sm text-[var(--text-secondary)]">
        <div className="flex items-center gap-1.5">
          <Calendar className="h-4 w-4 text-primary-500" />
          <span>{formatDate(eventDate, 'MMM dd, yyyy')}</span>
        </div>
        {event.time && (
          <div className="flex items-center gap-1.5">
            <Clock className="h-4 w-4 text-primary-500" />
            <span>{event.time}</span>
          </div>
        )}
        {event.location && (
          <div className="flex items-center gap-1.5">
            <MapPin className="h-4 w-4 text-primary-500" />
            <span className="truncate max-w-[200px]">{event.location}</span>
          </div>
        )}
        <div className="flex items-center gap-1.5">
          <Users className="h-4 w-4 text-primary-500" />
          <span>{attendeeCount} attendee{attendeeCount !== 1 ? 's' : ''}</span>
        </div>
      </div>

      {!isPast && (
        <div className="pt-2 border-t border-[var(--border-color)]">
          <GradientButton
            variant={isRsvp ? 'secondary' : 'primary'}
            size="sm"
            onClick={() => onRsvp(event)}
            className={isRsvp ? 'w-full' : 'w-full'}
          >
            {isRsvp ? 'Cancel RSVP' : 'Join Event'}
          </GradientButton>
        </div>
      )}
    </motion.div>
  );
}

export default function Events() {
  const { currentUser } = useAuth();
  const { t } = useTranslation();
  const [events, setEvents] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = eventService.subscribeToEvents((data) => {
      setEvents(data);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const now = new Date();

  const upcomingEvents = events
    .filter((e) => new Date(e.date) >= now)
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  const pastEvents = events
    .filter((e) => new Date(e.date) < now)
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  const filteredEvents =
    filter === 'upcoming' ? upcomingEvents :
    filter === 'past' ? pastEvents :
    [...upcomingEvents, ...pastEvents];

  const handleRsvp = async (event) => {
    if (!currentUser) return;
    const uid = currentUser.uid;
    const attendees = event.attendees || [];
    const isCurrentlyRsvpd = attendees.includes(uid);

    try {
      const updatedAttendees = isCurrentlyRsvpd
        ? attendees.filter((id) => id !== uid)
        : [...attendees, uid];
      await eventService.updateEvent(event.id, { attendees: updatedAttendees });
      toast.success(isCurrentlyRsvpd ? 'RSVP cancelled' : 'RSVP confirmed!');
    } catch {
      toast.error('Failed to update RSVP');
    }
  };

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-[var(--text-primary)]">
            <CalendarPlus className="inline h-8 w-8 mr-2 text-primary-500" />
            {t('events', 'Events')}
          </h1>
          <p className="text-[var(--text-secondary)] mt-1">{t('eventsDesc', 'Browse and join upcoming gym events')}</p>
        </div>
      </motion.div>

      <div className="flex items-center gap-2">
        {FILTER_TABS.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setFilter(tab.value)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 ${
              filter === tab.value
                ? 'gradient-bg text-white'
                : 'bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="glass-card p-6 animate-pulse space-y-4">
              <div className="flex items-start justify-between">
                <div className="space-y-2 flex-1">
                  <div className="h-5 bg-[var(--border-color)] rounded w-1/2" />
                  <div className="h-3 bg-[var(--border-color)] rounded w-3/4" />
                </div>
                <div className="w-14 h-14 bg-[var(--border-color)] rounded-xl" />
              </div>
              <div className="flex gap-4">
                <div className="h-3 bg-[var(--border-color)] rounded w-20" />
                <div className="h-3 bg-[var(--border-color)] rounded w-16" />
              </div>
              <div className="h-9 bg-[var(--border-color)] rounded-xl" />
            </div>
          ))}
        </div>
      ) : filteredEvents.length === 0 ? (
        <GlassCard hover={false}>
          <div className="text-center py-12">
            <Calendar className="h-12 w-12 mx-auto text-[var(--text-secondary)] opacity-40" />
            <p className="mt-3 text-[var(--text-secondary)]">
              {filter === 'all' ? 'No events available yet.' :
               filter === 'upcoming' ? 'No upcoming events.' : 'No past events.'}
            </p>
          </div>
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <AnimatePresence>
            {filteredEvents.map((event) => {
              const isPast = new Date(event.date) < now;
              const isRsvp = event.attendees?.includes(currentUser?.uid);
              return (
                <EventCard
                  key={event.id}
                  event={event}
                  isPast={isPast}
                  isRsvp={isRsvp}
                  onRsvp={handleRsvp}
                />
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
