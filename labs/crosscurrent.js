/* Port Meridian · cross-district secondments during storm season.
   Synthetic events and local exercise policies only. */
window.CROSS_DISTRICTS=[
  {area:'Waterfront',client:'Gull Point Ferries',index:2,actor:'Mira',old:'Dispatcher',role:'Pier host',
    restricted:'Crew manifest',needed:'Boarding list',feed:'Departure board',verb:'read',
    outage:'The board still shows 06:10. Passengers are waiting for the 06:40 ferry.',
    live:'The board shows 06:40. The purser clears the ferry to sail.',event:'By the time the tide rises, the terminal has lost its primary link.'},
  {area:'Heights',client:'Oxbow Museum',index:1,actor:'Sol',old:'Registrar',role:'Gallery guide',
    restricted:'Loan valuations',needed:'Tour calendar',feed:'Gallery guide',verb:'update',
    outage:'Visitors are waiting under the portico. The gallery screen shows yesterday’s tours.',
    live:'The gallery screen lists today’s tours. The queue moves indoors.',event:'Runoff has flooded the cable tunnel under the museum steps.'},
  {area:'Foundry',client:'Silverline Post',index:2,actor:'Jae',old:'Accounts clerk',role:'Sorter',
    restricted:'Supplier invoices',needed:'Parcel queue',feed:'Sorting lane',verb:'update',
    outage:'Parcels are stacking up at the depot. The scanner has yesterday’s routing list.',
    live:'The scanner has the new list. The conveyor starts and parcels move again.',event:'Wind damage has interrupted the depot’s primary data circuit.'},
  {area:'Exchange',client:'Harbour Radio',index:2,actor:'Paz',old:'Producer',role:'Presenter',
    restricted:'Guest contacts',needed:'Studio schedule',feed:'Bulletin relay',verb:'read',
    outage:'The station is repeating an old bulletin. The new recording is on standby.',
    live:'The relay carries the current bulletin. The station confirms playback.',event:'The storm has cut the studio’s primary connection to the relay.'}
];
