import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Avatar, Button, Card, Chip, Icon, Panel } from '../components/ui.jsx';
import { cancelBooking, toast, useStore } from '../state/store.js';
import { calendarUrl } from '../lib/calendar.js';
import { nextDateFor } from '../lib/calendar.js';
import Dialog from '../components/Dialog.jsx';

export default function BookingConfirmed() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { bookings } = useStore();
  const [confirmCancel, setConfirmCancel] = useState(false);
  const booking = bookings.find(b => b.id === id);

  if (!booking) {
    return (
      <div className="mx-auto max-w-2xl py-20 text-center">
        <p className="headline-small">That booking is no longer here.</p>
        <Button as={Link} to="/mentors" className="mt-6">
          Find a mentor
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5 lp-enter">
      <div className="flex flex-col items-center gap-3 pt-6 text-center">
        <span className="grid h-16 w-16 place-items-center rounded-full bg-green-container">
          <Icon name="check" size={34} className="text-green-dark" />
        </span>
        <h1 className="headline-medium">You are booked</h1>
        <p className="body-large text-on-surface-variant">
          {booking.mentorName} will see your roadmap before you meet, so you can start with the part
          you are stuck on.
        </p>
      </div>

      <Card className="flex flex-col gap-4 p-6">
        <div className="flex flex-wrap items-center gap-4">
          <Avatar initials={booking.mentorInitials} size={56} index={booking.avatarIndex} />
          <div className="min-w-0 flex-1">
            <p className="title-large">{booking.mentorName}</p>
            <p className="body-medium text-on-surface-variant">{booking.type} &middot; 30 minutes</p>
          </div>
          <Chip tone="positive" icon="event_available">
            Confirmed
          </Chip>
        </div>

        <div className="grid gap-3 border-t border-surface-highest pt-4 sm:grid-cols-2">
          <p className="flex items-center gap-2 body-medium">
            <Icon name="calendar_month" size={18} className="text-on-surface-variant" />
            {booking.day} {booking.learnerZone || ''}
          </p>
          <p className="flex items-center gap-2 body-medium">
            <Icon name="schedule" size={18} className="text-on-surface-variant" />
            {booking.time}
          </p>
          <p className="flex items-center gap-2 body-medium">
            <Icon name="videocam" size={18} className="text-on-surface-variant" />
            meet.google.com/{booking.meetCode}
          </p>
          <p className="flex items-center gap-2 body-medium">
            <Icon name={booking.shareContext ? 'visibility' : 'visibility_off'} size={18} className="text-on-surface-variant" />
            {booking.shareContext ? 'Roadmap shared' : 'Roadmap not shared'}
          </p>
        </div>

        {booking.focus && (
          <Panel tone="info">
            <p className="label-medium text-primary">What you asked to practice</p>
            <p className="body-medium mt-1 text-[#3c4043]">{booking.focus}</p>
          </Panel>
        )}

        {booking.shareContext ? (
          <Panel tone="positive" className="flex items-start gap-2.5">
            <Icon name="rocket_launch" size={18} className="mt-0.5 text-green-dark" />
            <p className="body-small text-[#3c4043]">
              Sharing: {booking.roadmapTitle} roadmap at {booking.roadmapPct}%, currently on{' '}
              <strong className="font-medium">{booking.module}</strong>. You can turn this off from
              the session any time before you meet.
            </p>
          </Panel>
        ) : (
          <Panel tone="warn" className="flex items-start gap-2.5">
            <Icon name="info" size={18} className="mt-0.5 text-[#b06000]" />
            <p className="body-small text-[#3c4043]">
              You chose not to share your roadmap, so this session starts cold.
            </p>
          </Panel>
        )}

        <div className="flex flex-wrap gap-3 pt-1">
          <Button
            as="a"
            href={calendarUrl({
              title: `${booking.type} with ${booking.mentorName} (Google Skills)`,
              isoDate: nextDateFor(booking.day),
              time: booking.time,
              meetCode: booking.meetCode,
              details: booking.focus
                ? `Focus: ${booking.focus}`
                : 'Booked through Google Skills Launchpad.',
            })}
            target="_blank"
            rel="noopener noreferrer"
            icon="calendar_add_on"
          >
            Add to Calendar
          </Button>
          <Button
            as="a"
            href={`https://meet.google.com/${booking.meetCode || ''}`}
            target="_blank"
            rel="noopener noreferrer"
            kind="outlined"
            icon="videocam"
          >
            Join Meet
          </Button>
          <Button kind="outlined" as={Link} to="/pod">
            See your pod
          </Button>
          <Button kind="danger" className="ml-auto" onClick={() => setConfirmCancel(true)}>
            Cancel booking
          </Button>
        </div>
      </Card>

      <p className="text-center body-small text-on-surface-variant">
        Prototype: no mentor is contacted. "Add to Calendar" does open a real
        pre-filled Google Calendar event.
      </p>

      <Dialog
        open={confirmCancel}
        onClose={() => setConfirmCancel(false)}
        title="Cancel this session?"
        description={`Your slot with ${booking.mentorName} on ${booking.day} will be released.`}
        footer={
          <>
            <Button kind="outlined" onClick={() => setConfirmCancel(false)}>
              Keep it
            </Button>
            <Button
              kind="danger"
              onClick={() => {
                cancelBooking(booking.id);
                toast('Booking cancelled.');
                navigate('/mentors');
              }}
            >
              Cancel session
            </Button>
          </>
        }
      />
    </div>
  );
}
