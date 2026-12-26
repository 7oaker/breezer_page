/**
 * The Breezer pouch in the moods this site uses, copied from
 * `react_Breezer/assets/images/mascot`. The app has four more (error, empty,
 * offline, loading); they are for things going wrong and have no place here.
 */
import happy from '../assets/images/mascot/happy.png';
import love from '../assets/images/mascot/love.png';
import notification from '../assets/images/mascot/notification.png';
import question from '../assets/images/mascot/question.png';
import search from '../assets/images/mascot/search.png';
import success from '../assets/images/mascot/success.png';
import syncing from '../assets/images/mascot/syncing.png';
import warning from '../assets/images/mascot/warning.png';

export const mascots = { happy, love, notification, question, search, success, syncing, warning };

export type MascotMood = keyof typeof mascots;
