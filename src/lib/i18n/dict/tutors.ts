// The tutors dictionary on its own: the join form gets it as a prop, so it is not shipped with every page.
import type { Dict, Locale } from "../config";
import ar from "./tutors.ar.json";
import en from "./tutors.en.json";
import ru from "./tutors.ru.json";

export const tutorDict = (locale: Locale): Dict => ({ he: {}, ar, en, ru })[locale];
