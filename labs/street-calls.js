/* One optional interruption per district. The contact source matters
   even when a report turns out to be genuine. */
window.STREET_CALLS=[
  {name:'Fare change',report:'Someone put a new QR sticker over the ferry fare sign. The line is growing. Where do I check it?',
    options:['The terminal number in our staff directory','The help line printed on the sticker','The payment page on the new code'],
    reply:'Terminal staff confirm that no sticker replacement was scheduled.',
    response:['Flag the sign, direct passengers to the staffed booth and report the location.','Tell everyone their cards were stolen.'],
    why:'The operator confirmed an unauthorised change. That justifies protecting the queue. We have no evidence of stolen cards.'},
  {name:'Gallery invoice',report:'An email says the moon exhibit payment is late and lists a new bank account. Who can verify the change?',
    options:['The supplier contact already in our purchasing records','The sender on the email thread','The collections number in the attachment'],
    reply:'The supplier says the bank details have never changed.',
    response:['Pause the payment and refer the message to finance and security.','Forward the new instructions to purchasing for payment.'],
    why:'A known supplier contact contradicted the change. Keep the message for the investigation.'},
  {name:'Redelivery fee',report:'A text says a shipment is stuck. It asks for a redelivery fee. How can I check the shipment?',
    options:['Use our saved carrier portal and original tracking number','Follow the tracking link in the text','Call the driver number in the text'],
    reply:'The carrier portal shows that delivery failed. It offers a free collection and lists no fee.',
    response:['Use the portal to book collection and report the unexpected fee request.','Pay via the text because the delivery really did fail.'],
    why:'A true detail does not authenticate the message. Handle the real delay through the verified portal.'},
  {name:'Studio reset',report:'An unexpected email says my studio account needs a reset before the evening show. Where do I check?',
    options:['The service desk in our internal directory','The phone number in the email','The reset link beside the station logo'],
    reply:'The internal desk confirms an account reset is required. It directs you to the usual staff portal.',
    response:['Open the usual staff portal independently and complete the reset.','Ignore the confirmed reset because the email was unexpected.'],
    why:'An urgent request can be genuine. Verify through a trusted channel and complete the work there.'}
];
