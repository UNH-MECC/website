---
title: "Wave Tank Baseline Trials at Chase Ocean Engineering Lab"
date: 2026-11-28
author: "UNH MECC Team"
mesh: "sunset"
images:
  - alt: "Wave tank baseline run"
    caption: "Scaled prototype entering regular wave sweep"
    mesh: "sunset"
  - alt: "Heave response sensor array"
    caption: "Optical tracking targets mounted along the bow"
    mesh: "ocean"
  - alt: "Wave probe calibration"
    caption: "Upstream wave probe calibration check"
    mesh: "lagoon"
  - alt: "Pitch damping data review"
    caption: "Comparing tank heave logs with numerical model"
    mesh: "orchid"
---

We kicked off baseline hydrodynamic testing in the Chase Ocean Engineering Lab wave tank using the scaled 2027 prototype. Regular wave sweeps across three target periods gave us clean heave and pitch response curves to compare against our simulation model. Before each test block, we ran a still-water decay trial to capture the natural oscillation frequency and verify that the tank wall reflections had settled down. Having a repeatable calibration routine at the start of every shift kept our run-to-run variance remarkably low.

Preliminary data shows strong damping alignment around our peak design frequency, with only minor phase lag in the extreme steepness runs. Those discrepancies are already guiding our updated drag coefficients for the next iteration of the numerical model. High-speed video footage revealed a small bow splash transient during the steepest wave fronts that was not fully represented in our linear potential-flow assumptions. Adding a tuned viscous damping term brings the simulated peak excursion within a few percent of the physical measurements.

The instrumentation setup performed reliably throughout the multi-day campaign, capturing synchronized data from the upstream wave probes, onboard IMU, and inline tether load cell. We logged over forty discrete sea-state trials ranging from calm swells to steeper storm-envelope conditions. Every dataset was automatically stamped with run metadata and backed up to the team server at the end of each tank session. That clean archival workflow makes it easy for any subteam member to pull exact trial traces without hunting through local laptops.

Over the next two weeks, the hydrodynamics group will process the high-speed camera tracking logs and share the updated load envelopes with the mechanical and controls subteams. Those peak tension numbers will inform final pin sizing on the mooring clevis and confirm our structural safety factors. Meanwhile, the controls team will use the measured wave elevation traces as synthetic inputs for their hardware-in-the-loop simulator. Together, these updates close the loop between tank observations and the next revision of the converter design.
