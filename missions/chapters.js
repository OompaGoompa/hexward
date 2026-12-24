/* The career map. Contracts point at a chapter with `ch`, which is a position in this list,
   so add new chapters at the end and set where they appear with CHAPTER_ORDER.
   needs: contracts that must be solved before the chapter opens.
   skill: which bar the chapter fills on the training record. */
window.CHAPTERS = [
  { name: 'Networks', tier: 'Foundations', from: 'A', to: 'E', needs: [], skill: 'Networks', blurb: 'Learn how devices use addresses and names to communicate.' },
  { name: 'Defence', tier: 'Foundations', from: 'F', to: 'K', needs: ['E'], skill: 'Defence', blurb: 'Control access, check files for changes and filter suspicious email.' },
  { name: 'Red team', tier: 'Foundations', from: 'L', to: 'T', needs: ['K'], skill: 'Attack', blurb: 'Attack with permission, then fix what you broke.' },
  { name: 'Response', tier: 'Foundations', from: 'U', to: 'Z', needs: ['T'], skill: 'Response', blurb: 'Spot intruders, contain them, rebuild.' },
  { name: 'On the wire', tier: 'Advanced', needs: ['K'], skill: 'Networks', foe: 'eel', blurb: 'Raw bytes, forged replies, stolen routes and hidden tunnels.' },
  { name: 'Breach lab', tier: 'Advanced', needs: ['T'], skill: 'Attack', foe: 'wasp', blurb: 'Deeper authorised attacks, and the code that stops each one.' },
  { name: 'Threat hunting', tier: 'Expert', needs: ['Z'], skill: 'Response', foe: 'crow', blurb: 'Find intruders that no alarm has caught.' },
  { name: 'Architect', tier: 'Expert', needs: ['Z'], skill: 'Engineering', foe: 'moth', blurb: 'Build cloud, crypto and AI systems that hold.' },
  { name: 'Boot camp', tier: 'Beginner', needs: [], skill: 'Coding', blurb: 'Start with 1. Each drill unlocks the next. If you already know Python, you can start with A in Networks.' },
  { name: 'The last contract', tier: 'Master', needs: ['W6', 'B8', 'H8', 'C9'], skill: 'Response', foe: 'magpie', blurb: 'Finish the four required contracts listed below to unlock the final challenge.' },
  { name: 'People and privacy', tier: 'Foundations', needs: ['K'], skill: 'Defence', blurb: 'Passwords, passkeys, trackers and Wi-Fi.' },
  { name: 'Safe software', tier: 'Advanced', needs: ['T'], skill: 'Engineering', blurb: 'Build and ship code that people can trust.' }
];
/* the order players see them in */
window.CHAPTER_ORDER = [8, 0, 1, 10, 2, 3, 4, 5, 11, 6, 7, 9];
/* difficulty of the first 26 contracts, 1 to 10. Newer contracts carry their own `lvl`. */
window.LEVELS = { A: 1, B: 1, C: 2, D: 2, E: 3, F: 3, G: 3, H: 3, I: 3, J: 3, K: 4, L: 4, M: 4, N: 4, O: 4, P: 5, Q: 5, R: 4, S: 4, T: 6, U: 5, V: 5, W: 5, X: 6, Y: 6, Z: 6 };
