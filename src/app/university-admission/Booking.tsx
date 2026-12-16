import { T } from "@/components/T";
import styles from "./admissions.module.css";
const calendar =
  "https://calendar.google.com/calendar/appointments/schedules/AcZssZ3ckX3uRNAVr3qrCbJ4C8U4rSfHI1O1oDqPBfbMQh-swNRTZcVA9Iagu0s4xiFMLX1h8P5QrMVf";
export default function Booking() {
  return (
    <a
      href={calendar}
      target="_blank"
      rel="noopener noreferrer"
      className={styles.book}
    >
      <T
        en="Book a Session with Our University Counsellor"
        zh="预约升学顾问咨询"
      />
      <span aria-hidden>↗</span>
    </a>
  );
}
