/**
 * The switch for the paid pack. Off while the app is in development, so everyone
 * plays everything: no locks, no trial, no code to enter. Turn it back on (true)
 * for the App Store release. Kept out of premium.ts, which is a client module, so
 * server pages (terms) can read it too.
 */
export const PACK_LOCK_ON: boolean = false;
