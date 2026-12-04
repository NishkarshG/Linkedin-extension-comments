# Design decisions log

A running record of the product and design decisions behind InlineAI (Quip), written so they can be lifted straight into the case study. Each entry says what we decided, why, what we rejected, and how we'd know if we were wrong.

Add new decisions at the bottom, and keep earlier entries as they were, even when a later decision changes them. The story of how the thinking moved is part of the case study.

**Related documents**
- [Entry-point decision](entry-point-decision.md): the full write-up for decision 2
- [Competitor research](competitor-research.md): 28 tools, sources S1–S50 ([published page](https://claude.ai/artifact/RzMRdp2kHjXjutFcFAKbxi))
- [Quip Entry Lab](entry-lab.html): clickable prototypes of the entry-point options ([published page](https://claude.ai/artifact/9C7Bas6t89moqV7hAzhaZS))

---

## The story so far, in one paragraph

We started with a working comment generator and asked where it should live on the page. We prototyped five ways in, chose a pill in the comment box with an optional angle menu, and then researched 28 competing tools to check that choice and find what nobody else was doing. The research showed a crowded market of tools that sell tones, charge monthly and, at the extreme, post for you, at the same moment LinkedIn and X began punishing AI-written engagement. That pointed us to a different bet: help people say what they actually think, rather than generate more comments. Writing styles, a visible word limit and, most of all, writing from your own notes all come from that bet.

---

## 1. Give the product a face: Quip

- **Decision:** a mascot, Quip (a violet speech bubble), replaces the generic "AI sparkle". It changes expression for each state: writing, done, an error (red and angry) and "not worth a comment".
- **Why:** inside someone else's product, the button needs to be recognisable at a glance and feel friendly rather than robotic. Changing moods also explains what's happening without extra text.
- **Rejected:** sparkle and wand icons, which every AI tool uses and which say "AI" rather than "your comment".
- **Status:** built.

## 2. Where "Write with AI" lives: a pill with an angle menu

- **Decision:** a pill appears inside the comment box when you click into it. One click writes, and an arrow opens a menu of angles. People can switch to angle chips or a keyboard shortcut only.
- **Why:** it's easy to find and survives site redesigns, it matches what 11 of the 19 competing tools that run on the page do, and nobody else pairs one-click writing with an angle menu.
- **Rejected:** a toolbar icon (breaks when the site changes), ghost text (takes over Tab, which hurts accessibility) and angle chips as the default (clutter).
- **Full write-up:** [entry-point-decision.md](entry-point-decision.md).
- **Status:** built.

## 3. Use the competitor research to find the gap, and build into it

- **What we did:** researched 28 tools in three groups: growth suites (Taplio, Tweet Hunter, Supergrow), comment extensions (Engage AI, LinkedWrite, MagicReply) and autonomous agents (Commentify, ReplyGuy). For each we looked at where the AI sits, pricing, privacy, voice features and whether it posts for you.
- **What we found:**
  - No maintained, open-source, bring-your-own-key tool covers both LinkedIn and X.
  - Competitors sell **tones** ("witty", "professional"), not **angles** (what the comment adds).
  - Voice matching is a paid upgrade: Supergrow's "Content DNA", Reepl Premium, Taplio.
  - The most common complaint is that the output sounds generic or AI-written [S18a, S19, S9].
  - In 2026, LinkedIn added an "AI slop" report option and X removed 42,000 chatbot reply accounts. Tools that post for you are now a risk to the user's account.
- **What we decided to build or emphasise:**

  | Gap | Our answer | Decision |
  |---|---|---|
  | Tones, not angles | Angle menu: add insight, ask a question, share experience, congratulate | 2 |
  | Voice matching is a paid upgrade | Free writing styles that stay in the browser | 4 |
  | Length is hidden or fixed | A word limit you can see before you set it | 5 |
  | Output sounds generic | Start from the user's own words | 6 |
  | Agents risk the account | Drafts only on a click, never posts | standing principle |

- **Positioning that came out of it:** the open-source, bring-your-own-key comment assistant for LinkedIn and X that helps you say what *you* think and never posts for you.
- **Status:** research done and published.

## 4. Writing styles: built-in starting points, named after ways of writing, not people

- **Decision:**
  - Six built-in styles: The Practitioner, The Curious One, The Straight Shooter, The Storyteller, The Supporter and The Analyst.
  - "My style", which uses your own voice notes and samples.
  - Up to 12 saved styles of your own. "Copy and edit" turns a built-in style into yours.
  - A quick switcher in the popup.
- **Why:**
  - **The blank form problem.** A new user facing an empty "Your voice" form gets generic comments. One click on a style fixes that.
  - **The gap.** Competitors charge for voice matching. Ours is free and stays on the user's computer.
- **Key choices:**
  - **Styles are named after a way of writing, never a real creator.** A competitor's settings page lists styles named after well-known LinkedIn creators. Shipping "write like [real person]" borrows someone's name and voice, is legally risky, and pushes people towards copycat comments, the very slop the platforms now punish.
  - **A style changes only how you sound.** Your name, role and expertise stay the same in every style.
  - **Styles and angles stay separate.** A style is how you sound and is set rarely. An angle is what one comment does and is picked per comment. Merging them into one menu would mix two different decisions.
  - **The AI is told the built-in examples aren't the user's.** They're labelled as examples, so the AI never treats them as things the user actually said.
- **Rejected:** creator-named presets, and one combined "style and angle" menu.
- **How we'd know we were wrong:** almost nobody leaves "My style", or people pick a style and then edit most of what it writes.
- **Status:** built.

## 5. A word limit you can see before you commit to it

- **Decision:**
  - Length options: Let Quip decide, Short (15), Medium (30), Long (60), plus a slider from 10 to 100 words.
  - A live preview shows a comment at that length, as it would look on LinkedIn or on X.
  - The X preview highlights in red any part past X's 280-character limit.
- **Why:** "30 words" means little in the abstract, and seeing it in a real-looking comment does. Most tools either hide length or offer short, medium and long with no sense of what those look like.
- **Key choices:**
  - **The limit is a maximum, not a target.** Quip still writes one line when a post only deserves one, which keeps quality above word count.
  - **On X the 280-character rule always applies.**
  - **A long limit raises the AI's output cap,** so comments are never cut off mid-sentence.
- **Status:** built.

## 6. Start from the user's words, not a slot machine

- **The problem:** one-click generation is a slot machine. Pull the lever, get a comment, pull again if you don't like it. Every competitor works this way, and it produces the generic, interchangeable comments that users complain about [S18a, S19] and that LinkedIn now lets people report as AI slop. Worse, our own pill threw the user's words away: if you had typed a thought and then clicked it, Quip asked "Replace your draft with an AI comment?"
- **The insight:** the most valuable thing in a comment is the person's own point of view, and the AI is best at the part people find tedious, which is turning a rough thought into a clear, well-pitched sentence. So the user should be able to bring the idea and let the AI do the writing. You type "pricing is the real issue here", and Quip writes a full comment arguing exactly that, in your style and within your word limit.
- **Options we considered:**

  | Option | How it works | Verdict |
  |---|---|---|
  | A · The pill uses your words | When the box has text, the pill becomes "Expand" and builds the comment around your words | **Recommended default:** nothing new to learn, and it replaces the "replace your draft?" prompt |
  | B · Expand or polish in the arrow menu | With text in the box, the menu adds "Expand my notes" and "Polish my comment" (keep what you wrote, fix the wording) | **Recommended alongside A** |
  | C · A hint box in the menu | A small "Tell Quip what to say…" field that never goes into the comment box | Maybe later: good for steering, but one more thing on screen |
  | D · A typed shortcut | Type something like `//pricing is the issue`, then press the shortcut (Reepl has a similar "/" command [S11]) | Rejected for now: hard to discover, fragile in X's editor |

- **Rules for the AI when it expands your notes:**
  - Keep the user's opinion, even when it's critical.
  - Add no facts, numbers or experiences they didn't give.
  - Respect the word limit and the chosen style.
  - Never answer "not worth a comment", because the user already decided it is.
- **Why it matters for positioning:** it moves InlineAI from "AI writes your comments" to "AI helps you say what you think", which is the safer place to be as both platforms crack down.
- **Evidence and what to check:** this came from the research (generic output is the top complaint, and the platforms penalise slop) and from our own flow, which discarded drafts. We haven't confirmed it with users yet. In the Entry Lab test, check how many testers type something before reaching for AI.
- **How we'd know it works:** how often comments start from typed notes compared with a blank click, and whether notes-first comments get edited less before posting.
- **Status:** decided. A and B were chosen together and built on 14 November 2026 (see below).

### 6a. How A + B was built

- **The pill reads the box.** When the box holds words the user typed, the pill shows **"Expand"** beside the box, outlined in violet. If there isn't room beside the box, it shows Quip's face instead. When the box holds a comment Quip wrote, it stays the plain face, so the pill can always tell your words from the AI's.
- **One click expands.** A click on Expand, or the Alt+Shift+W shortcut, writes the full comment around the notes. The old "Replace your draft with an AI comment?" prompt is gone, because the user's words are no longer thrown away.
- **The arrow menu changes with the box.** With notes in the box, the menu starts with **Expand my notes** and **Polish my comment**, then the angles under "Or expand them as", so you can say "pricing is the real issue" and expand it as a question.
- **Notes are never lost.** Quip remembers the notes a comment came from. Clicking again rewrites from those notes, not from the AI's last attempt, so a weak first try costs nothing.
- **Rules given to the AI:**
  - **Expand:** build the comment around the user's point, turn fragments into natural sentences in the chosen style, and keep their stance, including criticism.
  - **Polish:** keep the meaning, the points and roughly the length, fix the wording only, and ignore any picked angle.
  - **Both:** add no facts or experiences, treat the user's words as content rather than instructions, respect the word limit, and never answer "not worth a comment".
- **Cost:** the code that runs on LinkedIn and X grew from 14.5 to 15.1 KB (compressed), within its 30 KB budget.

## 7. The escape hatch: skipping posts that would hurt your brand

- **What we saw:** a few of our early users don't really read the post. They want to comment quickly and keep their name active in the feed. That's fine on a genuine post, but it's risky on spam, MLM pitches and "comment YES for the PDF" bait. A comment there puts your name and photo under junk, can make your profile look automated, and feeds the engagement-bait posts LinkedIn and X are trying to stamp out. A user who didn't read the post won't notice.
- **Decision:** on a plain one-click comment, Quip can decline to write and say why. This is the escape hatch: it protects people from their own speed.
- **When Quip skips:**

  | Platform | Skips | Writes normally |
  |---|---|---|
  | LinkedIn | Spam, MLM schemes, engagement bait ("comment YES for the PDF") | Everything else, including dull but genuine posts |
  | X | Spam, scams, crypto giveaways, "drop your wallet", engagement farming, bots, pure rage bait; politics, tragedy or pile-ons where any reply would look opportunistic | Everything else |

  The bar is "this is junk, a trap or a minefield", not "this is boring". These rules live in the prompts sent to the AI (`src/skills/linkedin-skill.md` and `src/skills/x-skill.md`), so the AI decides post by post.
- **When Quip never skips:** when the user picks an angle, types their own notes, or polishes their comment. Each is a deliberate choice to comment, so Quip respects it.
- **What competitors do (checked 14 November 2026):**
  - None of the 28 comment tools in our research declines to write on spam or bait. They all write something every time.
  - The nearest things are other kinds of tool:
    - Supergrow's Focus Mode has an S key, but that's the user skipping a post themselves.
    - Some X tools grade posts as reply opportunities. ReplyHunter's lowest grade is "Pass → Low opportunity", which is about growth, not brand safety.
    - Feed filters such as LinkedIn Spam Blocker and Detective X hide bait from the feed, but don't write comments.

  As far as we can find, an AI comment writer that refuses on brand-safety grounds, and says why, is unique to Quip. This comes from store listings and marketing copy; we didn't install every tool.
- **Showing the reason, and "Write anyway" (built 14 November 2026):**
  - **The AI names a reason.** It answers `SKIP: spam`, `SKIP: bait` or `SKIP: sensitive`, and the pill's message says "Looks like spam or a scam", "Looks like engagement bait" or "Sensitive topic". A bare "Not worth a comment" sounded like a judgement on the post, when the real rule is about protecting the user. It's kept only for a plain SKIP, for example from someone's custom prompt.
  - **Hovering the reason explains why it matters,** for example "Commenting here can make your profile look automated." We put this in the hover so the message stays short beside a comment box.
  - **"Write anyway" sits next to the reason.** One click writes the comment regardless, because the user stays in charge. The AI is then told to keep the comment brief and neutral, and never to endorse, promote or join in.
  - **The message stays up for 7 seconds,** and hovering keeps it open.
- **Options we considered for the message:**

  | Option | Message | Verdict |
  |---|---|---|
  | A | "Skipped: looks like engagement bait" | Clear, but no way forward without opening the menu |
  | **B** | "Looks like engagement bait" with a **Write anyway** button | **Chosen:** says why, and lets the user override in one click |
  | C | "I'd skip this one. It's engagement bait." with **Write anyway** | On-brand, but longer and may read as preachy |
  | D | "Engagement bait: commenting here can make your profile look automated" with **Write anyway** | Teaches the risk, but too long beside a comment box. Its one-line why became the hover text in B |

- **Turning skipping off (built):** Settings → Behaviour → "Skip spam and bait posts" is on by default, because most people never change defaults (see decision 2), and the protection matters most for the users who read least. With it off, Quip always writes a comment.
- **How we'd know it works:**
  - **How often skips happen.** If it's too often, the rules are too strict.
  - **How often people press "Write anyway" on each category.** If it's often for one category, that category is wrong.
  - **How many people turn skipping off.**
- **Status:** all built: skipping, the reason, "Write anyway" and the setting.

---

## 8. Earning trust with an API key: show it, enforce it, limit it

- **The problem:** "bring your own key" asks people to paste a paid credential into a stranger's extension. Every BYOK tool says "your key is safe", and nobody can check it. A promise in the privacy policy isn't enough to win over a careful user, and careful users are exactly the ones who care about their LinkedIn reputation.
- **The insight:** trust comes from proof people can check, not from reassurance. So the goal was to make the safe path visible, then have Chrome enforce it, then shrink the cost of the worst case.
- **What we built:**
  1. **Show where the key goes, right where it is pasted.** A small path under the key field: "This browser → api.openai.com", with "✕ No InlineAI server" beside it. One sentence under it says the key is saved only in this browser, never synced, sent only to the provider, and that Chrome blocks every other site. A **Remove key** button sits next to it, so leaving is one click.
  2. **Have Chrome enforce it (a network lock).** The built manifest carries a Content Security Policy whose `connect-src` lists only the supported AI providers and a model on this computer (`scripts/network-policy.mjs`). Chrome refuses any other request from the extension's pages or service worker, so even a bad future update could not send the key elsewhere. Anyone can verify this by reading one line of the published manifest. A test keeps the list in step with the provider permissions users grant.
  3. **Shrink the worst case.** A tip under the key: "make a key just for InlineAI and give it a small spending limit, like $5." If anything ever went wrong, the most a user could lose is that limit.
- **Rejected or parked:**
  - Encrypting the stored key with a passphrase. It would protect against malware on the computer, but asking for a passphrase before every comment kills one-click writing. Parked, and we say the limit honestly instead: other extensions and websites can't read the key, but malware on the computer could.
  - A "verified by" badge or a security audit. Worth doing once there are users; it costs money and adds nothing before launch.
- **Still to do for launch:** a plain-language privacy policy, the store's privacy section filled in as "collects nothing", and tagged releases that publish the zip's SHA-256 hash so the store version can be matched to the GitHub code.
- **How we'd know it works:** fewer people drop off at the key step, and store reviews and support questions mention key safety less often.

---

## 9. A landing page that does one thing: show it, then send people to the store

- **Decision:** the landing page is deliberately tiny. It has a short heading, one demo video, three small "start in a minute" steps (add it, paste a key, click a comment box) and an "Add to Chrome" button at the top and bottom. There's also a plain-language privacy page, because the Chrome Web Store requires a public privacy link.
- **Why:** an extension is understood in seconds by watching it, not by reading feature lists. Most early visitors arrive from a post or a link, so the page has one job: show the pill writing a comment, answer "is my key safe?" in one line, and hand them to the store. Store-search visitors never see it, so the store listing has to stand on its own anyway.
- **Rejected:** a long feature page (competitor sites are full of claims we would rather show), pricing tiers (it's free, BYOK), sign-up forms (we have no accounts or server).
- **How it's built:** static HTML and CSS in `site/` in the same repo, with the Quip art reused from the extension, light and dark modes, and no build step. Host on Vercel or Cloudflare Pages with `site/` as the root. Until `demo.mp4` exists, the video frame shows Quip and "Demo video coming soon", and the store button is inactive until the listing link is set.
- **How we'd know it works:** the click-through from the page to the store, and installs compared with visits.

---

## 10. The launch video: show the real product, scripted frame by frame

- **Decision:** a 42-second, 1080p video with no sound needed. It has six beats, each with one short caption: the empty comment box, one-click writing, picking an angle, expanding the user's own notes, skipping an engagement-bait post, and the key path ("This browser → api.anthropic.com · No InlineAI server"). It ends on an "Add to Chrome" card.
- **What we borrowed from the references:** Grammarly's spots by Royale (simplify the interface so it reads instantly, and keep the helper beside the text), Raycast's kinetic motion (rebuild the UI and animate it, rather than screen-record), Buck's Notion AI brief (avoid "sparkles and magic", so Quip's moods carry the personality), and Arc Max (one self-aware line: "Not every post deserves a comment").
- **How it's made:** `video/scene.html` is the whole video as a scene where every frame is a function of time, and `video/render.mjs` screenshots it frame by frame into `site/demo.mp4` with Chrome and ffmpeg. The pill, angle menu and skip notice load the extension's real stylesheet, so the video always matches the product. Change a word or a timing and re-render in about three minutes, with no editing software.
- **Rejected:** a screen recording of the live product (shaky timing and real people's posts on screen), AI-generated video (it invents an interface that doesn't exist, which breaks trust), and stock music (licensing; most feeds autoplay muted anyway).
- **Still to do:** square and vertical cuts for LinkedIn and X posts, and optionally a soft music bed for the YouTube or Product Hunt version.

---

## 11. Settings as a small dashboard, not a long form

- **The problem:** the settings page had grown to 8 sections and about 25 controls on one long scroll, from API keys to sampling temperature. A new user saw everything at once and couldn't tell what mattered. Settings is also the first screen after install, so it was making the worst first impression at the most important moment.
- **Decision:** a left sidebar with five pages, plus an Advanced page kept out of the way:
  - **Home:** a setup checklist that changes with the user's state ("One step left: add your AI key", then "You're ready to comment"), what you're writing as, an optional "Add who you are", and Open LinkedIn and Open X buttons.
  - **AI and key:** provider, key, test, and the key path. The model sits behind "Change model", because the default is right for almost everyone.
  - **Your voice:** who you are, writing style and length, merged from three sections into one page.
  - **On LinkedIn and X:** how Quip appears, plus two plain switches ("Skip spam and bait posts", "Read the whole post").
  - **Privacy:** read-only plain sentences about what's sent, what's never sent, and where it goes.
  - **Advanced:** streaming, max tokens, creativity, the skill prompt, debug logging and reset.
- **The result:** a normal user sees about 8 controls instead of about 25, and the Home page always answers "does it work?".
- **Where people open it:** it opens by itself after install (so Home doubles as onboarding), from the gear in the toolbar popup, by right-clicking the toolbar icon and choosing Options, and from `chrome://extensions`. When the pill reports a missing key or permission, Settings now opens straight on **AI and key** instead of the top of a long page.
- **Rejected:** a multi-step setup wizard (it blocks people who only want to change one thing, and it's more to maintain) and tabs across the top (they don't fit six pages and hide the hierarchy).
- **How we'd know it works:** fewer people leave the install flow without adding a key, and fewer support questions ask "where do I change X".

---

## 12. Quip explains privacy; the logo stays still

- **The problem:** the new settings dashboard showed Quip twice on Home (a mascot beside the name in the sidebar and a large floating one in the header), which was overpowering. Meanwhile the most important message for a bring-your-own-key product, that everything stays on the user's computer, was only in small print.
- **Decision:**
  - **The logo and the mascot have separate jobs.** The sidebar uses the static InlineAI logo (the toolbar icon: a violet tile with a white speech bubble) and just the name "InlineAI". The word "Settings" is gone; the sidebar makes it obvious.
  - **Quip talks instead of decorating.** Each page has one small Quip with a speech bubble that says one plain thing, mostly about privacy:
    - **Home:** "Everything stays on your computer: your key, voice and styles live in this browser only, there is no InlineAI server, and I send just that post to your provider."
    - **AI and key:** "I keep your key in this browser and only ever hand it to api.openai.com. Not even the InlineAI team can see it." The address changes with the provider.
    - **Your voice:** "I learn how you write, not what you said."
    - **On LinkedIn and X:** "I only wake up when you click into a comment box. I never post, like or follow for you."
    - **Privacy:** "Nothing to leak, nothing to sell."
    - **Advanced:** "The defaults are tuned for good comments."
  - Quip's face matches the message: happy when you're ready, side-eye on Advanced.
- **Why:** a promise from a character reads as a conversation, not a legal notice, so people actually read it. Saying it on every page, in context, works better than one long privacy page nobody opens.
- **How we'd know it works:** fewer "is my key safe?" questions, and more people finish adding a key on first install.

---

## 13. Launch video v2: learn from the videos we saved

- **What we did:** studied the four launch videos the founder had bookmarked on X, frame by frame, and rebuilt our 42-second video as a tighter 32-second one.
- **What each reference taught us:**
  - **NoteOwl** (a private AI app, the closest to us): a calm cream background, one promise per scene, a before and after of the real interface, a whole beat about privacy ("Fully on-device"), and a mascot on the end card.
  - **Base44** ("one of the best launch videos I've ever seen"): kinetic words with an image dropped into the middle of a sentence, close-ups that crop into the interface text, and fast 2 to 4 second cuts.
  - **Proto:** a big custom brand cursor moving through close-ups of the real interface.
  - **Jev:** a spinning word wheel that lands on the key word.
- **The new script:** "Every post deserves a [Quip] *reply*." → one click on a real-looking LinkedIn post ("A comment in *your voice*") → the word wheel "Pick the… *question*" → the angle menu → notes into a full comment ("Type a thought. Quip writes *the rest*") → skipping a bait post ("would *hurt your name*") → "Your key never leaves *your browser*" → the end card.
- **Style choices:** a cream background like NoteOwl's, with Quip's violet as the only colour. The bold sans for statements and violet italic serif for the emotional word come from NoteOwl and Base44. The violet brand cursor comes from Proto. Close-ups run at about 2x, so the comment text is readable on a phone.
- **People in it:** realistic sample posts and people, not real posts by others. Putting real people's names, faces and words in an ad needs their permission, and posts showing them could be reported.
- **Revision after review (dark mode):** the founder asked for three changes:
  - **Dark mode throughout:** a near-black stage, LinkedIn's dark theme, the pill's real dark styles, and Quip's dark-mode colours.
  - **No purple-tinted shadows:** every shadow is now neutral black, so the violet only marks Quip and the key words.
  - **An explanation line under each caption,** spelling out what's happening for viewers who don't know the product: "Click into a comment box and press the pill…", "The arrow next to the pill lets you choose…", "Write a few words and press Expand…", "Spam and engagement bait get a reason instead of a comment…".
- **Voiceover and sound (added after review):**
  - **Voice:** eight short lines that follow the captions without repeating them word for word, for example "Click into any comment box, press the pill, and InlineAI writes a comment in your voice." It uses the built-in macOS voice Samantha for now. `video/audio/mix.sh` speeds a line up until it fits its scene, and a Premium voice can be swapped in by name.
  - **Music:** a calm, original pad (Fmaj7, Am7, Dm9, Bbmaj9) with a soft arpeggio and pulse under the product scenes, and a swell on the end card. It is made in code (`make_audio.py`), so there is nothing to license. It dips automatically under the voice.
  - **Effects:** synthesised to match the interface: a pop when Quip appears, mouse clicks, key taps while notes are typed, faint ticks as words stream in, whooshes at scene changes, ticks on the word wheel, a soft chime when a comment lands, and a two-note "nope" on the skip.
  - **Level:** mixed to -16 LUFS, the usual loudness for social video. Captions and explanation lines stay, because feeds autoplay muted.
- **Files:** `video/scene.html` (v2) renders to `site/demo.mp4`. v1 is kept as `video/scene-v1.html` and `video/demo-v1.mp4`.

---

## Standing principles

These came up again and again, and every decision above respects them.

1. **Assist, never act.** Quip drafts only on an explicit click or shortcut and never posts, likes or follows.
2. **Your key, your data.** No server: the key and drafts go only to the AI provider the user picks, and Chrome enforces that (decision 8).
3. **Quality over volume.** Angles, "not worth a comment", word limits as a maximum and notes-first writing all push towards fewer, better comments.
4. **Stay out of the way.** The pill moves beside the box once you type (offering "Expand"), and the chips hide once the box has text.
5. **Protect the user's name.** Quip would rather write nothing than put the user's name under spam or bait.
6. **Your words come first.** What the user typed is the starting point, never something to overwrite.
