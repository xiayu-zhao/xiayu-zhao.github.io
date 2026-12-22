---
permalink: /research/
title: "Research"
description: "Research projects by Xiayu (Summer) Zhao: roof-defect detection, hexapod roof inspection, soft drone landing, and language-guided robot navigation."
author_profile: true
---

{% include research-garden.html %}

I study how robots can inspect infrastructure autonomously. My dissertation is *Endowing Aerial Robots with Ground Mobility and Multimodal Perception for Autonomous Roof Inspection in Construction*.

I led the design, fabrication, and experimental validation of the robots below. Five of my first-author papers are supported by NSF Award No. ECCS-2525503. They cover the hexapod, the soft landing platform, the tactile gripper, the pneumatic landing gear, and open-vocabulary navigation.

## Roof-defect detection

RRD-SegNet is a segmentation network that finds and outlines roof defects in real time. It is efficient enough for mobile use.

- **Dataset:** 85.2% precision and 76.8% recall (mAP50 74.1%) on 1,350 images with six classes. It outperformed state-of-the-art models.
- **Field tests:** F1 scores from 0.720 to 0.945, at 1.62 ms per frame.
- **Recognition:** Featured journal cover, Volume 40, Issue 23.

<figure class="research-figure">
  <a href="{{ '/posts/2025/03/journal-cover-feature/' | relative_url }}"><img src="{{ '/images/awards/journal-cover-web.jpg' | relative_url }}" alt="Journal cover showing the roof defect detection method, a hexapod robot on a roof, and detected defects" loading="lazy"></a>
  <figcaption>Cover of <em>Computer-Aided Civil and Infrastructure Engineering</em>, September 2025.</figcaption>
</figure>

Paper: [Zhao and Jebelli, 2025](https://doi.org/10.1111/mice.13471)

## Hexapod roof inspection

SaHa is a six-legged robot for inspecting sloped roofs. It adapts its gait to the slope and uses infrared sensors to detect edges.

- **Simulation:** Roof pitches up to 6/12 (26.6°), with over 90% hazard detection.
- **Physical trials:** On a shingled roof mock-up with a 4/12 pitch (18.4°), pitch variation was 33% lower and roll variation 39% lower than with a baseline gait. The robot avoided the edge from all 8 approach directions.
- **Recognition:** First Place, ASCE 2025 Global Robotics and Automation Competition.

Paper: [Zhao, Liu, and Jebelli, 2025](https://doi.org/10.1061/AOMJAH.AOENG-0088)

## Soft drone landing and contact sensing

This soft pneumatic platform lets a drone land gently on a surface and inspect it. It has 4, 6, or 8 legs and combines visual, tactile, and spatial sensing.

- **Simulation:** Stable contact on slopes up to 30°, where the rigid baseline failed. Accuracy was 95.3% for contact detection and 89.8% for stable contact.
- **Benchtop tests:** A physical soft-leg prototype matched the simulated bending.
- **Drop tests of the earlier landing gear:** 68% lower impact force than rigid gear, with 15 kPa peak pressure.

Papers: [Zhao, Liu, and Jebelli, 2026](https://doi.org/10.1016/j.cacaie.2026.100104) (platform); [Zhao et al., 2026](https://doi.org/10.1061/9780784486979.019) (tactile gripper); [Zhao et al.](https://doi.org/10.1007/978-3-032-19744-3_42) (landing gear)

## Language-guided navigation

Construction sites change often, and people describe them in everyday words. I use large language models with value maps and scene graphs so that robots can navigate from open-ended language. Related work covers terrain-adaptive path planning and natural-language robot control.

Papers: [Zhao and Jebelli, 2026](https://doi.org/10.1061/9780784486979.022) (open-vocabulary navigation); [Zhao, Ren, and Jebelli, 2026]({{ '/publication/2026-01-03-llm-driven-safe-robotic-navigation-construction' | relative_url }}) (terrain-adaptive planning); [Zhao and Jebelli, 2024]({{ '/publication/2024-06-02-grounding-llm-robot-control' | relative_url }}) (natural-language control)

## Earlier work

Before my Ph.D., I worked on 3D concrete printing, robot-arm programming, and computational design at Tsinghua University. See the [Portfolio]({{ '/portfolio/' | relative_url }}) for projects and the [Publications]({{ '/publications/' | relative_url }}) page for the full list of papers.
