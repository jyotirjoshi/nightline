# NightLine

[Play the browser rehearsal](https://nightline-jj26.vercel.app/) · MIT · Twilio Voice AI Hackathon

A railway operator, a vanishing signal and one train still out in the dark. Listen for what the operator leaves unsaid. The last decision on the phone is a rhythm.

[Watch the real Twilio Client call](https://nightline-jj26.vercel.app/#call)

The 34-second edit shows a real WebRTC session with silent input and keypad choices. The visualizer uses the remote audio track. The call reached the tunnel gate. The media upgrade then returned HTTP 401. The server now checks signed HTTPS and WSS forms of the same endpoint, with and without a trailing slash. The final signal still needs another real call test. No telephone-network call is shown.

## Play

Use the prompts or type your own reply. Read back the transcript, restart and try another route. The web version lets you choose a signal. On the intended phone route you make the signal yourself.

## Run locally

Use Node 22+, run `npm ci` then `npm test`. To play locally run `python -m http.server 4177 --bind 127.0.0.1` in a clean checkout and visit http://127.0.0.1:4177. This static server runs the browser rehearsal only. Never serve a directory containing private credentials.

## Inside the call

1. api/call.js validates the Twilio signature. TwiML Gather accepts speech or a digit. story.js ranks the reply against scene-specific examples. The operator has authored dialogue and a bounded set of states. There is no generative model.
2. Connect Stream opens a bidirectional Twilio Media Stream to api/radio.mjs and radio.cjs. The server validates the upgrade and processes 8 kHz mu-law frames. pulse.js detects separated bursts. DTMF 3 provides a keypad alternative.
3. Audio responses in voice/ are synthetic speech. The test exercises the local WebSocket path with simulated audio. Noise and compression on actual calls may affect detection.

## Connect a number

Deploy the root on Vercel with WebSocket support. Configure NIGHTLINE_HOST as the bare production hostname and TWILIO_AUTH_TOKEN as a server secret. Set a Twilio voice number's incoming webhook to POST https://YOUR-HOST/api/call. Test speech, silence, keypad and signal timing from a permitted caller. Set TWILIO_NUMBER in international E.164 format before testing. Only signed inbound calls to this number or from Twilio Client identities in the account are accepted. Set PUBLISH_LINE=yes only when ready to display the public game line. Redeploy after changing variables. Check trial caller restrictions and usage limits before opening access.

The original YouTube video shows the browser rehearsal. The deployed server passed a signed synthetic test across speech, keypad, and WebSocket routes. The test received 69,947 bytes of closing audio after a keypad signal. This verifies the server side only. Twilio trial restrictions may limit callers. The phone number is provided privately to judges.

## Credits

Created for Jyotir Joshi with OpenAI Codex. The agent developed the concept, story, artwork in code, interface, implementation, tests and documentation and assisted with deployment. Voice clips and preview narration use synthetic speech.
