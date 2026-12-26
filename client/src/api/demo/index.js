/**
 * Public demo-data API for the visitor website. Demo mode defaults to off.
 */
import { DEMO_NEWS } from './news.js';
import { DEMO_EVENTS, DEMO_SUBEVENTS } from './events.js';
import { DEMO_ACHIEVEMENTS } from './achievements.js';
import { DEMO_RECOGNITIONS } from './recognitions.js';
import { DEMO_DOJOS } from './dojos.js';
import { DEMO_GALLERY } from './gallery.js';
import { DEMO_FAQS } from './faqs.js';
import { DEMO_MEMBERS } from './members.js';
import { DEMO_CONTACT_CHANNELS } from './contacts.js';

export {
  DEMO_NEWS,
  DEMO_EVENTS,
  DEMO_SUBEVENTS,
  DEMO_ACHIEVEMENTS,
  DEMO_RECOGNITIONS,
  DEMO_DOJOS,
  DEMO_GALLERY,
  DEMO_FAQS,
  DEMO_MEMBERS,
  DEMO_CONTACT_CHANNELS,
};

function resolveDemoDataEnv() {
  if (typeof import.meta.env === 'object' && import.meta.env !== null) {
    return import.meta.env.VITE_DEMO_DATA;
  }
  if (typeof process !== 'undefined' && process.env) {
    return process.env.VITE_DEMO_DATA;
  }
  return undefined;
}

export const isDemoModeEnabled = () => resolveDemoDataEnv() === 'true';

// ---------------------------------------------------------------------------
// Gated accessors: demo records are returned only when demo mode is enabled.
// ---------------------------------------------------------------------------

export const getDemoNews = () => (isDemoModeEnabled() ? [...DEMO_NEWS] : []);

export const getDemoEvents = () => (isDemoModeEnabled() ? [...DEMO_EVENTS] : []);

export const getDemoSubEvents = () => (isDemoModeEnabled() ? [...DEMO_SUBEVENTS] : []);

export const getDemoAchievements = () => (isDemoModeEnabled() ? [...DEMO_ACHIEVEMENTS] : []);

export const getDemoRecognitions = () => (isDemoModeEnabled() ? [...DEMO_RECOGNITIONS] : []);

export const getDemoDojos = () => (isDemoModeEnabled() ? [...DEMO_DOJOS] : []);

export const getDemoGallery = () => (isDemoModeEnabled() ? [...DEMO_GALLERY] : []);

export const getDemoFaqs = () => (isDemoModeEnabled() ? [...DEMO_FAQS] : []);

export const getDemoMembers = () => (isDemoModeEnabled() ? [...DEMO_MEMBERS] : []);

export const getDemoContactChannels = () => (isDemoModeEnabled() ? [...DEMO_CONTACT_CHANNELS] : []);

export const getAllDemoRecords = () => {
  if (!isDemoModeEnabled()) {
    return {
      news: [],
      events: [],
      subEvents: [],
      achievements: [],
      recognitions: [],
      dojos: [],
      gallery: [],
      faqs: [],
      members: [],
      contactChannels: [],
    };
  }

  return {
    news: [...DEMO_NEWS],
    events: [...DEMO_EVENTS],
    subEvents: [...DEMO_SUBEVENTS],
    achievements: [...DEMO_ACHIEVEMENTS],
    recognitions: [...DEMO_RECOGNITIONS],
    dojos: [...DEMO_DOJOS],
    gallery: [...DEMO_GALLERY],
    faqs: [...DEMO_FAQS],
    members: [...DEMO_MEMBERS],
    contactChannels: [...DEMO_CONTACT_CHANNELS],
  };
};
