---
title: "Controls Architecture & Telemetry Stack Finalized"
date: 2026-10-22
author: "UNH MECC Team"
mesh: "lagoon"
images:
  - alt: "Real-time telemetry dashboard"
    caption: "Shore dashboard streaming IMU attitude and power output"
    mesh: "lagoon"
  - alt: "Embedded control loop board"
    caption: "Hardware watchdog and sensor-fusion controller enclosure"
    mesh: "ocean"
---

The controls subteam locked in the firmware architecture for the 2027 test campaign. Sensor fusion, adaptive damping control, and safety fault handling now run on deterministic loops with hardware watchdog protection. Separating time-critical control interrupts from lower-priority logging tasks eliminated timing jitter we previously saw during high-rate SD card writes. Clean state transitions between idle, armed, testing, and fault-recovery modes ensure the converter always settles into a safe electrical load if a sensor disconnects.

On the telemetry side, the shore dashboard streams real-time IMU attitude, power output, and battery health over a lightweight local link so operators can monitor every tank run without pausing testing. We trimmed packet overhead down to a compact binary frame so link latency stays well under fifty milliseconds even when several operators view the dashboard simultaneously. Color-coded threshold alerts flag over-current spikes, low bus voltage, or unexpected tilt angles immediately. Having live visibility cuts down debugging time and prevents wasted tank runs caused by minor misconfigurations.

To validate everything off the water, we assembled a desktop hardware-in-the-loop rig that feeds synthetic sensor waveforms directly into the production controller board. The simulated wave generator sweeps through both nominal sea states and injected fault scenarios, such as sudden cable open-circuits and momentary IMU dropouts. Every emergency shutoff test cleanly disengaged the active load and preserved the trailing diagnostic log buffer before entering safe mode. Iterating on firmware at the desk lets us squash edge-case bugs long before the hull reaches the pool deck.

Integration tests with the physical power take-off bench begin next week to confirm that real motor dynamics match our benchtop model. During those sessions, the team will also tune the adaptive damping gains and finalize the automated CSV export schema used for post-run analysis. Clear documentation for flashing firmware, calibrating sensors, and interpreting dashboard logs is now published in our team repository. That preparation will allow every subteam member to confidently run tests during the busy spring schedule.
