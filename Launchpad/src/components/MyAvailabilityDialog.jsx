import Dialog from './Dialog.jsx';
import { Button, Panel } from './ui.jsx';
import AvailabilityEditor from './AvailabilityEditor.jsx';
import { setLearnerAvailability, setLearnerZone, toast, useStore } from '../state/store.js';
import { totalHours } from '../lib/availability.js';

// When a learner sets their own hours, the mentor list can be filtered down to
// people they can actually meet, across timezones.
export default function MyAvailabilityDialog({ open, onClose }) {
  const { learnerAvailability, learnerZone } = useStore();
  return (
    <Dialog
      open={open}
      onClose={onClose}
      width="max-w-3xl"
      title="When are you free?"
      description="Mentors can be filtered to the ones whose hours overlap yours. Timezones are handled for you."
      footer={
        <Button
          onClick={() => {
            onClose();
            toast(`Saved ${totalHours(learnerAvailability)} hours a week in ${learnerZone}.`);
          }}
        >
          Save
        </Button>
      }
    >
      <AvailabilityEditor
        windows={learnerAvailability}
        zoneId={learnerZone}
        onChange={setLearnerAvailability}
        onZoneChange={setLearnerZone}
      />
      <Panel tone="info" className="body-small text-[#3c4043]">
        This is only used to match you with mentors and pods. It is not shared as a calendar.
      </Panel>
    </Dialog>
  );
}
