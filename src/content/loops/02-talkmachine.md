---
order: 2
callNumber: "LOOP 2024.10 .TLK-MVP"
startDate: "2024-10-01"
company: "TalkMachine"
role: "Staff / Founding Mobile Engineer"
period: "Oct 2024 – Apr 2026"
title: "Native Android Audio Engine & 1-Week AI-Accelerated MVP"
loopMetricBefore: "1 month"
loopMetricAfter: "1 week"
loopMetricLabel: "Audio Capture MVP Sprint"
secondaryMetrics:
  - "Capacitor → Native Kotlin + Compose"
  - "Real-time WebSocket audio streaming"
  - "Live AI translation & summarization"
constraint: "An unreleased hybrid Capacitor prototype stalled with audio latency and lifecycle bugs while the founding team needed deterministic pause/resume recording, live WebSocket streaming, and AI summarization on tight startup runway."
intervention: "Joined as the first external engineer with the founding team, built low-level Android pause/resume audio capture APIs and WebSocket pipelines in a 1-week AI-accelerated sprint, took the product to production, and migrated the client to native Kotlin and Jetpack Compose."
tighterLoop: "Compressed a projected 1-month audio milestone into a single 7-day sprint and replaced brittle hybrid wrappers with predictable native Compose lifecycles and sub-second voice turnarounds."
techStack:
  - "Kotlin"
  - "Jetpack Compose"
  - "Android AudioRecord"
  - "WebSockets"
  - "AI Summarization"
---
Direct native audio buffers and structured WebSocket framing eliminated the timing jitter of hybrid wrappers, letting users pause, resume, transcribe, and translate voice streams cleanly in production.
