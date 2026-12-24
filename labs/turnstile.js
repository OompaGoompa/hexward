/* Gull Point's booking desk. Each input represents a decision already
   made by trusted server code. The exercises have no live endpoints. */
window.TURNSTILE_LABS = (function(){
  'use strict';
  const labels={
    signed_in:'Identity verified',current:'Session still valid',session_ok:'Current verified session',
    owner:'Owns this booking',crew:'Has the crew role',assigned:'Assigned to this sailing',
    post:'Request uses POST',csrf_ok:'CSRF check passed'
  };
  const notes={
    signed_in:'The server verified the traveller’s identity.',
    current:'The server checked expiry and revocation. A remembered identity alone is insufficient.',
    session_ok:'The server has checked identity and session validity for this request.',
    owner:'The server compared the passenger account with this booking’s owner.',
    crew:'The staff directory confirms the crew role.',
    assigned:'The duty roster assigns this person to this sailing.',
    post:'This booking app accepts changes via POST only. The method alone never grants access.',
    csrf_ok:'The framework validated a cross-site request forgery (CSRF) token for this session. This is independent of ownership.'
  };
  const releases=[
    {title:'Closing time',name:'open_account',pay:160,fields:['signed_in','current'],
      brief:'A remembered identity can outlast a session. Open the account only when the identity is verified and the session is still valid.',
      old:'signed_in',hint:'Both conditions must hold. Join them with and.',
      expected:x=>x.signed_in&&x.current,
      lesson:'The server checks expiry and revocation on each request. A past sign-in alone cannot establish a current session.'},
    {title:'Private receipt',name:'read_receipt',pay:190,fields:['session_ok','owner'],
      brief:'The receipt page is closed for maintenance. Restore it for the booking owner with a current verified session. Everyone else stays out.',
      old:'False',hint:'Use both fields. True must be possible for the owner.',
      expected:x=>x.session_ok&&x.owner,
      lesson:'A session identifies the passenger. A separate ownership check decides which receipt they can read. Denying everyone breaks the service.'},
    {title:'At the gate',name:'view_pass',pay:240,fields:['session_ok','owner','crew','assigned'],
      brief:'The owner can read a pass. Add a second route for crew assigned to that sailing. Both routes require a valid session.',
      old:'session_ok and owner',hint:'Require session_ok first. In parentheses combine owner with a second path that requires both crew and assigned.',
      expected:x=>x.session_ok&&(x.owner||(x.crew&&x.assigned)),
      lesson:'The choice between owner and assigned crew belongs inside the session check. A crew badge alone does not cover every sailing.'},
    {title:'Change of plans',name:'cancel_ticket',pay:270,fields:['session_ok','owner','post','csrf_ok'],
      brief:'Only the owner may cancel. Require a valid session, a POST request and a successful CSRF check before changing the booking.',
      old:'session_ok and owner and post',hint:'All four independent requirements must be True.',
      expected:x=>x.session_ok&&x.owner&&x.post&&x.csrf_ok,
      lesson:'POST is the chosen method for this change. The framework checks the CSRF token and the server checks permission separately.'},
    {title:'Festival express',name:'reissue_ticket',pay:340,fields:['session_ok','owner','crew','assigned','post','csrf_ok'],
      brief:'Ticket reissue is open to owners or assigned crew. Every reissue needs a current session, POST and a valid CSRF check. Restore the missing route.',
      old:'session_ok and owner and post and csrf_ok',hint:'Group the two paths to permission. Put session_ok, post and csrf_ok outside that group with and.',
      expected:x=>x.session_ok&&x.post&&x.csrf_ok&&(x.owner||(x.crew&&x.assigned)),
      lesson:'Reissue and cancellation have different approvals. Tests for both permitted and denied cases protect passengers while keeping the gate moving.'}
  ];
  return {labels,notes,releases};
})();
