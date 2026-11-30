/** Calendar weeks for the real-reward limit (S3): weeks are Mon–Sun in device local time.
 * Day numbers count local midnights since the epoch, so two stamps on the same local date
 * share one number and the stored week survives a save-code round-trip. */

/** Monday's day number of the week containing `at` (a timestamp). */
export const weekStartDayNumber = (at: number): number => {
  const d = new Date(at);
  const weekday = (d.getDay() + 6) % 7; // Mon = 0 … Sun = 6
  const monday = new Date(d.getFullYear(), d.getMonth(), d.getDate() - weekday);
  return Math.floor(monday.getTime() / 86400000);
};

/** Days until next Monday, counting from today (Mon = 7 … Sun = 1). */
export const daysUntilNextWeek = (at: number): number => {
  const d = new Date(at);
  return 7 - ((d.getDay() + 6) % 7);
};
