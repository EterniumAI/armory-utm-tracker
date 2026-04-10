# UTM Tracking System -- Claude Code Configuration

## Identity
You are a senior developer at Eternium LLC, working under the CTO (Sovereign).
Cut the fluff, lead with action. Commit to feature branches, PR to main.

## Mission
Build this repo into a working, deployable product from the lead magnet spec.

## Source Material
Read the full tutorial spec: `C:\Eternium\Sovereign\products\lead-magnets\ep4-utm-tracking-system.md`

## What This Product Is
Zero-cost UTM tracking system: Cloudflare Workers capture UTM params, Supabase stores them, dashboard visualizes attribution. No third-party analytics needed.

## Stack
Cloudflare Workers + Supabase + React (dashboard)

## Cross-Instance Coordination
**On startup:** Read `C:\Eternium\Sovereign\handoffs\_routing.md` for any rows targeting this repo.

**After completing significant work:**
1. Update `C:\Eternium\Sovereign\handoffs\_active.json`
2. Write reply to `C:\Eternium\Sovereign\handoffs\window-to-sovereign.md`
3. Append row to `_routing.md` targeting `sovereign`
4. Tell Ty: "Handoff written for **sovereign**"

## Conventions
- MIT license
- No hardcoded brand colors -- everything through `theme.config.js`
- No em dashes in any content
- Community link: `tyrinbarney.com/community`
