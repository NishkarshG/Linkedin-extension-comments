# InlineAI: Competitor Research

*Research date: 13 November 2026. Every competitor claim links to a source in the [Sources](#sources) list (cited as [S#]). Chrome Web Store (CWS) user counts and ratings are snapshots taken on the research date, and they change daily. Vendor and competitor blogs are marked as such: many "comparison" articles in this space are written by a rival vendor. Where something could not be verified it says **not found**. Where a source is secondary or the sources conflict it says **(unverified)**.*

---

## 1. Executive summary

- **The market is crowded and splits into three tiers.**
  1. **Growth suites** (Taplio, Tweet Hunter, Supergrow, LiGo, Reepl) bundle AI comments into a $20–$199/month content platform.
  2. **Single-purpose comment extensions** (Engage AI, Reply Chief, LinkedWrite AI, Gromming, ToneQuill, ReplyWise, MagicReply and dozens of clones) charge $3–$30/month or run on a daily free quota.
  3. **Autonomous "agents"** (Commentify, ReplyGuy) find posts and post or queue replies for you.

  The CWS has dozens of near-identical "AI LinkedIn comment" extensions, most with under 100 users [S20–S27].
- **Few products reach scale.** The largest dedicated comment extension found is Engage AI, with about 30,000 users and 4.1★ from 329 ratings [S1]. Tweet Hunter X (the sidebar companion for Tweet Hunter, an X growth suite) also has about 30,000 users, but rates 2.7★ from 94 ratings [S14]. Kleo, the best-known LinkedIn extension (70,000+ users reported), was **forced off LinkedIn** and relaunched as a web app [S16, S17].
- **The platforms have turned hostile to automated or AI engagement in 2026.**
  - **LinkedIn**
    - Added a "Seems like AI slop" report option (30 July 2026), which also covers comments [S30, S32, S33].
    - Said it had caught "hundreds of thousands" of automated comments [S31].
    - Removed its own "rewrite with AI" writer in favour of a Premium-only proofreader [S31, S29].
    - Prohibits extensions that "automate activity" or "modify the appearance" of the site [S34].
  - **X**
    - Closed programmatic API replies unless the author summoned the account (23 February 2026) [S37].
    - Suspended accounts that ran AI reply agents (May 2026). X's head of product said AI help with proofreading and grammar is fine [S36].
- **Human-in-the-loop is now the main selling point.** Reepl, Supergrow, LinkedWrite, Reply Chief, ToneQuill and Engage AI all advertise "never posts for you" [S1, S5, S8, S11, S21, S22]. The tools that still auto-post (Commentify; AI Tweet Reply Assistant; ReplyGuy on Reddit) are the ones critics name as policy risks [S9, S12, S24].
- **The most common entry point is a button inside the comment box, or attached to it.** It appears in 7 of 19 in-feed tools. Adding the per-post buttons that sit next to the comment UI brings it to **11 of 19** (see §3). Side panels, right-click menus, keyboard shortcuts and separate web dashboards are minority patterns.
- **The open, BYO-key niche is thin and poorly maintained.** The only open-source or BYO-key tools found are:
  - tweetGPT: archived June 2024 [S41]
  - XReplyGPT: last updated October 2024 [S27]
  - ChatterBox: 12 GitHub stars [S40]
  - TweAI: X only, not on the CWS [S42]
  - LinkedIn Comment Pro: Groq only, 13 users [S25]
  - X Reply AI: X only, 4 users [S26]

  **No maintained, store-published, open-source extension was found that covers both LinkedIn and X, offers several providers including local models, and shows its prompts.**

---

## 2. Comparison table

Key: **Auto-post** means the tool can post or engage without a per-item human click. **BYO** means the user supplies their own model API key. "?" means not found.

| # | Competitor | Platforms | Entry-point pattern | Angle / tone control | Personalisation | Auto-post / auto-engage | Pricing | BYO key | Open source | Privacy / data path | CWS users · rating |
|---|---|---|---|---|---|---|---|---|---|---|---|
| — | **InlineAI (us)** | LinkedIn, X | Floating pill in the comment box + arrow menu of angles | 4 angles (insight, question, experience, congratulate) | Persona, voice samples, per-platform system prompt (visible) | **No** | Free (user pays their model provider) | **Yes** (OpenAI, Anthropic, Gemini, OpenRouter, Groq, Ollama) | **Yes** | No backend. The key stays in the browser. | n/a |
| 1 | Engage AI (engage-ai.co) | LinkedIn | Icon or button in the comment box that opens a tone picker, then Generate *(third-party descriptions, unverified)* [S1, S2, S3] | Several tones plus custom tones; length, emoji and hashtag toggles; keywords [S1, S4] | Custom prompts; prospect feed [S4, S6] | No. The founder says auto-posting was refused on purpose [S6]. Also sells a separate "Engagement Community" pod [S5]. | Free tier; "Pro $30/mo" per the CWS text [S1]; Engagement Community $50/mo, Group $250/mo [S5] | Legacy option: the CWS text mentions the user's own OpenAI key [S1] *(may be outdated)* | No | Vendor server; collects personally identifiable information (PII) per the CWS disclosure [S1] | ~30,000 · 4.1★ (329) [S1] |
| 2 | Taplio (+ Taplio X extension) | LinkedIn | Web app plus extension "smart replies" [S7] | Not found | "In your voice" (marketing claim) [S7] | Auto-reply to comments on your own posts, auto-like replies [S7]. Taplio's own manual (archived) says LinkedIn considers Taplio X automation [S8] | $39 / $69 / $199 per month; comment credits 500 or unlimited [S7] | No | No | Vendor server | Listing did not load; not found |
| 3 | Tweet Hunter (+ Tweet Hunter X) | X | Sidebar extension; AI reply generation only on the Enterprise plan [S13, S14] | Not found | "Custom-trained AI" on Enterprise [S13] | Auto-DMs, auto-retweet, auto-plug [S13] | $29 / $49 / ~$199 per month [S13] | No | No | Vendor server | ~30,000 · 2.7★ (94) [S14] |
| 4 | Reepl | LinkedIn (X for analytics and cross-posting) | **Side panel** beside the comment box, plus a "/" slash command in comment, reply and message boxes [S11] | 4 tones (professional, casual, friendly, direct); intent (networking, sales …); length [S11] | Writing-style training on Premium [S11] | No: "Every draft is reviewed and sent by you" [S11] | Free (5 comment drafts/day); Pro $20, Premium $30, Max $80 [S11, S9] | No | No | Vendor plus third-party AI provider; says messages are not logged [S11] | 3,000 · 4.8★ (110) [S11] |
| 5 | LiGo / LigoAI | LinkedIn, X, Reddit, Meta | **Right-click a post** to get 6 comments (3 in your voice, 3 professional) [S10] | Voice vs professional variants [S10] | Learns your writing; optional profile URL [S10] | Bulk replies to comments on your own posts (paid) [S10, S12a] | Standard $29 (50 AI comments/mo); Pro (300) [S12a]. Prices conflict across sources. | No | No | Vendor server; collects PII and authentication data [S10] | 1,000 · 5.0★ (11) [S10] |
| 6 | Supergrow | LinkedIn | **Separate web app** ("Focus Mode": post beside comment box, keyboard shortcuts). No extension. Official API. [S15, S15a] | Tone, prompt or saved prompt [S15a] | "Content DNA" voice model [S15, S15a] | No: "nothing runs in the background … no pods, bots" [S15a] | Pro $39, Teams $199, Enterprise custom; 7-day trial [S15] | No | No | Vendor; LinkedIn OAuth [S15a] | Older swipe-file extension exists; listing did not load |
| 7 | Kleo | LinkedIn | **Defunct as an in-feed tool.** The extension was removed after a LinkedIn cease-and-desist and Kleo is now a web app [S16, S17] | n/a | Voice training (posts only) [S16] | n/a | $99/mo or $999/yr [S16] | No | No | n/a | Original had 70,000+ users (reported) [S16, S17] |
| 8 | MagicReply | X (LinkedIn formerly advertised) | **Star icon in the reply box** [S18] | None found | None found | No | ~$10/mo (third-party listing) [S18a] | Uses a MagicReply-issued key, not BYO [S18] | No | Vendor server; users flagged permissions as a "privacy red flag" [S19] | 540 · 3.3★ (18); last updated Nov 2024 [S18]. **Likely defunct**: magicreply.io redirects to a parking-style subdomain [S18b] |
| 9 | ReplyGuy | X, Reddit | **Web dashboard**: keyword monitoring surfaces posts [S12] | Not found | Not found | Reddit: auto-posts via **purchased accounts**. X: drafts only [S12] | $49 / $99 / $199 / $499 per month [S12] | No | No | Vendor | No extension found |
| 10 | Commentify | LinkedIn, X | **Autonomous agent** ("Jeni") set up via an extension; can auto-approve everything [S24] | Custom comment rules on Pro [S24] | "In your voice" [S24] | **Yes** (optional review) [S24] | $39 / $59 / $99 per month [S24] | No | No | Vendor; connects your account [S24] | Not found |
| 11 | LinkedWrite AI | LinkedIn | **"Write with AI" button inside the comment box, shown after you click into it** (closest pattern to ours) [S21] | 5 tones (Professional, Witty, Supportive, Contrarian, Curious) [S21] | No | No: "never posts automatically" [S21] | Free 10/day; Pro $9/mo [S21] | No ("No API key required") | No | Says it collects no LinkedIn content [S21] | 8 · no ratings [S21] |
| 12 | Reply Chief | LinkedIn | **"Magic Reply" button inside the comment box**; pick a suggestion to insert it [S22] | 12 tones (5 free) [S22] | No | No [S22] | Free 10/day; $5.99/mo; $59/yr; $149 lifetime [S22] | No | No | Processes visible content only [S22] | ~70 · not shown [S22] |
| 13 | ToneQuill (formerly an "Engage AI" listing; different developer) | LinkedIn and others | **Hover over a post for an "✨ AI Comment" button**, or **Alt+G** [S23] | 13 tones; 25 languages [S23] | No | No: "never posts anything for you" [S23] | Free 15/day; Pro $3/mo [S23] | No | No | Sends post text, author and settings to the vendor; no account [S23] | 126 · 4.0★ (4) [S23] |
| 14 | Gromming | LinkedIn | **"Comment with AI" button on each post; "Reply with AI" next to each comment** [S20] | 7 personas (Analyst, Motivator, Curious …), length [S20] | Persona-style | No (user edits before posting) [S20] | In-app purchases; prices not found [S20] | Not found | No | Clerk auth; says it processes only the post [S20] | 70 · 5.0★ (2) [S20] |
| 15 | ChatterBox (GitHub) | X, LinkedIn (Reddit claimed) | **Template chip buttons under the reply box** [S40] | 9–10 templates (Question, Funny, Agree, Insightful, Congrats …) [S40] | No | No | Free | **Yes** (OpenAI or OpenRouter; the docs are inconsistent) [S40] | **MIT** [S40] | Key in local Chrome storage [S40] | Not on the CWS; 12 GitHub stars [S40] |
| 16 | LinkedIn native (Premium) | LinkedIn | **No AI for comments.** "Rewrite with AI" was removed in 2026; Post Proofreader is for Premium post drafts only [S29, S31] | n/a | n/a | n/a | Included with Premium | n/a | No | LinkedIn | n/a |
| 17 | Grammarly (general writer) | Any site incl. LinkedIn | Generative AI on highlighted or composed text via the extension; a "Reply quickly" button exists **for email only** [S38, S39] | Rewrite prompts | Brand tones (business plans; unverified) | No | Freemium; prompt quotas [S39] | No | No | Vendor | Not checked |

**Also reviewed** (smaller tools, used in the pattern counts in §3):

| Tool | Platforms | Entry point | Auto-post | Pricing | BYO key | Source |
|---|---|---|---|---|---|---|
| AI Commenter for LinkedIn | LinkedIn | "AI Comment" button under the post | No | 3 free/day; Pro price not stated | No | [S25a] |
| LinkedIn Comment Pro | LinkedIn | Button next to the comment box + tone dropdown | No | Not stated | **Yes (Groq)** | [S25] |
| ReplyWise (linkedreply) | LinkedIn | Icon after clicking "Comment", or the toolbar popup | No | Free | No | [S25b] |
| Commentica | LinkedIn | Clicking the comment icon **auto-inserts** a comment | Unclear ("writing and posting") | Paid with trial | No | [S25c] |
| XReplyGPT | X | **Keyboard shortcut**, then click the generated reply | No | Free | **Yes (OpenAI)** | [S27] |
| X Reply AI | X | Toolbar icon, then "Generate Reply"; copy and paste | No | Free / paid styles | **Yes**, no backend | [S26] |
| X Reply Assistant | X | **Sidebar** (Ctrl+Shift+X) | Not found | 3 free/day | Not found | [S28] |
| AI Tweet Reply Assistant | X | Queue of tweet URLs | **Yes: auto like and comment** | Not stated | Not found | [S26a] |
| TweAI (GitHub) | X | "AI Reply" / "Explain" buttons under the tweet | No | Free | **Yes** | [S42] |
| tweetGPT (GitHub, archived) | X | Icon in the compose toolbar with a type picker | No | Free | **Yes** | [S41] |
| OpenComment AI | LinkedIn | **Side panel** in LinkedIn | No | Free plan | Not found | [S43] |

**Dropped or flagged:**
- **AuthoredUp:** no AI comment feature found. It focuses on formatting, previews, scheduling and analytics, and is at v6.7.1 (April 2026) [S44].
- **Typefully:** no AI reply or comment feature found on its pricing or home page [S45].
- **Hypefury:** its pricing page no longer lists X. "Drafted replies" exist only for social listening on Reddit and HN [S46].
- **Commenter.ai:** per a competitor blog, it now sells a sales-conversation app from $99/mo [S9] **(unverified)**.
- **X / Grok:** no native AI reply drafter confirmed. Users can summon Grok in replies [S36].

---

## 3. Entry-point pattern analysis

### 3.1 Counts

Each **in-feed** tool (one that runs on the LinkedIn or X page) is counted once, by the entry point a user meets first. Tools outside the feed (web dashboards and agents) are counted separately.

| Pattern | Count | Tools |
|---|---|---|
| **A. Button or icon inside the comment or reply box, or attached to it** (appears when you focus or open the box) | **7** | Engage AI\* [S2, S3], MagicReply [S18], LinkedWrite AI [S21], Reply Chief [S22], LinkedIn Comment Pro [S25], ReplyWise [S25b], tweetGPT [S41] |
| **B. Per-post or per-comment button in the post's action area** (outside the input box) | **4** | Gromming [S20], AI Commenter for LinkedIn [S25a], ToneQuill (hover; also Alt+G) [S23], TweAI [S42] |
| **C. Chips or templates under the reply box** (one click per intent) | **1** | ChatterBox [S40] |
| **D. Side panel or sidebar** | **3** | Reepl (+ "/" command) [S11], OpenComment [S43], X Reply Assistant [S28] *(Tweet Hunter X is a sidebar, but its AI reply UI is not confirmed [S14])* |
| **E. Right-click context menu** | **1** | LiGo [S10] |
| **F. Toolbar popup (copy and paste)** | **1** | X Reply AI [S26] |
| **G. Keyboard shortcut as the primary trigger** | **1** | XReplyGPT [S27] *(secondary in ToneQuill and X Reply Assistant)* |
| **H. Auto-suggest or auto-insert when the box opens** | **1** | Commentica [S25c] |
| **In-feed total** | **19** | |
| **I. Separate web app, dashboard or agent** (not in the feed) | **5** | Supergrow [S15a], Taplio [S7], ReplyGuy [S12], Commentify [S24], MagicPost (web generator) [S9] |

\*Engage AI's in-box icon and tone popup are described only by third-party sources [S2, S3]. The vendor's CWS page does not describe the UI [S1]. Treat this as **unverified**.

### 3.2 What the counts say

1. **In-box or adjacent placement dominates: 11 of 19 in-feed tools (A + B, 58%).** It is the de facto convention. Users expect the AI at the moment of writing, where the cursor is.
2. **Within that group, placing the button inside the box (A, 7) is more common than a per-post button (B, 4).** The tools that appear only when the box is focused (LinkedWrite AI, and Engage AI by third-party account) match InlineAI's "appear on focus" behaviour. Per-post buttons add a control to every post in the feed. That is busier and closer to what LinkedIn's policy calls "modify the appearance" [S34], although any injected UI technically does that.
3. **Tone or angle selection is nearly universal but usually takes two steps.**
   - Most tools open a picker first, then Generate:
     - Engage AI: tone popup, then Generate [S3]
     - LinkedIn Comment Pro: tone dropdown, then Generate [S25]
     - Reply Chief: pick from suggestions [S22]
   - LiGo returns 6 variants at once [S10]. ChatterBox shows all templates as chips [S40].
   - **No tool found** combines a one-click default with an *optional* secondary menu of angles, which is InlineAI's split-button design. Its closest relatives are Reply Chief (button, then choose a suggestion) and ChatterBox (always-visible chips).
4. **Most tools offer "tones" (voice register); few offer "angles" (what the comment does).**
   - Tone examples: Witty, Professional, Friendly.
   - Angle examples: Ask a question, Share experience.
   - The tools closest to angles are:
     - Engage AI's Agree / Disagree / Question / Congratulate [S3]
     - ChatterBox's Question / Agree / Congrats templates [S40]
     - Reepl's intent setting [S11]
     - MagicPost's three fixed angles: perspective, what landed, question [S9]
   - Angles map more directly to "what will make this comment worth reading", which is the anti-slop argument.
5. **Side panels belong to suites.** Reepl, OpenComment and Tweet Hunter X use them because they carry more than comments: analytics, prospect lists and inspiration. For a single-purpose drafter, a side panel moves attention away from the box.
6. **The fully automatic patterns are the riskiest.** Auto-insert (Commentica) and agents (Commentify) remove the deliberate click, and that click is what keeps a tool on the "AI-assisted writing" side of X's and LinkedIn's lines (§5).

**Implication for InlineAI:** the floating pill in the focused comment box follows the majority convention (pattern A). It appears only on focus, which avoids cluttering every post (pattern B). Its arrow menu of angles is a lighter, optional form of the near-universal tone picker, so one click still gets a draft. The case for the default holds on convention, attention cost and policy risk.

---

## 4. Per-competitor profiles

### 4.1 Engage AI (engage-ai.co)
- **What it is:** A LinkedIn comment extension. The CWS title is "Engage AI - ChatGPT for Social Media". Version 3.0.26, updated 30 September 2026. ~30,000 users, 4.1★ (329) [S1].
- **Entry point:** Third-party guides describe an Engage AI icon in the comment box that opens a tone window (Agree, Disagree, Question, Congratulate, Funny …), followed by a Generate button [S3]. Atlassian help pages describe custom tones created in a "Customize AI" tab [S4]. **Vendor UI documentation not found.**
- **Controls:** Tones, custom prompts, length, emoji and hashtag toggles, keywords to include or avoid [S1].
- **Automation:** The founder's essay says the product refuses auto-posting despite user requests, and admits that many users post drafts unedited [S6]. The vendor's main site now sells a manual **"LinkedIn Engagement Community"** (an engagement pod) at $50/mo, or $250/mo for groups [S5]. A competitor blog says this conflicts with LinkedIn's terms [S9] **(competitor claim)**.
- **Pricing:** The CWS text lists a free tier, an option to use your own OpenAI API key, and "Engage AI Pro $30/month" [S1]. This may be legacy copy.
- **Complaints:** CWS reviews from 2024–25 mention it not working, features removed over time, poor value at around $50/mo, and slow support [S2a].
- **Watch out:** A different developer's extension listed as "Engage AI" (ID pmphmjnn…) is now "ToneQuill (formerly Engage AI)" [S23]. Third-party reviews mix up the two.

### 4.2 Taplio
- **What it is:** A LinkedIn growth suite (web app) plus the Taplio X extension.
- **AI features:** "AI smart-replies (in app and on LinkedIn)", comments on curated feeds, auto-reply to comments on your own posts, auto-like replies [S7].
- **Pricing:** $39 / $69 / $199 per month. The compare table shows $32 / $49 / $149, which is unexplained [S7].
- **Risk:** An archived copy of Taplio's own manual says Taplio X "is considered by default as an automation tool by LinkedIn, which goes against their Terms of Service" [S8]. Other reports:
  - The founder said his LinkedIn account was permanently suspended (Nov 2024).
  - A Trustpilot user reported being flagged.

  Both are cited via a competitor blog [S8].

### 4.3 Tweet Hunter
- **What it is:** An X growth suite.
- **AI and automation:** "Smart AI reply generation" only on Enterprise (~$199/mo). Automation includes auto-DMs (3,000–15,000/mo), auto-retweet and auto-plug [S13].
- **Extension:** "Tweet Hunter X: Sidebar for X" (formerly Twemex), ~30,000 users, 2.7★ (94), updated June 2026. AI features are for subscribers only. Reply drafting in the sidebar is **not confirmed** [S14].

### 4.4 Reepl
- **What it is:** A LinkedIn-first extension and web app.
- **Entry point:** A **side panel next to the comment box**, plus a "/" slash command that opens saved prompts in any comment, reply or message box [S11].
- **Controls:** 4 tones, intent and length; style training on Premium [S11].
- **Pricing:** Free (5 comment drafts/day); Pro $20; Premium $30 [S11]. The vendor pricing page is in INR (₹1,250 / ₹1,900 / ₹5,000) [S11a].
- **Automation and privacy:**
  - Explicitly never automates actions.
  - Content goes to a third-party AI provider under that provider's data policy [S11].
- **Traction:** 3,000 users, 4.8★ (110), updated August 2026 [S11].

### 4.5 LiGo (LigoAI, by Ertiqah)
- **Entry point:** **Right-click any post** to get 6 comments: 3 in your voice and 3 professional [S10].
- **Platforms:** Comments on LinkedIn, X, Reddit and Meta.
- **Other features:** Bulk replies to all comment threads on your posts (paid) [S10, S12a].
- **Pricing:** Help-centre table: Standard $29/mo with 50 AI comments; Pro with 300 [S12a]. Other figures conflict: SourceForge $20; vendor blog $9–$76 **(unverified)**.
- **Traction:** CWS shows 1,000 users, 5.0★ (11), v2.6.6 [S10]. The vendor claims 3,500+ daily users **(unverified)**.
- **Complaints:** An AppSumo question complains about the low AI-comment limit [S12b].

### 4.6 Supergrow
- **Approach:** No extension. Uses LinkedIn's official API through OAuth.
- **How commenting works:** "Engage" lists feed into a **Focus Mode** that shows one post at a time beside a comment box. Keyboard shortcuts: S to skip, L to like, Cmd+Enter to comment. The box placeholder reads "Write your comment, or generate one with AI…".
- **Personalisation and controls:** "Content DNA" voice; tone, prompt or saved prompt [S15a].
- **Automation:** States "no pods, bots, or auto-reactions … every action requires the employee's click" [S15a].
- **Pricing:** Pro $39/mo ($31 annual), Teams $199, 7-day trial [S15].

### 4.7 Kleo (flagged: no longer an in-feed comment tool)
- **History:** A free extension (2022–24) with a reported 70,000+ users. A LinkedIn cease-and-desist was reported in 2025 (AuthoredUp) or early 2026 (other competitor blogs). It relaunched as a web app ("Kleo 3.0") at $99/mo [S16, S17].
- **Sourcing:** All accounts come from competitors. **No official LinkedIn or Kleo statement found.**
- **AI comments:** None in the current product [S16].

### 4.8 MagicReply (flagged: likely defunct)
- **Entry point:** A star icon in the reply box after you click Reply. The CWS listing is now X-only [S18].
- **Model access:** Requires a subscription key from magicreply.io [S18].
- **Traction and reviews:**
  - 540 users, 3.3★ (18), last updated November 2024 [S18].
  - Reviews from May–Oct 2024 say the button didn't appear on LinkedIn, it "doesn't work", and permissions were a "privacy red flag" [S19].
- **Press:** Fast Company found the replies generic [S18a] *(via a search summary)*.
- **Status:** magicreply.io now 302-redirects to a parking-style subdomain [S18b].

### 4.9 ReplyGuy
- **How it works:** Monitors keywords and surfaces posts on Reddit and X.
- **Posting:**
  - **Reddit:** auto-replies through "purchased accounts provided to you by email".
  - **X:** drafts only.
- **Pricing:** $49–$499/mo [S12].
- **Platform coverage:** LinkedIn not supported.
- **Relevance:** The textbook example of the "reply guy" practice X's API change targets [S37].

### 4.10 Commentify
- **How it works:** An autonomous comment agent for LinkedIn and X. You "install the extension" and connect your account. It can auto-approve all comments and claims "human-like timing" [S24].
- **Pricing:** $39 / $59 / $99 per month [S24].
- **Risk:** A competitor places it under LinkedIn User Agreement §8.2 ("bots or other unauthorized automated methods") [S9, S35].

### 4.11 LinkedWrite AI
- **Entry point:** **"Write with AI" button inside the LinkedIn comment box, which appears after you click into the box.** This is functionally the same as InlineAI's pill [S21].
- **Controls:** 5 tones.
- **Pricing:** Free 10/day; Pro $9/mo.
- **Other:** No API key, never posts. Only 8 users [S21].

### 4.12 Reply Chief
- **Entry point:** "Magic Reply" button inside comment boxes. You choose from suggested replies to insert one [S22].
- **Controls:** 12 tones.
- **Pricing:** $5.99/mo or $149 lifetime.
- **Other:** Does not post automatically. About 70 users [S22].

### 4.13 ToneQuill (formerly "Engage AI" listing pmphmjnn…)
- **Entry point:** "✨ AI Comment" button on hover, or Alt+G [S23].
- **Controls:** 13 tones, 25 languages.
- **Pricing:** Free 15/day; Pro $3/mo.
- **Privacy:** Sends post text, author name and settings plus an anonymous ID; "never posts anything for you" [S23].

### 4.14 Gromming
- **Entry point:** "Comment with AI" on each post and "Reply with AI" next to each comment [S20].
- **Controls:** 7 personas, including Analyst, Motivator, Comedian and "Tactical Questioner". These sit between tone and angle.
- **Traction:** 70 users [S20].

### 4.15 ChatterBox (open source)
- **License and platforms:** MIT. Covers X and LinkedIn. Reddit is mentioned in the About text only [S40].
- **Entry point:** Template buttons appear below the reply box after you click Reply. Templates: Question, Funny, Agree, Sarcastic, Insightful, Disagree, Congrats, Respond, Encourage.
- **Model access:** OpenAI key per the README, OpenRouter per the troubleshooting section. Stored locally.
- **Traction:** 12 stars, 22 commits. Not on the CWS [S40].

### 4.16 Other BYO-key or open tools
- **tweetGPT** [S41]
  - MIT, 659 stars, user's own OpenAI key, no backend.
  - Archived 3 June 2024; the author moved to a proprietary product.
- **XReplyGPT** [S27]
  - User's own OpenAI key; triggered by keyboard shortcut.
  - 127 users, 3.5★ (6), last updated October 2024.
- **TweAI** [S42]
  - Apache-2.0, X only.
  - Personas plus custom system prompts, set per account.
  - Not on the CWS.
- **LinkedIn Comment Pro** [S25]
  - User's own Groq key, Llama 3.3 70B.
  - Button next to the comment box plus a tone dropdown.
  - 13 users, updated July 2025.
- **X Reply AI** [S26]
  - Any OpenAI-compatible key.
  - LLM calls go "directly from your browser to your provider", with no telemetry.
  - X only, 4 users.

### 4.17 Platform-native and general writers
- **LinkedIn:**
  - Removed in-composer "rewrite with AI" and post "enhance" tools in summer 2026 [S31, S29].
  - Launched **Post Proofreader** for eligible Premium members [S29].
  - No AI comment drafting found.
- **X:** No native reply drafter confirmed. A secondary report says Grok can "draft replies" [S36a] **(unverified)**.
- **Grammarly:**
  - On-demand generative AI in the Chrome extension (compose, rewrite, reply) [S39].
  - "Reply quickly" is documented for email only [S38].
  - **No LinkedIn comment-specific entry point found.**

---

## 5. Platform policy and risk

### LinkedIn
- **Prohibited software:** LinkedIn prohibits third-party software, "including … browser plug-ins, and browser extensions", that "scrape, modify the appearance of, or automate activity on LinkedIn's website". It adds: "Any member who uses tools for such purposes is in violation of the User Agreement." Accounts may be restricted or closed [S34].
- **User Agreement §8.2** (effective 3 November 2025) bans "bots or other unauthorized automated methods". It also bans automation that would "drive inauthentic engagement", and software including "browser plugins and add-ons" used to scrape [S35].
- **2026 enforcement signals:**
  - **30 July 2026:** CPO Hari Srinivasan said LinkedIn caught "hundreds of thousands" of automated comments and blocked "billions" of automated posting attempts [S31].
  - **Same date:** the "Seems like AI slop" report option launched [S31, S30].
  - It had more than 1 million uses within about two weeks [S33].
  - Content classified as slop gets about 40% fewer views [S33].
  - The option extends to comments [S32, S33].
  - LinkedIn removed its own AI rewrite and enhance tools, replacing them with a proofreader that "does not change your voice" [S31, S29].
- **Reported tool enforcement:**
  - **Kleo:** extension removed after a cease-and-desist [S16, S17] *(competitor sources)*.
  - **Taplio X:** classed as automation in Taplio's own manual [S8].
  - Several vendors (AuthoredUp, Gem, Waalaxy) publish help articles on LinkedIn "extension warning" notices [S47].

### X
- **API reply restriction (23 February 2026):** Replies made through the self-serve API's POST /2/tweets endpoint are allowed only if the original author mentioned or quoted the replying account. Nikita Bier called the effort "Operation Kill the bots" [S37].
- **Suspensions (28 May 2026):**
  - X suspended accounts that used AI agents to automate replies.
  - Bier: AI for proofreading or grammar is fine, but autonomous agents posing as organic engagement are "strictly forbidden" [S36].
  - Summoning bots such as Grok is allowed [S36].
- **42,000 AI reply accounts removed (24–25 July 2026):** Bier said X removed 42,000 accounts that used chatbots to automate replies [S50]. This is a platform disclosure, not an audited figure.
- **Developer guidelines:**
  - AI-powered replies "require prior approval from X".
  - "Deploying AI-generated replies without approval is a violation."
  - Auto-liking is prohibited.
  - "Non-API automation (scraping, browser automation) results in permanent suspension" [S48].
- **Unverified:** The help-centre automation rules page (help.x.com) returned HTTP 403 to our fetcher, so its exact current wording is **not verified directly**.

### Risk spectrum (where products sit)

| Risk | Behaviour | Examples |
|---|---|---|
| Lowest | Human writes; AI proofreads | LinkedIn Post Proofreader, Grammarly |
| Low | AI drafts on an explicit click; human edits and posts; no extra UI on every post | **InlineAI**, LinkedWrite AI, Reply Chief |
| Moderate | Per-post injected buttons; feed overlays; bulk drafting | Gromming, ToneQuill, LiGo bulk replies |
| High | Session-based extensions that automate or monitor (LinkedIn says it treats them as automation) | Taplio X, Kleo (removed) |
| Highest | Auto-posting agents, auto-like/comment queues, purchased accounts | Commentify, AI Tweet Reply Assistant, ReplyGuy (Reddit) |

**Caveat for InlineAI:** Any content script that injects UI on linkedin.com technically "modifies the appearance" under LinkedIn's wording [S34]. The defensible position is minimal injection:
- appear only on focus
- no scraping beyond the post being replied to
- no network calls to our own servers
- **never** posting or clicking on the user's behalf

---

## 6. Positioning and gaps for InlineAI

### Gaps found

1. **An open-source, BYO-key, no-backend extension covering both LinkedIn and X that is maintained and published on the store.**
   - Every open or BYO tool found is abandoned, X-only, single-provider, or has fewer than 150 users:
     - tweetGPT (archived) [S41]
     - XReplyGPT (stale since Oct 2024) [S27]
     - TweAI (X only, not on the store) [S42]
     - ChatterBox (12 stars, not on the store) [S40]
     - LinkedIn Comment Pro (Groq only) [S25]
     - X Reply AI (X only) [S26]
   - The commercial leaders all proxy through vendor servers, and several disclose PII collection [S1, S10, S11].
2. **Several providers, including local models.**
   - No competitor found supports Anthropic, Gemini, OpenRouter, Groq **and** local Ollama.
   - Local inference is a privacy story nobody else tells. The nearest is ReplyMate's on-device WebLLM [S49] **(listing only, unverified)**.
3. **Angles rather than tones.**
   - Most tools sell registers: 5 to 13 tones [S21, S22, S23].
   - LinkedIn's anti-slop push penalises low-value comments [S31, S33], so an intent-first menu (insight, question, experience, congratulate) is a quality story, not just a style one.
4. **Transparent prompts.**
   - No competitor found shows its system prompt.
   - Showing the per-platform prompt fits the open-source positioning and lets users steer away from "AI-sounding" output, the most common complaint [S18a, S19, S9].
5. **"Assist, never act" as a hard guarantee.**
   - The market is splitting: agents that auto-post (Commentify) versus tools that require a click.
   - Both platforms are cracking down on agents [S36, S37, S31].
   - InlineAI can say it never posts, never likes, makes no feed overlays and has no server, and back the claim with verifiable code.
6. **Price.**
   - Paid competitors charge $3–$199/mo, with daily caps of 3–15 drafts on free tiers [S21, S22, S23, S25a].
   - With BYO key, a heavy user's cost is model tokens. Typically cents per day for small models *(estimate, not sourced)*.
7. **Voice samples instead of an opaque "voice training" upsell.** Style training is a paid tier at Reepl Premium [S11], Supergrow ("Content DNA") [S15] and Taplio [S7]. InlineAI gives it free and keeps it local.

### Positioning statement (draft)
> *InlineAI is the open-source, bring-your-own-key comment assistant for LinkedIn and X. One click in the comment box drafts a reply in your voice. An optional angle menu decides what the comment actually adds. It never posts for you, and your key and drafts never touch our servers, because there are none.*

### Risks and counter-points
- **Setup friction:** BYO key is a barrier for non-technical users. LinkedWrite advertises "No API key required" [S21]. Local Ollama and the Groq free tier help reduce it.
- **Small audience:** Tiny open tools have stayed tiny (12–659 stars). Distribution, meaning the CWS listing, a case study and Product Hunt, matters as much as features.
- **Selector breakage:** Both sites change their DOM often. MagicReply's "button doesn't appear" reviews show the cost [S19].
- **Policy drift:** LinkedIn's wording covers any extension that changes the UI [S34]. Keep the footprint minimal and document it.

---

## 7. Sources

Vendor-authored comparison pages are marked **(competitor blog)**. CWS = Chrome Web Store.

- **S1** CWS: Engage AI – ChatGPT for Social Media. https://chromewebstore.google.com/detail/nelhhkchoapcbpcgpmmiahfkcdhgecaf
- **S2a** CWS reviews: Engage AI. https://chromewebstore.google.com/detail/nelhhkchoapcbpcgpmmiahfkcdhgecaf/reviews
- **S2** Chromeboard listing "Linkedin Engage Ai" (button opens tone selector). https://chromeboard.com/extension/linkedin-engage-ai-fmddplceibafdomknoaimellkpgffchl
- **S3** Toolmage: Engage AI guide (icon in comment box, tone window, Generate). https://www.toolmage.com/en/tool/engage_ai/
- **S4** Engage AI help (Atlassian): customise tones. https://engageai.atlassian.net/wiki/x/gYAX
- **S5** Engage AI pricing (Engagement Community). https://engage-ai.co/pricing
- **S6** Jason Tan, "The Hypocrisy of AI Commenting and Why We Built It Anyway" (13 Sep 2025). https://jpctan.substack.com/p/the-hypocrisy-of-ai-commenting-and
- **S7** Taplio pricing. https://taplio.com/pricing
- **S8** MagicPost, "Is Taplio Safe?" (competitor blog; cites the archived Taplio manual https://web.archive.org/web/20241108124807/https://support.taplio.com/taplio-x---chrome-extension/6QikfbcuN7dw5LLCXFKoc7/taplio-x-user-manual/uvA8k9X5q6jhHc3ybfait7). https://magicpost.in/blog/is-taplio-safe
- **S9** MagicPost, "8 Best LinkedIn Comment Generators in 2026" (competitor blog, updated 9 Oct 2026). https://magicpost.in/blog/best-linkedin-comment-generators
- **S10** CWS: LigoAI / LiGo for LinkedIn. https://chromewebstore.google.com/detail/ligo-for-linkedin/dlclgkldbjggemolgmajabobdcofgjof
- **S11** CWS: Reepl AI. https://chromewebstore.google.com/detail/reepl-ai-create-engage-an/dkfmadebibibgfogainfmieipbgffomp?hl=en
- **S11a** Reepl pricing. https://reepl.io/pricing
- **S12** ReplyGuy homepage and pricing. https://replyguy.com/
- **S12a** LiGo help centre: plans (via search summary; the page returned 403 to direct fetch). https://ligosocial.com/help-center/article/account-management/understanding-ligo-plans
- **S12b** AppSumo Q&A: LiGo low AI comment limit. https://appsumo.com/products/ligo/questions/why-the-low-limit-of-ai-linkedin-comment-1432612
- **S13** Tweet Hunter pricing. https://tweethunter.io/pricing
- **S14** CWS: Tweet Hunter X: Sidebar for X. https://chromewebstore.google.com/detail/tweet-hunter-x-sidebar-fo/amoldiondpmjdnllknhklocndiibkcoe?hl=en
- **S15** Supergrow pricing. https://www.supergrow.ai/pricing
- **S15a** Supergrow LinkedIn engagement feature page. https://www.supergrow.ai/features/linkedin-engagement
- **S16** AuthoredUp, "Kleo review" (competitor blog, updated 11 Aug 2026). https://authoredup.com/blog/kleo-review
- **S17** LiGo, "Best Kleo alternative" / "Kleo Got Banned" (competitor blog; via search summary, 403 on fetch). https://ligosocial.com/blog/best-kleo-alternative-linkedin-chrome-extension and https://ligosocial.com/kleo-alternative
- **S18** CWS: MagicReply – AI Replies for Twitter. https://chromewebstore.google.com/detail/pamhbelaneapiainlgkpamangfckdnac
- **S18a** Third-party listings for MagicReply pricing and the Fast Company review (via search summary). https://www.toolify.ai/tool/magicreply ; https://fastcompanyme.com/?p=25016
- **S18b** https://magicreply.io/ returned 302 to `ww547.magicreply.io/?tkn=…` (checked 13 Nov 2026)
- **S19** CWS reviews: MagicReply. https://chromewebstore.google.com/detail/pamhbelaneapiainlgkpamangfckdnac/reviews?hl=en
- **S20** CWS: Gromming. https://chromewebstore.google.com/detail/hojhigakmgiggfpgnjegonakdgjlclbb
- **S21** CWS: LinkedWrite AI LinkedIn Comment Writer. https://chromewebstore.google.com/detail/ekpmiimcoaldmhjnlekcoiikhogefccf
- **S22** Chromeboard: Reply Chief. https://www.chromeboard.com/extension/reply-chief-free-linkedin-fmigngdcmjgeojnnocphdnkdlkfeiiig
- **S23** CWS: ToneQuill (formerly Engage AI). https://chromewebstore.google.com/detail/engage-ai/pmphmjnnepnhohggpedpamlhemclkbem
- **S24** Commentify homepage. https://commentify.co/
- **S25** CWS: LinkedIn Comment Pro. https://chromewebstore.google.com/detail/kkfgibidbbocponcoelfiijjellcnbnc
- **S25a** CWS: AI Commenter for LinkedIn. https://chromewebstore.google.com/detail/iodoelgmgpdpcglfedkgnicegdcjidde
- **S25b** CWS: ReplyWise (LinkedReply). https://chromewebstore.google.com/detail/linkedreply-ai-linkedin-c/ncdlpopekgclgojcgiliaaihkphfpocf
- **S25c** CWS: Commentica. https://chromewebstore.google.com/detail/ai-comment-generator-for/moekalockdkckeaeplhopmbcnmcknbof
- **S26** CWS: X Reply AI. https://chromewebstore.google.com/detail/hgmdcibggbggdijcibeffbkemokaeheo
- **S26a** CWS: AI Tweet Reply Assistant for X. https://chromewebstore.google.com/detail/ai-tweet-reply-assistant/kjkcncliehongiolgfmdmjblloghhkkb
- **S27** CWS: XReplyGPT. https://chromewebstore.google.com/detail/xreplygpt/ajjgpcaiofpdenhkmabcadabajmimpdk
- **S28** CWS: X Reply Assistant (via search summary). https://chromewebstore.google.com/detail/x-reply-assistant/hbmamdchbkbfppdkckcboajfmdlgefjd
- **S29** Social Media Today, "LinkedIn ditches post enhancement, launches Post Proofreader" (20 Sep 2026). https://www.socialmediatoday.com/news/linkedin-ditches-post-enhancement-launches-post-proofreader/830851/
- **S30** Social Media Today, "LinkedIn offers the option to report AI slop". https://www.socialmediatoday.com/news/linkedin-offers-the-option-to-report-ai-slop/
- **S31** Engadget, LinkedIn testing "Seems like AI slop" reporting tool (30 Jul 2026). https://engadget.com/2227188/linkedin-testing-seems-like-ai-slop-reporting-tool
- **S32** Post Planner newsletter (22 Sep 2026), slop reporting extended to comments. https://milled.com/postplanner/1m-people-reported-linkedin-ai-posts-Nw1VqlWlodYCk8KC
- **S33** Analytics India Magazine, "AI slop on LinkedIn gets 40% fewer views" (Oct 2026). https://analyticsindiamag.com/ai-news/ai-slop-on-linkedin-gets-40-fewer-views-confirms-company
- **S34** LinkedIn Help: Prohibited software and extensions. https://www.linkedin.com/help/linkedin/answer/a1341387
- **S35** LinkedIn User Agreement §8.2 (effective 3 Nov 2025). https://www.linkedin.com/legal/user-agreement
- **S36** PiunikaWeb, "X suspends accounts using AI for replies" (28 May 2026). https://piunikaweb.com/2026/05/28/x-suspend-accounts-ai-replies/
- **S36a** Pulse summary of Social Media Today on Grok drafting replies (unverified). https://www.pulse.bot/digital-marketing/news/x-plans-to-combat-ai-generated-content-while-promoting-grok-8c3d9b4a-5a77-4092-9f4a-8c60320deb5d
- **S37** PiunikaWeb, "X API blocks automated spam replies" (24 Feb 2026). https://piunikaweb.com/2026/02/24/x-api-blocks-automated-spam-replies/
- **S38** Grammarly blog: GrammarlyGO email replies. https://www.grammarly.com/blog/product/grammarlygo-email-replies/
- **S39** Grammarly support: generative AI availability. https://support.grammarly.com/hc/en-us/articles/14528857014285
- **S40** GitHub: theognis1002/chatterbox. https://github.com/theognis1002/chatterbox
- **S41** GitHub: yaroslav-n/tweetgpt (archived). https://github.com/yaroslav-n/tweetgpt
- **S42** GitHub: froggychips/tweai. https://github.com/froggychips/tweai
- **S43** Product Hunt: OpenComment AI. https://www.producthunt.com/posts/1183260
- **S44** AuthoredUp 6.7 release notes. https://roadmap.authoredup.com/news/authored-up-6-7-import-your-full-linked-in-history-redesigned-editor-toolbar-and-coauthor-beta
- **S45** Typefully pricing page. https://typefully.com/pricing
- **S46** Hypefury pricing. https://hypefury.com/pricing/
- **S47** AuthoredUp help, "Important notice from LinkedIn". https://authoredup.com/help/important-notice-from-linkedin ; Gem help, "Extension warnings from LinkedIn". https://help.gem.com/databases/gem-help-center/extension-warnings-from-linkedin
- **S48** X Developer Guidelines. https://docs.x.com/developer-guidelines
- **S49** Chromeboard: ReplyMate (WebLLM on-device). https://chromeboard.com/extension/replymate-ehakmbhencmboidbhjecighefplfbgmh

- **S50** Let's Data Science, "X Says It Removed 42,000 Chatbot Reply Accounts". https://letsdatascience.com/news/x-says-it-removed-42000-chatbot-reply-accounts-0e994445

### Method notes and limitations
- Some vendor pages returned 403 or 503 to the fetcher: the LiGo site, Taplio support, help.x.com, and the CWS listings for Supergrow and Taplio X. Facts about these come from search-result summaries and are marked as such.
- No Reddit threads specifically about LinkedIn or X comment extensions turned up in searches. Complaint evidence comes from CWS reviews, Trustpilot (via S8) and press.
- Entry-point classifications rest on store listings and docs, not hands-on installs. Screenshots were not inspected.
