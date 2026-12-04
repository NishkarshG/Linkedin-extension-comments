# Case study: how "Write with AI" appears in the comment box

> Part of the [design decisions log](design-decisions.md), which records every decision for the case study.

**Decision:** the default is a floating pill inside the comment box, with a small arrow that opens a menu of comment angles (option A+D). People who want something different can choose angle chips under the box, or keyboard shortcut only, in Settings → How Quip appears.

## The problem

InlineAI has to offer an AI action inside someone else's product, LinkedIn's and X's comment boxes, without:

- getting in the way of people who comment by hand,
- breaking every time LinkedIn or X change their page code,
- pushing people towards generic, low-effort comments, which is the very thing InlineAI exists to fix.

## Options we explored

We built all five as clickable prototypes ([Quip Entry Lab](https://claude.ai/artifact/9C7Bas6t89moqV7hAzhaZS)) and gave testers the same task: "Write a comment on Priya's post using AI."

| Option | What it is | Kept? | Why |
|---|---|---|---|
| A · Floating pill | Quip appears in the corner of the box on focus | **Yes, as the base of the default** | Seen straight away; lives in its own Shadow DOM, so site redesigns rarely break it; works the same on LinkedIn and X |
| B · Toolbar icon | Quip beside LinkedIn's emoji and photo buttons | No | Must be inserted into LinkedIn's own markup, which changes often, and X needs a second version. A 30px icon among the site's own is easy to miss |
| C · Ghost text | "Press Tab and Quip drafts a reply…" | No, but its idea lives on | Taking over Tab breaks keyboard and screen-reader navigation, and many people skip placeholder text. The keyboard-first benefit is kept through Alt+Shift+W and the "Keyboard shortcut only" setting |
| D · Intent chips | A row of angles under the box | **Yes, as an option and inside the default** | Letting people steer the angle makes comments less generic. As the default, a row under every box adds clutter, so the angles moved into the pill's menu |
| A+D · Pill with angles | A, plus an arrow that opens D's angles | **Default** | One click still writes, so the fast path is unchanged; the angle menu is there for people who want control |

## Why A+D is the default

1. **Most people never change defaults,** so the default has to be the best experience on its own, not a compromise.
2. **Easy to find.** The pill appears where the person is already looking, the moment they click into the box.
3. **Robust.** It's drawn in its own Shadow DOM and positioned next to the box rather than inserted into the site's markup, so LinkedIn and X redesigns rarely break it. Options B and D-as-a-row depend far more on the site's layout.
4. **Quality without friction.** A plain click uses "Best fit", where the skill prompt picks the angle and can skip posts not worth a comment. The arrow gives people who care a way to steer it, without forcing a decision on everyone.
5. **Respectful of the page.** Once the box has text, the pill shrinks to Quip's face and moves out of the way, and it never posts anything by itself.
6. **Accessible.** It's a real button with a label, keyboard focus and a menu that works with arrow keys and Escape. Nothing takes over Tab.
7. **It matches what people already know.** In our [competitor research](competitor-research.md), 11 of 19 tools that run on the page put the AI at or next to the comment box, and in-box buttons were the single most common pattern. None we found pairs a one-click default with an optional angle menu, so the split pill is familiar but still distinctive.
8. **It keeps the account safe.** LinkedIn and X both cracked down on automated engagement in 2026. A button that drafts only on an explicit click, adds nothing to posts you don't interact with, and never posts sits at the low-risk end of what both platforms allow.

## What people can change

| Setting | Choices | Default | For whom |
|---|---|---|---|
| How Quip appears | Pill in the box · Pill and angle chips · Keyboard shortcut only | Pill in the box | Chips: people who always choose an angle. Shortcut only: people who find any button distracting |
| What one click writes | Best fit for the post · Add insight · Ask a question · Share experience · Congratulate | Best fit | People who mostly comment one way |
| Angle arrow on the pill | On / Off | On | People who want the plainest possible pill |

Chips only show while the box is empty, so they never cover LinkedIn's Post button or X's Reply button once a comment is written.

## Test results

Fill in from the Entry Lab's results table (time to find, wrong clicks, angle used).

| Option | Testers | Average time to find | Wrong clicks | Notes |
|---|---|---|---|---|
| A · Floating pill | | | | |
| B · Toolbar icon | | | | |
| C · Ghost text | | | | |
| D · Intent chips | | | | |
| A+D · Pill with angles | | | | |

## What we'd watch after launch

- How many people change "How Quip appears" from the default, and to what.
- How often the angle arrow is used compared with a plain click.
- Whether comments written with a picked angle get edited less before posting.
