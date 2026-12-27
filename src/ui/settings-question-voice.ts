// In the settings of the grade-1 child, once there is maths to play: whether questions are read
// aloud, and a button that lets a parent hear the voice of this device or learn what is missing.
import './settings-question-voice.css';
import { anyGrade1StageReady } from '../grade1/grade1-readiness';
import { defineStrings } from '../i18n/i18n';
import { grade1MathsAllowed } from '../learning/grade1-maths-access';
import { appSettings } from '../store/app-settings';
import { activeLearner } from './active-learner';
import { byId, icon } from './icons';
import { questionVoice } from './kit/question-voice';

const tv = defineStrings('settingsQuestionVoice', {
  vi: {
    readAloud: 'Đọc câu hỏi thành tiếng',
    tryVoice: 'Nghe thử giọng đọc',
    trial: 'Chào bạn, mình sẽ đọc câu hỏi cho bạn nghe nhé.',
    noVoice:
      'Máy này chưa có giọng đọc tiếng Việt. Trên iPad, bạn vào Cài đặt › Trợ năng › Đọc & Nói (máy cũ: Nội dung được đọc) › Giọng nói để tải về, rồi mở lại trò chơi nhé.',
    soundOff: 'Âm thanh đang tắt. Bạn bật “Hiệu ứng âm thanh” rồi thử lại nhé.',
    notStarted: 'Giọng đọc chưa lên tiếng. Bạn đóng hẳn trò chơi, mở lại rồi thử lần nữa nhé.',
  },
  en: {
    readAloud: 'Read questions aloud',
    tryVoice: 'Try the voice',
    trial: 'Hello, I will read the questions to you.',
    noVoice:
      'This device has no English voice yet. On an iPad, go to Settings › Accessibility › Read & Speak (older: Spoken Content) › Voices to download one, then open the game again.',
    soundOff: 'The sound is off. Switch on “Sound effects” and try again.',
    notStarted:
      'The voice did not start. Close the game completely, open it again and try once more.',
  },
});

/** An iPad that does not let the page speak keeps silent about it. */
const SILENT_AFTER_MS = 3500;

const isShown = (): boolean => grade1MathsAllowed(activeLearner()) && anyGrade1StageReady();

/** Empty for every child without grade-1 maths. */
export function questionVoiceSettingsHtml(): string {
  if (!isShown()) return '';
  const label = tv('readAloud');
  return `<div class="settings-row settings-question-voice"><span>${label}</span><button id="try-voice" class="secondary">${icon('sound')} ${tv('tryVoice')}</button><button id="toggle-read-aloud" class="switch" role="switch" aria-checked="${appSettings.get().readAloud}" aria-label="${label}"><i></i></button></div><p id="voice-note" class="settings-voice-note" role="status"></p>`;
}

function tryVoice(): void {
  const voice = questionVoice();
  const note = byId('voice-note');
  note.textContent = '';
  if (!appSettings.get().sound) note.textContent = tv('soundOff');
  else if (!voice.hasVoice()) note.textContent = tv('noVoice');
  else {
    const silent = setTimeout(() => {
      note.textContent = tv('notStarted');
    }, SILENT_AFTER_MS);
    voice.sayOnPress(tv('trial'), (speaking) => {
      clearTimeout(silent);
      if (speaking) note.textContent = '';
    });
  }
}

export function wireQuestionVoiceSettings(): void {
  if (!isShown()) return;
  questionVoice(); // Some browsers list their voices only a moment after they are first asked.
  byId('try-voice').onclick = tryVoice;
  const readAloud = byId('toggle-read-aloud');
  readAloud.onclick = () => {
    const on = appSettings.update({ readAloud: !appSettings.get().readAloud }).readAloud;
    readAloud.setAttribute('aria-checked', String(on));
  };
}
