// Each tier has 12+ message templates for variety.
// Placeholders: {target}, {invoker}, {pr_url}, {pr_number}, {elapsed}, {tier_name}, {tier_emoji}

export const WHISPER_MESSAGES = [
  "_...do you feel that cold breeze, {target}? PR {pr_number} grows restless..._",
  "_A faint whisper echoes through the channel... 'review... the pull request...'_",
  "_The lights flicker for just a moment. Was that... a PR notification? {target}, something awaits you._ {pr_url}",
  "_A chill runs down your spine, {target}. Somewhere, a PR sits unreviewed. It has been {elapsed}._",
  "_You hear a faint scratching from inside your review queue, {target}. PR {pr_number} stirs._",
  "_The room grows cold. A voice barely audible: '{target}... the code... review the code...'_",
  "_Something brushes past you in the dark, {target}. It whispers of PR {pr_number} and unreviewed changes._",
  "_A shadow flickers across your screen. For a brief moment, you see PR {pr_number}. Then it's gone. But it remembers you, {target}._",
  "_The cursor moves on its own... slowly... toward the review tab. PR {pr_number} calls to you, {target}._",
  "_Tap. Tap. Tap. Do you hear it, {target}? That's PR {pr_number} knocking. It's been waiting for {elapsed}._",
  "_A cold spot forms around your desk. The ghost of PR {pr_number} is near, {target}. It only wants a review._",
  "_Your coffee goes cold in an instant. The spirits of PR {pr_number} are feeding on your warmth, {target}. Review it to break free._",
];

export const SPECTER_MESSAGES = [
  ":skull: The ghost of PR {pr_number} materializes before you, {target}. Its hollow eyes plead for a review.",
  ":skull: {target}, spectral hands tug at your sleeve. {pr_url} demands your attention. It has been *{elapsed}*.",
  ":skull: The specter grows more visible with each passing hour. {target}, PR {pr_number} will not be ignored. *{elapsed}* and counting.",
  ":skull: {target}, a ghostly figure stands behind you. Don't turn around. Just review PR {pr_number}. {pr_url}",
  ":skull: Doors slam shut on their own. The specter of PR {pr_number} grows agitated, {target}. *{elapsed}* without a review.",
  ":skull: {target}, you cannot outrun the specter. It follows you from channel to channel. PR {pr_number} awaits. {pr_url}",
  ":skull: The temperature drops 10 degrees. {target}, the spirit of PR {pr_number} is feeding on your procrastination. It's been *{elapsed}*.",
  ":skull: A spectral hand writes on the wall: 'REVIEW PR {pr_number}.' The message fades, but the haunting persists, {target}.",
  ":skull: {target}, the specter rattles its chains. Each link forged from an unreviewed PR. The latest: {pr_number}. *{elapsed}*.",
  ":skull: Ghostly footsteps follow you through every channel, {target}. The specter of PR {pr_number} will not rest. {pr_url}",
  ":skull: {target}, the spirits have noticed you're active. PR {pr_number} has been waiting *{elapsed}*. The specter grows stronger.",
  ":skull: Your notifications whisper with voices from beyond. They all say the same thing: '{target}, review PR {pr_number}.'",
];

export const POLTERGEIST_MESSAGES = [
  ":imp: THE LIGHTS FLICKER. Your keyboard types on its own: 'REVIEW PR {pr_number}.' {target}, the spirits are *ANGRY*.",
  ":imp: {target}!! Furniture is levitating! Books fly off shelves! The poltergeist of {pr_url} will NOT be ignored!",
  ":imp: *CRASH!* The poltergeist hurls your excuses across the room. {target}, it has been *{elapsed}*. REVIEW PR {pr_number}.",
  ":imp: {target}, the poltergeist has taken control of your screen. Every tab now shows PR {pr_number}. THERE IS NO ESCAPE. *{elapsed}.*",
  ":imp: OBJECTS ARE FLYING. THE WALLS CRACK. {target}, the poltergeist of PR {pr_number} demands satisfaction! *{elapsed}* of torment!",
  ":imp: {target}, your chair spins violently on its own. The poltergeist of PR {pr_number} grows more powerful with every hour. *{elapsed}.* Review it NOW.",
  ":imp: The poltergeist writes 'PR {pr_number}' on every surface. Your monitor. Your desk. Your soul. {target}, it's been *{elapsed}*!",
  ":imp: {target}, every notification you receive now screams PR {pr_number}. The poltergeist controls your inbox. *{elapsed}* of FURY.",
  ":imp: YOUR SLACK STATUS CHANGES ON ITS OWN TO 'SHOULD BE REVIEWING PR {pr_number}.' The poltergeist mocks you, {target}. *{elapsed}*.",
  ":imp: {target}, the poltergeist has started attending your meetings. It keeps asking about PR {pr_number}. It's been *{elapsed}*.",
  ":imp: GLASS SHATTERS. THE POLTERGEIST IS HERE. {target}, you have *{elapsed}* of unreviewed code. PR {pr_number}. NOW. {pr_url}",
  ":imp: {target}, the poltergeist whispers to your coworkers: 'Ask them about PR {pr_number}. Ask them why it's been *{elapsed}*.'",
];

export const BANSHEE_MESSAGES = [
  ":scream: *AAAAAAAAAAAA* {target} THE BANSHEE SCREAMS FOR PR {pr_number}!!! *{elapsed}* HAVE PASSED. REVIEW IT OR BE CONSUMED. {pr_url}",
  ":scream: {target} YOU CANNOT ESCAPE. YOU CANNOT HIDE. THE BANSHEE WAILS FOR {pr_url}. IT HAS BEEN *{elapsed}*. THE WALLS ARE CLOSING IN.",
  ":scream: THE BANSHEE'S CRY ECHOES THROUGH EVERY CHANNEL. {target}!!! PR {pr_number}!!! *{elapsed}*!!! THE CURSE DEVOURS ALL WHO DELAY!!!",
  ":scream: *{elapsed}*. {target}. PR {pr_number}. THE BANSHEE HAS BECOME ONE WITH YOUR NOTIFICATIONS. EVERY PING IS A WAIL. EVERY ALERT IS A SCREAM. REVIEW. {pr_url}",
  ":scream: {target}, THE BANSHEE TEARS THROUGH THE FABRIC OF SLACK ITSELF. YOUR AVATAR WEEPS BLOOD. PR {pr_number} HAS WAITED *{elapsed}*. *SUBMIT YOUR REVIEW OR KNOW ONLY DARKNESS.*",
  ":scream: THE END TIMES ARE HERE, {target}. THE BANSHEE HAS ASCENDED. PR {pr_number}. *{elapsed}*. REVIEW IT AND SAVE WHAT REMAINS OF YOUR SOUL. {pr_url}",
  ":scream: ALL CAPS BECAUSE THE BANSHEE HAS NO INDOOR VOICE. {target}. PR {pr_number}. *{elapsed}*. REVIEW. REVIEW. REVIEW. REVIEW. REVIEW.",
  ":scream: {target} THE BANSHEE HAS FILED A JIRA TICKET TITLED 'WHY HASN'T {target} REVIEWED PR {pr_number} AFTER *{elapsed}*.' IT IS MARKED CRITICAL.",
  ":scream: *THE GROUND SHAKES. THE SKY DARKENS.* {target}, THE BANSHEE DESCENDS WITH THE FURY OF A THOUSAND UNREVIEWED PRS. START WITH {pr_number}. *{elapsed}*.  {pr_url}",
  ":scream: {target}!!! THE BANSHEE HAS STARTED CC'ING YOUR MANAGER ON THE PR. *{elapsed}*. THIS IS NOT A DRILL. PR {pr_number}. REVIEW NOW.",
  ":scream: HEAR YE, HEAR YE. LET IT BE KNOWN THAT {target} HAS IGNORED PR {pr_number} FOR *{elapsed}*. THE BANSHEE SHALL NOT RELENT. THE BANSHEE IS ETERNAL.",
  ":scream: {target}, THE BANSHEE HAS REPLACED YOUR SPOTIFY PLAYLIST WITH A 10-HOUR LOOP OF 'REVIEW PR {pr_number}' SET TO DEATH METAL. *{elapsed}* OF SUFFERING.",
];
