/* Fictional continuity plan. Targets and staffing are scenario inputs. */
window.NIGHT_LABS = [
  {name:'City sign-in',target:24,impact:'Three desks need this before they can reopen.',
    test:'A staff login works and a suspended test account stays blocked.',
    fallback:'Use the staffed help desk.'},
  {name:'Clinic portal',target:36,impact:'Reception is taking appointments by phone.',
    test:'Reception books and cancels a test visit without losing a phone booking.',
    fallback:'Call reception to book.'},
  {name:'Ferry pass desk',impact:'The pier is issuing paper passes.',
    test:'The purser checks a sample pass and reconciles the paper ledger.',
    fault:'Two paper passes are missing from the manifest.',
    fix:'Import the two missing passes and repeat the boarding test.',
    fallback:'Collect a paper pass at the pier.'},
  {name:'Voucher desk',impact:'The market is recording collections by hand.',
    test:'The market checks one redemption and rejects a duplicate.',
    fault:'A paper voucher still appears available after redemption.',
    fix:'Reconcile the paper redemptions and repeat the duplicate test.',
    fallback:'Bring your voucher to the market desk.'},
  {name:'Museum till',target:72,impact:'The museum has an independent till and a walk-up queue.',
    test:'The cashier sells and refunds a test ticket. The totals balance.',
    fallback:'Buy tickets at the door.'}
];
