// Game-room navigation and human-readable views of the shared catalogs.
const iconPaths={
 clock:'<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M24 5a19 19 0 1 0 .1 0ZM24 11a13 13 0 1 1-.1 0ZM22 15H27V24L33 28 30 32 22 27Z"/>',dancer:'<path fill="currentColor" stroke="none" d="M24 3a6 6 0 1 0 .1 0ZM6 4 11 2 18 16H30L37 2 42 4 34 21V28L40 44 34 46 25 32H23L14 46 8 44 15 28V21Z"/>',
 home:'<path fill="currentColor" stroke="none" d="M24 4 46 23H40V43H29V30H19V43H8V23H2Z"/>',
 gear:'<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M19 2H29L31 8 35 10 41 7 47 16 42 21V25L47 31 41 40 35 38 31 40 29 46H19L17 40 13 38 7 41 1 32 6 27V22L1 16 7 7 13 10 17 8ZM24 16a8 8 0 1 0 .1 0Z"/>',
 shop:'<path fill="currentColor" stroke="none" d="M2 20 9 4H39L46 20ZM6 24H42V45H28V32H17V45H6Z"/>',
 goal:'<path d="M41 22A18 18 0 1 1 32 8"/><path d="m14 22 9 9 20-22" stroke-width="6"/>',
 next:'<path d="m16 7 18 17-18 17" stroke-width="7"/>',
 orbhop:'<path fill="currentColor" stroke="none" d="M2 36a8 8 0 1 0 16 0a8 8 0 1 0-16 0ZM32.5 27a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0-9 0ZM29 45q0-12 8-12t8 12Z"/><path d="M10 21Q20 3 33 13M34.5 3.5L34 14L23.5 13.5"/>',
 orbsmoke:'<path d="M13 35a9 9 0 1 1 2-18 11 11 0 0 1 21 1 8.5 8.5 0 0 1 0 17z" fill="currentColor"/><path d="M10 43h19"/><circle cx="40" cy="6" r="2"/>',
 orbbump:'<circle cx="24" cy="24" r="6" fill="currentColor"/><path d="m10 18-6 6 6 6m28-12 6 6-6 6M17 10l7-6 7 6M17 38l7 6 7-6"/>',
 orbdome:'<path d="M5 37a19 19 0 0 1 38 0M2 38h44"/><circle cx="24" cy="29" r="6.5" fill="currentColor"/>',
 orbmagnet:'<path d="M11 18v11a13 13 0 0 0 26 0V18M11 6v2M37 6v2" stroke-width="8" stroke-linecap="butt"/>',
 orbdive:'<path fill="currentColor" stroke="none" d="M1 24a8 8 0 1 0 16 0a8 8 0 1 0-16 0Z"/><path d="M20 6Q30 24 20 42M45 8L31.5 20M32 28L44 39M44.5 28.5V39.5H33.5"/>',
 orbsprint:'<circle cx="13" cy="24" r="10" fill="currentColor"/><path d="m27 13 8 11-8 11M37 13l8 11-8 11"/>',
 orbtie:'<path fill="currentColor" stroke="none" d="M5.5 13a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0-9 0ZM2 31q0-12 8-12t8 12ZM33.5 13a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0-9 0ZM30 31q0-12 8-12t8 12Z"/><path d="M3 40Q10 45 17 39Q24 31 31 39Q38 45 45 40"/>',
 orbsnow:'<path fill="currentColor" stroke="none" d="M28 2.5A4.2 4.2 0 0 1 35.2 4.4A4.2 4.2 0 0 1 40.6 9.7A4.2 4.2 0 0 1 42.5 17A4.2 4.2 0 0 1 40.6 24.2A4.2 4.2 0 0 1 35.2 29.6A4.2 4.2 0 0 1 28 31.5A4.2 4.2 0 0 1 20.8 29.6A4.2 4.2 0 0 1 15.4 24.3A4.2 4.2 0 0 1 13.5 17A4.2 4.2 0 0 1 15.4 9.7A4.2 4.2 0 0 1 20.7 4.4A4.2 4.2 0 0 1 28 2.5Z"/><path d="m3 26 40 19"/><path d="M5 15.5h0" stroke-width="5.4"/><path d="M10.5 7h0"/>',
 orbboo:'<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M11 45V30L1.5 21.5l4.7-6.3L12.5 19a12.5 13 0 0 1 23 0l6.3-3.8 4.7 6.3L37 30v15l-4.5-4-4.2 4-4.3-4-4.3 4-4.2-4ZM16.5 17.5V21a2.6 2.6 0 0 0 5 0v-3.5a2.6 2.6 0 0 0-5 0ZM26.5 17.5V21a2.6 2.6 0 0 0 5 0v-3.5a2.6 2.6 0 0 0-5 0ZM24 26.5a4.5 5 0 1 0 .1 0Z"/>',
 orbdance:'<path d="M20 35V12l15-4v23M4.6 13q5 5 0 10t0 10M43.4 13q-5 5 0 10t0 10"/><path d="m20 13.5 15-4" stroke-width="7.5"/><circle cx="15.5" cy="36" r="6" fill="currentColor" stroke="none"/><circle cx="30.5" cy="32" r="6" fill="currentColor" stroke="none"/>',
 orbturbo:'<path fill="currentColor" stroke="none" d="M15 13L19 16Q24 18 28 11L37 21Q46 23 46 32H15ZM15 35.5H46V38Q46 41 43 41H18Q15 41 15 38Z"/><path d="M3 17H9M1.5 26H9M3 35H9"/>',
 forget:'<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M2 34Q12 22 25 31L35.5 25Q32 35 35.5 45L25 37Q12 46 2 34ZM7.9 32.8a2.1 2.1 0 1 0 4.2 0a2.1 2.1 0 1 0-4.2 0Z"/><path d="M30.5 7.5Q31.5 3 36 3T41 8Q41 11 36 14V15M36 21V21.1"/>',
 bounce:'<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M1.5 45Q1 21 13.5 21T25.5 45ZM7 40Q6 30 11 26Q9 33 10 40Z"/><path d="M46 43.5L29.5 31L42 14.5M31 13.5H43V25.5"/>',
 tiny:'<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M19.4 29.5a4.6 4.6 0 1 0 9.2 0a4.6 4.6 0 1 0-9.2 0ZM15.5 46q0-10 8.5-10t8.5 10Z"/><path d="M24 2.5V18M16.5 11.5L24 19L31.5 11.5M4 46H8M40 46H44"/>',
 slowair:'<path d="M3 42H36Q44 42 44 33V23L39.5 13.5M44 23L46 13.5M7.5 26a13 13 0 1 0 26 0a13 13 0 1 0-26 0ZM27 27a6 6 0 1 0-6.4 5"/>',
 flash:'<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M3 17H13L17 11.5H31L35 17H45V44H3ZM24 21a9 9 0 1 0 .1 0ZM24 25.6a4.4 4.4 0 1 1-.1 0Z"/><path d="M24 2V5M11 3.5L13.5 7M37 3.5L34.5 7"/>',
 egg:'<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M9.6 22C11 12 17 3 24 3S37 12 38.4 22L33 26.5L27 20L21 26.5L15 20Z M9.2 28.5L15 26L21 32.5L27 26L33 32.5L38.8 28a14.8 16 0 0 1-29.6 .5Z"/>',
 cheeks:'<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M8.5 14.5a5.8 5.8 0 1 1 9-6.3Q13 10 11.5 14.5ZM39.5 14.5a5.8 5.8 0 1 0-9-6.3Q35 10 36.5 14.5ZM24 10C32 10 36 15 37 21C48.5 22 49 43 35 44Q24 46 13 44C-1 43-.5 22 11 21C12 15 16 10 24 10ZM15.6 21a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0-4.8 0ZM27.6 21a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0-4.8 0ZM20.5 28H27.5L24 32ZM21.5 34.5h2v5h-2zM24.5 34.5h2v5h-2z"/>',
 highnote:'<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M4.4 38a7.6 7.6 0 1 0 15.2 0a7.6 7.6 0 1 0-15.2 0Z"/><path d="M17.5 37V5Q20 14 29 16M33 24Q39 32 33 40M41 18Q51 32 41 46"/>',
 orbpuff:'<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M24 0.6L28.1 10L36.7 4.3L35 14.4L45.3 14.3L38.5 21.9L47.2 27.3L37.3 30.1L41.7 39.3L31.9 36.3L30.6 46.5L24 38.6L17.4 46.5L16.1 36.3L6.3 39.3L10.7 30.1L0.8 27.3L9.5 21.9L2.7 14.3L13 14.4L11.3 4.3L19.9 10ZM15.9 21a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0ZM27.1 21a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0ZM21 29a3 3 0 1 0 6 0a3 3 0 1 0-6 0Z"/>',
 orbsticky:'<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M21.5 15a11.5 11.5 0 1 0 23 0a11.5 11.5 0 1 0-23 0ZM2 45Q1 36 8 37Q12 30 18 35Q24 30 29 35Q37 31 41 37Q48 37 46 45Z"/>',
 orbtunnel:'<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M14.5 35.5a9.5 9.5 0 1 0 19 0a9.5 9.5 0 1 0-19 0Z"/><path d="M2 21H12.5M35.5 21H46M24 3V18M16.5 12L24 19.5L31.5 12"/>',
 orbyawn:'<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M20 30.5a5 6.5 0 1 0 .1 0Z"/><path d="M32 14.5A16.5 16.5 0 1 0 36.5 30M9.5 25Q12.5 22 15.5 25M23.5 25Q26.5 22 29.5 25M36 3.5H45L36 14.5H45"/>',
 orbcase:'<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M3 14.5H45V43H3ZM11.5 18.5V39H14.5V18.5ZM33.5 18.5V39H36.5V18.5Z"/><path d="M16.5 12V6H31.5V12"/>',
 orbwake:'<path d="M9.5 28a14.5 14.5 0 1 0 29 0a14.5 14.5 0 1 0-29 0ZM24 19.5V28L30 32M4 13.5L13 5.5M44 13.5L35 5.5M13.5 40L9.5 45M34.5 40L38.5 45"/>',
 orbbite:'<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M4 5H44V15L37.5 25L31 15L24 25L17 15L10.5 25L4 15ZM4 44V32L7.5 28L14 37L20.5 27.5L27.5 37L34 27.5L40.5 37L44 32V44Z"/>',
 orbshout:'<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M14.5 24L25.5 15.5A13.5 13.5 0 1 0 25.5 32.5Z"/><path d="M30.5 12L35 18L30.5 24L35 30L30.5 36M40 5L45 14.5L40 24L45 33.5L40 43"/>',
 gift:'<path d="M22 16C0 16 9-4 22 12v4zm4 0C48 16 39-4 26 12v4z"/><path fill="currentColor" stroke="none" d="M6 26h36l-3 18H3zm-1-8h40l-1 7H4z"/><path fill="#ffdb39" stroke="none" d="M22 18h6l-3 26h-6z"/>',
 music:'<path d="M16 35V12l23-5v23M16 19l23-5"/><ellipse cx="10" cy="36" rx="6" ry="5"/><ellipse cx="33" cy="31" rx="6" ry="5"/>',
 sound:'<path d="M4 18h8L24 8v32L12 30H4zm26-2q8 8 0 16m6-22q14 14 0 28"/>',
 mute:'<path d="M4 18h8L24 8v32L12 30H4z"/><path d="m31 18 12 12m0-12L31 30"/>',
 bot:'<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M21 3H27V10H37Q42 10 42 15V35Q42 40 37 40H11Q6 40 6 35V15Q6 10 11 10H21ZM14 18V26H21V18ZM27 18V26H34V18ZM15 31V35H33V31ZM1 19H4V31H1ZM44 19H47V31H44Z"/>',
 voice:'<rect x="17" y="4" width="14" height="25" rx="7"/><path d="M10 21a14 14 0 0 0 28 0M24 35v8m-8 0h16"/>',
 rumble:'<rect x="15" y="8" width="18" height="32" rx="4"/><path d="M4 19v10m5-16v22m30-22v22m5-16v10"/>',
 lab:'<circle cx="24" cy="24" r="15"/><path d="M24 3v12m0 18v12M3 24h12m18 0h12"/><circle cx="24" cy="24" r="2"/>',
 reduceflashes:'<path d="m5 5 38 38M14 21l-5 8h11l-2 14 9-12m-7-17L30 5l-2 14h11l-5 6"/>',
 shirt:'<path d="m16 6 8 5 8-5 12 7-5 10-5-3v22H14V20l-5 3-5-10z"/><path d="m18 26 6 5 6-5"/>',
 frame:'<rect x="5" y="6" width="38" height="36" rx="7"/><path d="M12 23v-9h10m4 20h10v-9"/>',
 visor:'<path d="M7 27v-6C7 3 38 3 38 21v6M5 27h38l-10 9H15Z"/>',
 headset:'<path d="M7 30V20a17 17 0 0 1 34 0v10"/><rect x="4" y="22" width="11" height="19" rx="4"/><rect x="33" y="22" width="11" height="19" rx="4"/>',
 star:'<path fill="currentColor" d="m24 4 6 13 14 2-10 10 2 14-12-7-12 7 2-14L4 19l14-2Z"/>',
 wings:'<path d="M22 37 10 31 4 10l18 11Zm4 0 12-6 6-21-18 11Z"/>',
 coin:'<g transform="translate(24 24)" fill="none"><circle cy="2" r="22" fill="#cc7010"/><circle cy="-1" r="22" fill="#ffdb39"/><circle cy="-1" r="17" stroke="#a55c14" stroke-width="2"/><path stroke="#fffaea" stroke-width="3" d="M-17.6-8.1A19 19 0 0 1 8-18.2"/><path stroke="#10132e" stroke-width="3" stroke-linecap="round" d="M-10-7-3-4M10-7 3-4M-7.2 5.5a8 8 0 0 0 14.4 0"/><path fill="#10132e" d="M-8-2a2 2 0 1 0 4 0a2 2 0 1 0-4 0M4-2a2 2 0 1 0 4 0a2 2 0 1 0-4 0"/></g>',
 diamond:'<g transform="translate(24 25)"><path fill="#1693ed" d="M-24-5-13-18H13L24-5 0 21Z"/><path fill="#32eff4" d="M-24-5-13-18H13L24-5 0-2Z"/><path fill="#87fffc" d="M-10-5 0-18 10-5 0 21Z"/><path stroke="#fffaea" stroke-width="2" d="M-21-6H20"/><path stroke="#fffaea" stroke-width="3" d="M-20-8-12-17"/></g>',
 trophy:'<g transform="translate(24 24)" fill="#ffa53c"><path fill="none" stroke="#ffa53c" stroke-width="4" d="M-23-8a9 9 0 1 0 18 0a9 9 0 1 0-18 0M5-8a9 9 0 1 0 18 0a9 9 0 1 0-18 0"/><path d="M-16-18H16L12 2 3 10V16H12V21H-12V16H-3V10L-12 2Z"/><path stroke="#fffaea" stroke-width="3" d="M-15-18H15"/><path fill="#10132e" d="M-1-13-7-2 0-3-2 5 7-6 1-5 4-13Z"/></g>',
 prefs:'<path d="M6 12h36M6 24h36M6 36h36" stroke="currentColor" stroke-width="3"/><path d="M15 6v12m17 0v12M20 30v12" stroke="currentColor" stroke-width="6"/>',
 emote:'<circle cx="24" cy="24" r="18" stroke="currentColor" stroke-width="3" fill="none"/><path d="M14 18l6 2m14-2-6 2M15 27q9 14 18 0" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="3"/>',
 bag:'<path fill="currentColor" fill-rule="evenodd" d="M15 17V13a9 9 0 0 1 18 0V17H44L46 44H2L4 17ZM20 17H28V13a4 4 0 0 0-8 0Z"/>',
 curve:'<g transform="translate(24 24) scale(.75)"><path stroke-width="9" d="M-26 20Q-20-13 15-11"/><path fill="currentColor" stroke="none" d="M9-26 32-11 9 2Z"/></g>',
 sling:'<g transform="translate(24 24) scale(.75)"><circle cx="13" cy="-8" r="15" fill="currentColor" stroke="none"/><path stroke-width="6" d="M-29-10H-10M-27 3H-6M-19 17H14"/></g>',
 decoy:'<g transform="translate(24 24) scale(.75)"><circle cx="8" cy="-7" r="17" fill="currentColor" stroke="none"/><path stroke-width="6" d="M4.2 17.7A17 17 0 1 1-16.7-8.1"/></g>',
 boost:'<g transform="translate(24 24) scale(.75)"><path fill="currentColor" stroke="none" d="M-4-29H22L5-5H24L-12 30-5 5H-24Z"/></g>',
 parry:'<g transform="translate(24 24) scale(.75)"><path fill="currentColor" stroke="none" d="M0-28 24-19 20 7 0 28-20 7-24-19Z"/></g>',
 dash:'<g transform="translate(24 24) scale(.75)"><path stroke-width="6" d="M-20-12-7 0-20 12M0-12 13 0 0 12"/></g>',
 switch:'<g transform="translate(24 24) scale(.75)"><path stroke-width="7" d="M-17 20C26 24 26 0 0 0C-26 0-26-22 15-18"/><path fill="currentColor" stroke="none" d="M11-29 28-18 9-7Z"/></g>',
 yoyo:'<circle cx="16.5" cy="33" r="10.5" stroke-width="5"/><circle cx="16.5" cy="33" r="3.6" fill="currentColor" stroke="none"/><circle cx="16.5" cy="7" r="3.7"/><path d="M16.5 20v-8M38 41Q46 26 36 11m-3.5 11 2.5-12 10.5 5.5"/>',
 freeze:'<path d="M24 3.5L24 44.5M41.8 13.7L6.2 34.3M41.8 34.2L6.2 13.7M18.4 7.6L24 13.6L29.6 7.6M35.4 11L33 18.8L41 20.6M41 27.4L33 29.2L35.4 37M29.6 40.4L24 34.4L18.4 40.4M12.6 37L15 29.2L7 27.4M7 20.6L15 18.8L12.6 11"/>',
 vanish:'<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M8 30V20a16.1 16.1 0 0 1 32 0v10q-4-5-8 0t-8 0-8 0-8 0ZM15.3 16v3a2.8 2.8 0 0 0 5.4 0v-3a2.8 2.8 0 0 0-5.4 0ZM27.3 16v3a2.8 2.8 0 0 0 5.4 0v-3a2.8 2.8 0 0 0-5.4 0Z"/><path d="M12 36.5h0m12 0h0m12 0h0" stroke-width="6.4"/><path d="M18 42.5h0m12 0h0" stroke-width="4.8"/>',
 echo:'<circle cx="24" cy="25" r="7.5" fill="currentColor" stroke="none"/><path d="M39.5 16.5A17.5 17.5 0 1 0 41.5 27M41.5 6v11.5H30"/>',
 jump:'<circle cx="24" cy="6" r="5.5" fill="currentColor" stroke="none"/><path d="M24 17.5V23" stroke-width="8.5"/><path d="M23 16.5 10.5 7.5m14.5 9 12.5-9M23 25l-9 5.5M25 25l9 5.5" stroke-width="5"/><circle cx="31" cy="41" r="6" fill="currentColor" stroke="none"/><path d="M5 38h13m-8 6.5h9"/>',
 phase:'<circle cx="28" cy="20" r="12"/><path d="M7 29l6-8m0 14 5-6m1 11 5-6"/>',
 catch:'<g transform="translate(24 24) scale(.75)"><circle cy="-8" r="13" fill="currentColor" stroke="none"/><path fill="currentColor" stroke="none" d="M4 25 20 15 27 0V-16L20-12 16 2 4 12ZM-4 25-20 15-27 0V-16L-20-12-16 2-4 12Z"/></g>',
 throw:'<g transform="translate(24 24) scale(.75)"><circle cx="12" cy="-12" r="16" fill="currentColor" stroke="none"/><path stroke-width="6" d="M-27 1-12-14M-20 20-4 4M-2 26 12 12"/></g>',
 drop:'<g transform="translate(24 24) scale(.75)"><circle cy="-15" r="10" fill="currentColor" stroke="none"/><path stroke-width="5" d="M0 1V16M-10 8 0 17 10 8M-22 26H22"/></g>',
 flip:'<path d="M4 17q20-21 40 0-20 21-40 0ZM8 34q14 14 27 5M37 31v10H27"/><circle cx="24" cy="17" r="5" fill="currentColor"/>',
 pickup:'<g transform="translate(24 24) scale(.75)"><circle cy="-13" r="11"/><path stroke-width="5" d="M-23 18H23M0 7V19M-9 9 0 1 9 9"/></g>',
 call:'<path d="M8 20h7l18-9v26l-18-9H8zM39 16q6 8 0 16M14 29l3 10"/>',
 motion:'<circle cx="30" cy="9" r="5" fill="currentColor"/><path d="M14 20l11-5 7 9 8 1M25 15l-5 13 9 6-3 11M20 28l-5 9H6"/>',
 crowd:'<circle cx="24" cy="15" r="7" fill="currentColor"/><path d="M11 41q0-14 13-14t13 14M9 13a5 5 0 1 0 .1 0M39 13a5 5 0 1 0 .1 0M4 34q0-7 5-9M44 34q0-7-5-9"/>',
 flashes:'<path d="M27 4 11 27h11l-3 17 18-25H26Z" fill="currentColor"/>',
 punch:'<circle cx="24" cy="24" r="8" fill="currentColor"/><path d="M4 14V5h9M35 5h9v9M44 34v9h-9M13 43H4v-9"/>',
 counter:'<path d="M7 36a19 19 0 1 1 34 0M24 27l9-11"/><circle cx="24" cy="28" r="4" fill="currentColor"/>',
 names:'<path d="M5 9h38v20H29l-5 8-5-8H5ZM13 19h22"/>'
}
function symbol(name){
 const art=iconPaths[name.toLowerCase()]||iconPaths.bag
 return '<svg aria-hidden="true" viewBox="0 0 48 48" '+(['coin','trophy','diamond','emote','prefs','bag'].includes(name.toLowerCase())?'':'fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"')+'>'+art+'</svg>'
}
// Only transform economy copy. Preserve rank names, handles, color names and accessibility labels.
function walletArt(key){
 return '<span class="walletArt" role="img" aria-label="'+(key==='coin'?Words.t('Coins'):Words.t('Diamonds'))+'">'+symbol(key)+'</span>'
}
// Use this same scanner for game canvas copy. Leave ranks, material colors and handles intact.
function walletUnits(s){
 if(!/\s/.test(s))return []
 const tokens=[]
 for(const m of s.matchAll(/\b(gold|diamonds?|coins?|gems?)\b(?!\s+(?:stars?|trim|zipper|balls?|trail|league|rank|tier|medal|captain|coast|hour|leaf|lynx|rush|standard|streak|tag|I{1,3}|IV|V)\b)/gi)){
  const prior=s.slice(0,m.index)
  if(/^(gold|diamond)$/i.test(m[0])&&(!prior.trim()&&!/^(gold trains|gold,)/i.test(s)||/\b(?:tier|division|league|rank|reach|to|sunken)\s+$/i.test(prior)))continue
  tokens.push({index:m.index,word:m[0],key:/^(?:d|gem)/i.test(m[0])?'diamond':'coin'})
 }
 return tokens
}
function moneyWords(root){
 const scan=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),list=[]
 for(let n=scan.nextNode();n;n=scan.nextNode()){
  if(!/\b(gold|diamonds?|coins?|gems?)\b/i.test(n.data)||n.parentElement.closest('svg,.walletArt,script,style,textarea,input,[data-player-name]'))continue
  const icons=walletUnits(n.data)
  if(icons.length)list.push([n,icons])
 }
 for(const [n,icons] of list){
  const s=n.data,frag=document.createDocumentFragment()
  let i=0
  for(const m of icons){
   const icon=document.createElement('span')
   icon.className='walletArt';icon.role='img';icon.setAttribute('aria-label',m.word);icon.innerHTML=symbol(m.key)
   frag.append(s.slice(i,m.index),icon);i=m.index+m.word.length
  }
  frag.append(s.slice(i));n.replaceWith(frag)
 }
}
const colors=['#44f1ff','#ffdb47','#ff6dbe','#ff8b43','#cf94ff','#9af3ff','#42ffbd','#ffa08f','#82b4ff','#7dff6b','#e35cff','#d0ff2e','#ff9d2e','#ff4566','#9ccc4a','#d3a878','#3fc6a8','#fff0c9','#f3b45a','#9b5cff']
const catalog=(id,h=hero,n=0,remote=live.active)=>{
 const data=describe(id,h,n,remote)
 return data?data.split('\n').map(line=>line.split('\t').map(x=>x==='true'?true:x==='false'?false:/^-?\d+$/.test(x)?Number(x):x)):[]
}
const techniques=heroes.map((_,h)=>catalog('techniques',h,0,false).map(row=>row[0]))
const courses=catalog('courses',1,0,false),modes=catalog('modes',1,0,false)
// Android and Web share the same rank thresholds and hand-drawn paths.
const badges=catalog('insignia',0,0,false).map(([min,name,tint,layers])=>({
 min,name,tint,art:'<svg class="rankArt" viewBox="0 0 96 80" role="img" aria-label="'+name+'"><title>'+name+'</title>'+
 layers.split('|').map(part=>'<path fill="'+part.slice(0,7)+'" d="'+part.slice(7)+'"/>').join('')+'</svg>'
}))
function rankFor(cups){
 let n=badges.length-1
 while(n>0&&!(cups>=badges[n].min))n--
 return badges[n]
}
const bagNames=[Words.t('Court'),Words.t('All-Star'),Words.t('Legend')],groups=['',Words.t('Gold'),Words.t('Diamonds'),Words.t('Outfit'),Words.t('Frame'),Words.t('Skin'),Words.t('Ability'),Words.t('Boost'),Words.t('Trail'),Words.t('Gear')]
const safe=(s)=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const cap=x=>String(x).toUpperCase()
const playerName=()=>localStorage.nick||'Player'
const aimGain=()=>clamp(+localStorage.aim||70,50,150)
const skinIcon=kind=>kind===1?'coin':kind===2?'diamond':kind===6?'boost':'bag'
let tab='match',subtab='attributes',kind=clamp(+localStorage.mode||0,0,modes.length-1),tourStage=0,shopMode='shelf',goalsMode='goals',lookMode='skin',profileTab='achievements',hintHandle
let saving=true,saveProblem='',working=false,bookData,cachedOffline
function playerBook(h=hero){
 const [coins,gems,cups,tier,bags,pending,level,move,tech,role,line,techsFound,help,skin,gear,trail,frame,
   games,wins,streak,record,title,wonBags,reset,stage,boss,badges,picks,next,winsAs,hits,catches,falls,earned,gain,bonus,signature,specials,gemsGained,nextLevel,localBest,xp,xpTarget,xpEarned,levelFrom,heroHits,victorySpin,upgrades]
   =catalog('home',h,0,live.active&&!!live.account?.inventory)[0]
 const current=live.active&&live.account?live.account.trophies:cups
 const best=Math.max(current,(live.active?live.account?.peak:localBest)||0)
 return {coins,gems,cups:current,tier:catalog('climb',0,current,false)[0][0],best,
  bags,pending,level,move,tech,role,line,techsFound,help,skin,gear,trail,frame,games,wins,streak,record,title,wonBags,reset,stage,boss,badges,picks,next,winsAs,hits,catches,falls,earned,gain,bonus,signature,specials,gemsGained,nextLevel,xp,xpTarget,xpEarned,levelFrom,heroHits,victorySpin,upgrades}
}
// Same 2-bit fields and defaults as the referee. This preference stays on this device.
const PRICED=12 // Kit.PRICED: the heroes whose price fits into the number
const ultLab={open:false,taps:0,last:0,unlocked:false,active:false,code:0}
function applyUltRules(enabled){
 ultLab.active=!!enabled
 ultLab.code=tuneCosts(ultLab.code)
 if(!enabled)tuneCosts(0)
 localStorage.ultRules=ultLab.code
 localStorage.ultTesting=enabled?'yes':'no'
}
function lessonRules(){
 if(!ultLab.active)return 0
 if(!live.active)return tab==='tour'||tab==='fit'&&fit?.back==='tour'?0:ultLab.code
 return (hall.room?!hall.room.versus:live.kind==='private')?ultLab.code:0
}
function localInit(){
 ultLab.unlocked=localStorage.ultLab==='yes'
 ultLab.code=Number(localStorage.ultRules)||0
 applyUltRules(ultLab.unlocked&&localStorage.ultTesting==='yes')
 cachedOffline=localStorage.ballOut9||''
 if((!cachedOffline&&localStorage.ballOut9Previous)||!restore(cachedOffline,-new Date().getTimezoneOffset(),false)){
  const prior=localStorage.ballOut9Previous||localStorage.ballOut9Backup
  try{
   if(prior&&restore(prior,-new Date().getTimezoneOffset(),false)){
    localStorage.ballOut9Unreadable=cachedOffline
    localStorage.ballOut9=cachedOffline=prior
    tip(Words.t('We brought back your last saved game.'))
   }else{saving=false;saveProblem='unreadable'}
  }catch{saving=false;saveProblem='blocked'}
 }
}
// A signed-in player has one set of heroes, so an upgrade counts in every mode.
// Their Practice match is a disposable copy. Neither the guest save nor
// a local save may ever overwrite the verified wallet.
let practiceOwner='',copyRevision=-1,videoPrompt=false
const linkedPlayer=()=>live.familyId?live.familyId:live.user&&live.account?.inventory?live.user.uid:''
function syncPractice(){
 if(!loaded||view==='game'||view==='end')return
 const uid=linkedPlayer()
 if(uid===practiceOwner&&(!uid||copyRevision===live.account.revision))return
 // The save of this browser shares its World Tour stars with the first account that signs in on it, and with no other.
 const mine=!!uid&&!live.familyId&&saving!==false&&(localStorage.tourOwner||=uid)===uid
 if(career(uid,uid?localStorage.getItem('tour:'+uid)||'':'',mine)){
  practiceOwner=uid;copyRevision=uid?live.account.revision:-1
 }else tip(Words.t('World Tour does not open. What you saved is safe.'))
}
// World Tour belongs to the account.
let nextTour=0
async function settleTour(){
 const id=live.familyId||live.user?.uid
 if(!loaded||!id||!live.account?.inventory||view==='game'||!live.familyId&&!fresh()||live.busy||live.queue)return
 if(practiceOwner!==id)return
 const claim=tourClaim()
 if(!claim||Date.now()<nextTour)return
 nextTour=Date.now()+60000 // also after a refusal, so an older referee is not asked in a loop
 try{await liveAction('tour',0,hero,null,null,claim)}catch{ /* The stars stay here and go out with the next try. */ }
}
let sendingPractice=false, nextPractice=0, practiceTimer
function retryPractice(){
 clearTimeout(practiceTimer)
 practiceTimer=setTimeout(settlePractice,Math.max(1000,nextPractice-Date.now()))
}
async function settlePractice(){
 if(!practiceOwner||sendingPractice||practiceOwner!==linkedPlayer())return
 const key='practice:'+practiceOwner,who=j=>parseInt(j[1],36),jobs=()=>(localStorage.getItem(key)||'').split(',')
 const job=jobs().find(j=>!(who(j)>=stored()))||jobs()[0] // an older referee cannot pay a later hero yet: that receipt waits and lets the others pass
 if(!/^[01][0-9a-j][0-6]?[a-f0-9]{16}$/.test(job))return
 const half=job.length>18?+job[2]:0 // half minutes played. Older entries carry none
 if(!fresh()||live.busy||live.queue||Date.now()<nextPractice||who(job)>=stored()){retryPractice();return}
 sendingPractice=true
 try{
  if(!await liveAction('practice',+job[0]|half<<1,who(job),null,job.slice(-16)))return
  const left=jobs().filter(j=>j!==job).join(',')
  if(left)localStorage.setItem(key,left)
  else localStorage.removeItem(key)
  syncPractice()
 }catch{ /* Same receipt is safe to retry after a lost acknowledgement. */ }
 finally{
  sendingPractice=false;nextPractice=Date.now()+31000+30000*half // the referee pays a longer match later
  if(localStorage.getItem(key))retryPractice()
 }
}
async function continueTour(price){
 if(videoPrompt)return
 videoPrompt=true
 stopInputs()
 let paid=false
 try{
  if(await ask(Words.t('WORLD TOUR'),Words.t('Return once with 2 seconds of protection. Your falls still count.'),Words.t('REVIVE   /   ')+price+Words.t(' DIAMONDS'))){
   paid=!practiceOwner||practiceOwner===linkedPlayer()&&await liveAction('tourRevive',price)
  }
 }catch{paid=false}
 finally{finishRevive(paid);videoPrompt=false;saveLocal()}
}
function saveLocal(){
 if(practiceOwner){
  const credit=takePractice()
  try{
   localStorage.setItem('tour:'+practiceOwner,saveBook())
   if(credit){
    const key='practice:'+practiceOwner,n=heroes.length,k=credit-1 // route, hero and half minutes: see career in Bridge.java
    const prev=localStorage.getItem(key)
    localStorage.setItem(key,(prev?prev+',':'')+(k%(2*n)<n?'0':'1')+(k%n).toString(36)+(k/(2*n)|0)+randomKey())
    settlePractice()
   }
  }catch{tip(Words.t('We could not save this. Your device may be full.'))}
  return
 }
 if(!saving)return
 const body=saveBook()
 if(body===cachedOffline)return
 const write=()=>{if(cachedOffline)localStorage.ballOut9Previous=cachedOffline;localStorage.ballOut9=body;cachedOffline=body;saveProblem=''}
 try{write()}catch{
  // Full storage: give up the photo or the older copy, never the progress. The next save tries again.
  localStorage.removeItem(localStorage.localPortrait?'localPortrait':'ballOut9Previous')
  try{write()}catch{saveProblem='full';tip(saveText())}
 }
}
// The page may be open twice. What the other window saved is taken over here, or this one would write its old copy over it.
function catchUp(){
 const text=localStorage.ballOut9,games=s=>+s.split(',')[1]
 if(!loaded||!saving||practiceOwner||!text||text===cachedOffline)return
 const behind=games(text)<games(cachedOffline) // a window of an older version wrote its old copy: this one goes back at once
 if(behind||restore(text,-new Date().getTimezoneOffset(),false))cachedOffline=text
 behind?saveLocal():(updateWallet(),refreshMenu())
}
addEventListener('storage',catchUp)
document.addEventListener('visibilitychange',catchUp)
const saveText=()=>({unreadable:Words.t('Your save could not be read. New progress is not saved.'),blocked:Words.t('This browser blocks saving. New progress is not saved.'),
 full:Words.t('This device is full. New progress is not saved.')})[saveProblem]||''
function tip(message){
 clearTimeout(hintHandle);$('#tip').textContent=message;moneyWords($('#tip'))
 hintHandle=setTimeout(()=>$('#tip').textContent='',3400)
}
function ask(title,text,yes=Words.t('YES')){
 const dialog=$('#question')
 dialog.querySelector('h2').textContent=title;dialog.querySelector('p').textContent=text
 dialog.querySelector('[value=yes]').textContent=yes;moneyWords(dialog);dialog.returnValue=''
 dialog.showModal()
 return new Promise(y=>dialog.addEventListener('close',()=>y(dialog.returnValue==='yes'),{once:true}))
}
function paintCharacter(b,heroId=hero){
 paintGrowth(b,heroId)
 document.documentElement.style.setProperty('--hero',colors[heroId])
 all('.name').forEach(el=>el.textContent=heroes[heroId])
 $('.skill').textContent=techniques[heroId][b.move]
 $('#heroLevel').textContent=Words.t('LV ')+b.level
 $('#heroRole').textContent=cap(b.role)
 $('#heroLine').textContent=b.line
 const skinName=catalog('look',heroId,0,live.active&&!!live.account?.inventory).find(r=>r[0]==='skin'&&r[1]===b.skin)?.[2]||Words.t('Classic')
 $('#characterName').setAttribute('aria-label',Words.t('EDIT')+' '+heroes[heroId]+', '+techniques[heroId][b.move]+', '+skinName)
 $('#kitAbility').innerHTML=symbol(skillIcons[b.move])+'<b>'+techniques[heroId][b.move]+'</b><small>'+cap(b.boss>=0&&courses[b.boss][5]===heroId?Words.t('Boss'):skinName)+'</small>'
 let gear=b.gear,skin=b.skin
 if(b.boss>=0&&courses[b.boss][5]===heroId){gear=5+b.boss;skin=6+b.boss%3}
 if(gl)suit(heroId,skin) // on its way before a match asks for it
 Object.assign(gearPreview,{h:heroId,skin,gear,trail:b.trail,signature:catalog('mastery',heroId,0,live.active&&!!live.account)[0][2]>=100})
}
function updateWallet(){paintMoney();paintCharacter(bookData)}
function paintMoney(){
 ownHero()
 bookData=playerBook()
 const available=!live.active||!!live.account?.inventory
 for(const [key,n] of [['coin',bookData.coins],['diamond',bookData.gems]]){
  const el=$('#'+key);if(!el)continue
  el.disabled=!available||!!live.queue
  el.classList.toggle('long',n>9999)
  el.innerHTML=symbol(key)+'<span>'+(available?n:'\u2013')+'</span>'
 }
}
// parts cuts the bar into that many steps.
function tinyBar(n,total,parts=0){
 return '<div class="meter"'+(parts?' style="--n:'+parts+'"':'')+'><i style="width:'+clamp(100*n/total||0,0,100)+'%"></i></div>'
}
// active: true or false makes a toggle, null a plain button.
const button=(group,id,label,active=null,disabled=false,extra='')=>'<button data-do="'+group+'" data-id="'+id+'" class="'+extra+'" '+(typeof active==='boolean'?'aria-pressed="'+active+'" ':'')+(disabled?'disabled':'')+'>'+label+'</button>'
// The button of ui.css. look: gold, aqua, red, big, wide, square, tile. off: true, or the reason in words.
const slab=(cmd,id,label,look='',off=false,active=null)=>button(cmd,id,label+(typeof off==='string'&&off?'<small>'+safe(off)+'</small>':''),active,!!off,'slab '+look)
const badge=n=>n===true?'<i class="badge up" role="img" aria-label="'+Words.html('Upgrade ready')+'"></i>':n==='new'?'<i class="badge new" role="img" aria-label="'+Words.html('New')+'"></i>':n?'<i class="badge">'+(n>99?'99+':n)+'</i>':''
const priceName=(n,gems)=>safe(gems?n===1?Words.t('1 diamond'):Words.format('{0} diamonds',n):Words.format('{0} coins',n))
const price=(n,gems=false,tiny=false)=>'<span class="price" role="img" aria-label="'+priceName(n,gems)+'">'+symbol(gems?'diamond':'coin')+n.toLocaleString('en-US',tiny?{notation:'compact'}:{})+'</span>'
const option=(key,title,disabled=false)=>'<option value="'+key+'" '+(disabled?'disabled':'')+'>'+safe(title)+'</option>'
const heading=(a,b='')=>'<h2>'+cap(a)+' <em>'+cap(b)+'</em></h2>'
const strip=content=>'<div class="strip">'+content+'</div>'
const selectors=(options,selected)=>'<div class="tabRow">'+options.map(([k,t])=>button('switch',k,t,k===selected,false,'slab')).join('')+'</div>'
const primary=(cmd,id,label,inactive=false)=>button(cmd,id,label,null,inactive,'primary slab gold big')
const helper=text=>'<p class="helper">'+text+'</p>'
const grid=items=>'<div class="list">'+items.join('')+'</div>'
const loginPrompt=()=>!live.loading&&!live.app?primary('connect',0,Words.t('TRY AGAIN')):live.loading?heading(Words.t('Connecting…')):
 ('<button type="button" class="googleSign" data-do="google">'+Words.html('Sign in with Google')+'</button>')+
 ('<form id="login" novalidate><label>'+Words.html('EMAIL')+'<input name="email" type="email" autocomplete="email" maxlength="254" placeholder="name@example.com" required></label>')+
 ('<label>'+Words.html('PASSWORD')+'<input name="password" type="password" autocomplete="current-password" minlength="6" maxlength="128" required><button type="button" class="slab" data-do="peek">'+Words.html('SHOW')+'</button></label>')+
 ('<div class="strip"><button type="submit" class="primary slab gold" value="sign">'+Words.html('SIGN IN')+'</button><button type="submit" class="slab" value="new">'+Words.html('CREATE ACCOUNT')+'</button></div></form>')
function rewardTag(n,gems=false){
 const kind=gems?'diamond':'coin'
 return '<span class="rewardTag" role="img" aria-label="Earn '+n+' '+kind+(n===1?'':'s')+'">+'+n+symbol(kind)+'</span>'
}
function priceTag(n,gems=false){
 const kind=gems?'diamond':'coin'
 return '<span class="priceTag" role="img" aria-label="'+priceName(n,gems)+'">'+symbol(kind)+n+'</span>'
}
function spend(title,desc,action,amount,gems=false,exchange=0){
 const answer=ask(title,desc,action)
 const line=$('#question p')
 line.insertAdjacentHTML('beforeend','<span class="spendLine">'+priceTag(amount,gems)+(exchange?Words.t(' for ')+priceTag(exchange,!gems):'')+'</span>')
 return answer
}
function ultLabSheet(){
 const rows=heroes.slice(0,PRICED).map((name,i)=>{
  const [ult]=catalog('attributes',i,0,false)[0]
  const selected=(ultLab.code>>(2*i))&3
  return '<div class="ultRow" role="group" aria-label="'+name+' takedowns or catches to charge">'+
    '<strong style="color:'+colors[i]+'">'+name+'</strong><span>'+safe(ult)+'</span>'+
    [1,2,3].map(n=>button('ultCost',i*4+n,n,selected===n)).join('')+'</div>'
 }).join('')
 return ('<div class="ultEditor"><div><b>'+Words.html('HITS OR CATCHES')+'</b>')+
  button('ultToggle',0,ultLab.active?Words.t('TESTING ON'):Words.t('TESTING OFF'),ultLab.active)+'</div>'+
  rows+helper(Words.t('Only against bots and in games with friends. No prizes.'))+
  strip(button('ultReset',0,Words.t('RESET DEFAULTS'))+primary('ultDone',0,Words.t('DONE')))+'</div>'
}
// Which wallet and locker the pages show. It never opens a page.
function useAccount(use){
 if(live.active===use||use&&(!accountAllowed()||live.familyId))return
 if(!use)kind=casualEvent
 else{const p=picks();casualEvent=[p.rotation,p.favorite,playground,deathmatch,lastChance].includes(kind)?kind:0;live.kind='casual'}
 live.active=use;live.error=''
 if(use){initLive();ensureLocker()}
}
function switchAccount(use){
 if(use&&(!accountAllowed()||live.familyId))return
 if(live.queue||working||zipBusy)return
 roomTrail.length=0
 if(live.active===use&&view==='setup'&&tab==='match'&&(!use||live.account?.inventory))return
 useAccount(use)
 tab='match';lookMode='skin';subtab='attributes'
 if(view==='setup')entryPage='match'
 if(use){initLive();ensureLocker()}
 openSheet(tab)
}
// Page files add their own commands: actions.name=(id,key,node)=>... Return true to draw the page again.
const actions={}
// A page comes in from the side its tab is on, part after part. The same page drawn again stays still, and a choice inside
// a page (like ULTIMATE in LOADOUT) moves only what is under that choice.
let shownPage='',shownRank=0
function slideIn(sheet){
 const [sec,name]=spot(tab),inner=tab==='kit'||tab==='fit'?quickOpen():tab==='profile'?profileTab:tab==='store'?shopMode:''
 const page=tab+'/'+sec+'/'+(sec==='heroes'?'':name),key=page+'/'+inner,rank=Object.keys(sections).indexOf(sec)*10+(sections[sec]?.tabs.findIndex(t=>t[0]===name)??0)
 if(key===shownPage)return
 const same=shownPage.startsWith(page+'/'),side=same?0:rank<shownRank?-1:1
 shownPage=key;shownRank=rank
 if(reduced.matches||document.hidden)return
 const parts=sheet.children.length===1?sheet.firstElementChild.children:sheet.children
 let i=0,last
 for(const el of parts){
  if(same&&el.querySelector('[aria-pressed]')&&!i&&el!==parts[parts.length-1])continue
  last=el.animate?.([{opacity:0,translate:side?side*22+'px 0':'0 10px'},{opacity:1,translate:'0 0'}],{duration:200,delay:Math.min(i++,5)*32,easing:'cubic-bezier(.2,.9,.3,1)',fill:'backwards'})
 }
 if(last)last.onfinish=paintRail // a slow phone comes to rest later than the timer of openSheet
}
// Phones hide the bar of a list until a finger moves it. Ours stands at the edge of every list that goes on, as on Android.
const rail=document.createElement('i'),lists='#sheet,#sheet :is(.heroMenu,.lookGrid,.techList,.moveCards,.levelStats,.trainGrid,.shelf,.guidePage,.modeWall,.explain,.medals,.profileScroll,.frames,.inventory,.ladder)'
rail.id='rail';rail.hidden=true;rail.setAttribute('aria-hidden','true');$('#setup').append(rail)
function paintRail(){
 const el=view==='setup'&&[...document.querySelectorAll(lists)].find(e=>e.scrollHeight-e.clientHeight>6&&/auto|scroll/.test(getComputedStyle(e).overflowY))
 rail.hidden=!el
 if(!el)return
 const r=el.getBoundingClientRect(),n=el.clientHeight/el.scrollHeight,edge=$('#sheet').getBoundingClientRect().right-7
 rail.style.cssText='left:'+Math.min(r.right+2,edge)+'px;top:'+(r.top+5)+'px;height:'+(r.height-10)+'px;--n:'+100*n+'%;--at:'+100*el.scrollTop/(el.scrollHeight-el.clientHeight)+'%'
}
addEventListener('scroll',paintRail,true);addEventListener('resize',paintRail)
function openSheet(page=tab){
 if(view!=='setup')return
 requestAnimationFrame(paintRail);setTimeout(paintRail,420) // now, and where the parts come to rest
 if(live.familyId){
  if(page==='team')return
  live.active=['kit','profile','store','bag','missions','fit'].includes(page)
 }
 if(heroLesson&&(live.queue||page!==tab||live.active&&!live.account?.inventory))closeLesson()
 if(showcase&&(live.queue||page!==tab||live.active&&!live.account?.inventory))hideGallery()
 if(live.queue)page='match'
 if(live.active&&!live.account?.inventory&&page!=='settings'&&page!=='guide')page='match'
 const old=tab
 if(page!=='settings'){ultLab.open=false;ultLab.taps=0}
 $('#setup').classList.toggle('ultPage',ultLab.open)
 if(page==='match'&&!live.queue) courtForMode()
 if(page!=='profile')guest=null
 if(old!==page){previewLevel=0;roomEpoch++;tryOn=null;screenAt=performance.now();trialFrame=-1;$('#tip').textContent=''}
 tab=page
 paintNav(page)
 updateWallet()
 const b=bookData,empty=live.active&&!live.account?.inventory,sheet=$('#sheet')
 $('#setup').classList.toggle('quick',page==='match'&&!empty&&!live.queue)
 $('#setup').classList.toggle('searching',!!live.queue)
 $('#setup').classList.toggle('rankSearch',!!live.queue?.ranked)
 $('#setup').classList.toggle('inLobby',page==='team')
 $('#teamCourt').hidden=page!=='team'
 if(page!=='team')$('#teamCourt').replaceChildren()
 $('#setup').classList.toggle('leaderboard',page==='leaders')
 $('#setup').classList.toggle('goalsPage',['missions','bag'].includes(page)&&!awardActive)
 $('#setup').classList.toggle('playerPage',page==='profile')
 $('#setup').classList.toggle('lockerPage',page==='kit')
 $('#setup').classList.toggle('fitPage',page==='fit')
 if(emoteStudio&&page!=='kit'&&page!=='store')exitEmotes()
 if(page==='kit')lockerControls(b,empty)
 $('#setup').classList.toggle('marketPage',page==='store')
 for(const btn of all('#setup .prev,#setup .next'))btn.disabled=!!live.queue
 if(page==='tour'||page==='fit'&&fit?.back==='tour')for(const btn of all('#setup .prev,#setup .next'))btn.disabled=true
 if(page==='team'){sheet.replaceChildren();sheet.dataset.page=page;draft.open();return}
 draft.see()
 $('#characterName').disabled=empty||!!live.queue
 const panels={fit:fitSheet,match:matchSheet,kit:gearSheet,tour:tourSheet,settings:settingsSheet,missions:goalsSheet,profile:profileSheet,
   store:storeSheet,leaders:rankSheet,bag:bagSheet,guide:guideSheet}
 const held=sheet.contains(document.activeElement)?document.activeElement.dataset:null
 sheet.innerHTML=panels[page](b)
 if(held?.do)[...sheet.querySelectorAll('[data-do="'+held.do+'"]')].find(n=>n.dataset.id===held.id)?.focus({preventScroll:true})
 if(!['profile','match'].includes(page))moneyWords(sheet)
 else sheet.querySelectorAll('.helper,.priceTag,.bagChance').forEach(moneyWords)
 sheet.dataset.page=page
 if(page==='missions'||old==='missions')music()
 if(old!==tab)sheet.scrollTop=0
 slideIn(sheet)
 if($('#login'))$('#login').onsubmit=signIn
 for(const [key,value] of Object.entries({court,world:page==='tour'?tourRoute()[0][0]:0})){
  const node=$('#'+key);if(node)node.value=value
 }
 if($('#connection')){$('#connection').textContent=onlineNote();$('#connection').classList.toggle('online',fresh()&&!barred())}
 if($('#find'))$('#find').disabled=matchUnavailable()
 if(page==='profile'||page==='fit'||page==='store'||page==='missions'&&goalsMode==='prestige'||page==='match'&&guestMode())mountPortraits()
 if(page==='bag')bindZip()
 if(!live.active)saveLocal()
}
// The short names older callers use for the pages of the table below.
const pageAt={match:'play/modes',tour:'play/tour',team:'play/lobby',kit:'heroes/upgrade',store:'shop/today',bag:'rewards/bags',missions:'rewards/missions'}
function navigate(page){
 if(pageAt[page])return visit(pageAt[page])
 if(working||live.queue||zipBusy)return
 if(live.active&&!live.account?.inventory&&!['settings','guide'].includes(page))return
 if(page!==tab){
  const i=roomTrail.indexOf(page)
  if(page===entryPage)roomTrail.length=0
  else if(i>=0)roomTrail.length=i
  else if(tab!=='fit')roomTrail.push(tab)
 }
 if(page==='profile')profileTab='achievements'
 openSheet(page)
}
// Looks 32 and up are worn with a code of their own, see Skins.equip.
const wearCode=(kind,id)=>kind==='skin'&&id>31?id+80:id
async function changeBook(command,id,callback,person=hero){
 if(working)return false
 working=true;$('#setup').classList.add('saving')
 try{
  // Only device-local World Tour rivals remain in a linked Practice queue.
  const rival=command==='receipt'&&catalog('award')[0]?.[1]===13
  if(!live.active&&practiceOwner&&command!=='boss'&&!rival)throw Error(Words.t('Go online to change this account.'))
  const wasLive=live.active,session=live.generation
  const ok=wasLive?await liveAction(command,id,person,()=>{
   $('#setup').classList.remove('saving')
   updateWallet();openSheet()
  }):operate(command,person,id)
  if(wasLive&&(session!==live.generation||!live.active))return false
  if(!ok)throw Error(Words.t('That did not work. Check your coins and level.'))
  if(!wasLive)saveLocal()
  if(command.startsWith('open'))localStorage.openedBag='yes'
  updateWallet()
  if(callback)callback()
  else openSheet()
  return true
 }catch(e){
  tip(Words.t(e.message));if(view==='setup'&&$('#reward').hidden)openSheet()
  return false
 }finally{working=false;$('#setup').classList.remove('saving');queueMicrotask(showInvitation)}
}
function guideSheet(){
 // Three short courses. The gold one starts at the beginning, every step can be done alone.
 const rows=catalog('lessons'),notes=[Words.t('What you need in your first match.'),Words.t('Tricks for your throws and catches.'),Words.t('You were hit? This is how you play on.')]
 return '<div class="guidePage">'+notes.map((note,k)=>{
  const list=rows.filter(r=>r[0]===k)
  return '<section class="course"><header><h3 class="title">'+list[0][1]+'</h3><p class="line">'+note+'</p></header>'+slab('course',list[0][2],symbol('play')+Words.t('START'),k?'aqua':'gold')+
   '<div class="steps">'+list.map(([,,id,name],i)=>slab('drill',id,'<i>'+(i+1)+'</i><span>'+name+'</span>')).join('')+'</div></section>'}).join('')+'</div>'
}
actions.drill=id=>{teach(id,true)}
actions.course=id=>{teach(id)}
function roomEvents(){
 navEvents()
 $('#heroDemo').onclick=()=>{
  if(tab==='fit')return fitLesson(0)
  const h=tab==='tour'?tourRoute()[0][2]:hero,b=playerBook(h)
  playLesson(0,h,b.skin,b.gear,b.level)
 }
 $('#characterName').onclick=startFit
 $('#lockerLevel').onclick=$('#editLevel').onclick=toggleGrowth
 $('.character .prev').onclick=()=>choose(-1);$('.character .next').onclick=()=>choose(1)
 $('#sheet').oninput=e=>{
  const el=e.target
  if(el.id==='group')live.group=el.value=el.value.toUpperCase().replace(/[^A-HJ-NP-Z2-9]/g,'')
  if(el.id==='nickname'){el.value=el.value.replace(/[^A-Za-z0-9_-]/g,'');localStorage.nick=el.value}
 }
 $('#sheet').onchange=e=>{
  const el=e.target,id=el.id,v=el.value
  if(id==='court'){
   court=+v;choose(0);return
  }else if(id==='world'){
   const [route,...venues]=tourRoute(),start=venues[+v][0]
   tourStage=start+clamp(route[6]-start,0,14)
  }
  else return
  fx(14);openSheet()
 }
 $('#sheet').onclick=async e=>{
  const node=e.target.closest('[data-do]')
  if(!node||node.disabled||working||zipBusy)return
  const cmd=node.dataset.do,key=node.dataset.id,id=+key
  if(turn.open)return
  if(!['open','cancel','connect'].includes(cmd))clickSound()
  if(Object.hasOwn(actions,cmd)){if(actions[cmd](id,key,node)===true)openSheet();return}
  switch(cmd){
   case 'goto':return navigate(key)
   case 'visit':return visit(key)
   case 'resetSave':return resetSave()
   case 'google':return googleLogin()
   case 'friends':return openFriends()
   case 'tutorial':return teach()
   case 'peek':{
    const p=$('#login input[name=password]')
    p.type=p.type==='password'?'text':'password';node.textContent=p.type==='password'?Words.t('SHOW'):Words.t('HIDE');return
   }
   case 'connect':return switchAccount(true)
   case 'entry':return choosePlayer(false)
   case 'personalize':return editIdentity()
   case 'logout':{
    if(live.busy||live.queue)return
    if(await ask(Words.t('Switch account?'), Words.t('Your progress stays with this account.'), Words.t('SWITCH ACCOUNT'))){
     try{await signOut();choosePlayer(true)}catch{tip(Words.t('Could not sign out. Try again.'))}
    }
    return
   }
   case 'cancel':leaveQueue();break
   case 'switch':
    if(tab==='match'){live.kind=key;if(live.kind!=='casual')casualEvent=0;if(live.kind==='private'&&!live.group)live.group=roomKey()}
    if(tab==='kit'){subtab=key;previewLevel=0}
    if(tab==='store')browseMarket(key,marketHero)
    if(tab==='missions'){
     goalsMode=key
     if(key==='pass')selectedSeason=passLeft=-1
     if(key==='prestige')prestigeHero=hero
    }
    break
   case 'editName':return playerEntry(false)
   case 'profileTab':profileTab=key;trialFrame=-1;return openSheet('profile')
   case 'pinSlot':return selectPinSlot(id)
   case 'medal':{
    const selected=$('.rareShowcase [aria-pressed=true]')
    if(selected)return saveMedalPin(+selected.dataset.id,id)
    const [,name,n,total,goal]=catalog('achievements')[id]
    if(guest){$('#medalNote').textContent=name+'  /  '+goal.split(' / ')[0];return}
    $('#medalNote').innerHTML=safe(goal)+'  ('+n+' / '+total+')'+(id<8&&n>=total&&bookData.title!==name?slab('useTitle',id,Words.t('USE TITLE')):'')
    return
   }
   case 'previewFrame':trialFrame=id;return openSheet('profile')
   case 'frame':{
    const row=catalog('look').find(r=>r[0]==='frame'&&r[1]===id)
    if(!row[3]&&!await spend(row[2],Words.t('Buy this frame?'),Words.t('BUY'),row[5]))return
    return changeBook(cmd,id,()=>{if(!row[3])fx(15);openSheet()})
   }
   case 'ultCost':{
    const h=id>>2,n=id&3
    if(h<0||h>=PRICED||!n)return
    ultLab.code=(ultLab.code&~(3<<(2*h)))|n<<(2*h)
    applyUltRules(true);break
   }
   case 'ultToggle':applyUltRules(!ultLab.active);break
   case 'ultReset':ultLab.code=tuneCosts(0);applyUltRules(false);break
   case 'ultDone':
   case 'ultOpen':ultLab.open=cmd==='ultOpen';$('#sheet').scrollTop=0;break
   case 'stickMode':localStorage.stick=key;break
   case 'toggle':
    if(key==='sound')$('#sound').click()
    else if(key==='lab')localStorage.lab=localStorage.lab==='yes'?'no':'yes'
    else localStorage[key]=localStorage[key]==='no'?'yes':'no'
    break
   case 'pads':return editPads()
   default:return changeBook(cmd,id)
  }
  openSheet()
 }
}
