/* Street stories and Port Meridian's fictional loan policy. */
window.ROAM_SITES=[
  {area:'Waterfront',name:'Mira',title:'Pier host',shop:'Ferry',room:'Boarding gate',device:'ticket reader',
    story:'I can spot a regular from two piers away. Today everyone wants the little green ferry. It’s the only one with a roof deck.',
    lead:'The morning ferry landed ten minutes early. We had to open a second lane.',
    gear:'Wayfinder',perk:'A dotted trail points to the next stop on foot.',skin:2,hair:1,cut:2,dye:1},
  {area:'Heights',name:'Sol',title:'Gallery guide',shop:'Museum',room:'Moon gallery',device:'audio guide',
    story:'See the little crater on the model moon? My daughter found the dent before anyone on the restoration team.',
    lead:'A school group arrived for the moon exhibit. All our guides were in use.',
    gear:'Tram pass',perk:'Catch a tram from anywhere with the Map button.',skin:4,hair:4,cut:4,dye:2},
  {area:'Foundry',name:'Jae',title:'Sorter',shop:'Post',room:'Sorting bay',device:'parcel scanner',
    story:'That blue parcel goes around the belt once an hour. There’s nothing in it. We use it to check every turn.',
    lead:'The belt jammed on the last run. We borrowed a scanner while the line was down.',
    gear:'Dash boots',perk:'Walk faster on every street and indoors.',skin:1,hair:3,cut:1,dye:4},
  {area:'Exchange',name:'Paz',title:'Presenter',shop:'Radio',room:'Studio B',device:'field recorder',
    story:'The bell before our news bulletin is a recording of the last streetcar. My first assignment was riding it to the end of the line.',
    lead:'My producer took the studio recorder to the harbour for a live interview.',
    gear:'Pocket radio',perk:'Call the local contact from your pack, even indoors.',skin:3,hair:5,cut:5,dye:0}
];
window.ROAM_CASES=[
  {label:'Valid loan',action:'Keep it in service and log the match.',
    why:'The tag, site and time all match the approved loan. An unfamiliar device can still be authorised.',
    proof:'The owner confirms the active loan and the device passes a service check.'},
  {label:'Expired loan',action:'Pause use and ask the owner to renew or recover the loan.',
    why:'Authority ends at the return time. A familiar device still needs a current approval.',
    proof:'A new approval covers this tag, site and time before work resumes.'},
  {label:'Wrong site',action:'Hold the device here and confirm the site change with the owner.',
    why:'The tag and time match, but the loan covers another site. Check the move before use.',
    proof:'The owner records an approved transfer to this site before use.'},
  {label:'Missing record',action:'Keep it out of use and refer the missing tag to inventory staff.',
    why:'No row matches this tag. A missing record needs investigation. It does not establish malicious activity.',
    proof:'Inventory staff reconcile the physical tag and record a valid local loan before use.'}
];
