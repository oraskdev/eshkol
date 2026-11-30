import { VacationCalendar } from "@/components/ui/VacationCalendar";

export const metadata = { title: "לוח חופשות" };

export default function WorldVacations() {
  return <VacationCalendar showSource={false} />;
}
