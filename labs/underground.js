/* Port Meridian's fictional defensive league. All traces are independent
   rehearsals. Policies and points belong to the game. */
window.UNDERGROUND_LEAGUE={
  teams:[
    {name:'Kestrel',captain:'Rin',colour:'#ff9769',look:{skin:2,hair:2,cut:2,jacket:1,dye:4,gear:1},
      line:'If a sensor calls twice, I want to hear it twice. I’ll take an extra page over a missed outage.',
      style:'Counts every delivery, including repeated event IDs.'},
    {name:'Lantern',captain:'Noor',colour:'#bfa7ff',look:{skin:1,hair:4,cut:4,jacket:2,dye:2,gear:2},
      line:'My crew has one engineer on duty. I wait for one more signal before I wake them.',
      style:'Waits for one more distinct event than the brief requires.'}
  ],
  rounds:[
    {title:'Ghost train',site:'Tram depot',event:'SIGNAL LOST',unit:'Cab',group:'Line',by:0,minutes:5,limit:3,
      intro:'An empty train just lit up half the board. The depot suspects its relay delivered the same warning twice. Which cabs need an engineer?',
      lesson:'A forwarded copy can look like another failure. Stable event IDs let us separate delivery volume from distinct reports.'},
    {title:'Breakwater',site:'Ferry pier',event:'FEED LATE',unit:'Gate',group:'Pier',by:1,minutes:2,limit:2,
      intro:'Rin takes you to the pier. The departure boards share a feed. Look for trouble across an entire pier, even if it appears at different gates.',
      lesson:'A shared dependency can fail across several gates. A rule scoped to one gate can miss the combined signal.'},
    {title:'Darkroom',site:'Museum vault',event:'COPY FAILED',unit:'Vault',group:'Wing',by:0,minutes:10,limit:2,
      intro:'Noor opens the museum archive. A scheduled rehearsal shares the backup log with live copies. Find the vaults that need help.',
      lesson:'A rehearsal has a different purpose from a live copy. Keep the evidence, but apply the agreed scope when deciding whom to page.'},
    {title:'Open channel',site:'City radio',event:'AUDIO GAP',unit:'Studio',group:'Band',by:1,minutes:5,limit:3,
      intro:'The teams exchange anonymous counts and build one broadcast desk. Listeners change studios without changing bands. Protect each band as a whole.',
      lesson:'Grouping by band captures interruptions across studios. A shared summary can coordinate the response without distributing raw logs.'},
    {title:'Last train',site:'Night depot',event:'SENSOR OFF',unit:'Train',group:'Line',by:0,minutes:2,limit:3,
      intro:'Both captains stand back. Your desk alone decides which trains need an inspection before the last run. The boundary minute counts.',
      lesson:'A rolling interval moves with each observation. A burst can cross a clock boundary and still meet the local rule.'}
  ],
  decor:[
    {name:'Neon',items:['Glacier','Sunset','Ultraviolet'],gate:20},
    {name:'Desk',items:['Twin CRTs','Waveform','Hologram'],gate:40},
    {name:'Wall',items:['Transit map','Skyline','Constellation'],gate:60}
  ]
};
