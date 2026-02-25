# README: Temporal Comparison Mode

## Overview

The **Temporal Comparison Mode** is a specialized clinical workflow designed for side-by-side longitudinal analysis. It allows users to compare a "Baseline" (historical) study with a "Follow-up" (recent) study in a synchronized environment. This mode automates the layout, sorting, and spatial linking of series to streamline the assessment of lesion progression or treatment response over time.

---

## Key Features

### 1. Automated 1x2 Layout

Upon entering the mode, the viewer automatically triggers a **1x2 grid layout**.

* **Left Viewport**: Populated with the **Baseline** (oldest) study.
* **Right Viewport**: Populated with the **Follow-up** (newest) study.

### 2. Intelligent Temporal Sorting

The system automatically parses the DICOM metadata for `StudyDate` (0008,0020) and `StudyTime` (0008,0030). It sorts all available studies chronologically to ensure the comparative timeline is consistent and intuitive for the clinician.

### 3. Cross-Viewport Synchronization

To maintain anatomical context during navigation, the mode implements two primary types of synchronization:

* **Scroll Sync (`imageSliceSynchronizer`)**: Moving through slices in one viewport automatically scrolls the other.
* **Zoom/Pan Sync (`cameraSynchronizer`)**: Magnifying or moving the image in one viewport mirrors the action in the other, ensuring the same anatomical area is visualized in both frames.

---

## Technical Specifications: Synchronization Logic

The mode uses the **Frame of Reference UID (0020,0052)** to determine the most accurate synchronization method:

| Condition | Sync Method | Description |
| --- | --- | --- |
| **Matching UID** | **Spatial Synchronization** | Coordinates viewports in 3D physical space using `ImagePositionPatient` (0020,0032). Best for series acquired in the same session. |
| **Differing UID** | **Relative Synchronization** | Coordinates viewports based on slice index or percentage. Essential for longitudinal studies where the patient was re-positioned across different dates. |

---

## Architecture Implementation

### Hanging Protocol

The layout is governed by a custom Hanging Protocol defined in `extensions/default`. It specifies:

* **Filtering**: Selects series based on modality (e.g., CT, MR) and date.
* **Sync Groups**: Defines `zoomPanSyncGroup` and `scrollSyncGroup` to link the viewports.

### Service Integration

* **`HangingProtocolService`**: Manages the 1x2 grid state.
* **`SyncGroupService`**: Handles the registration and lifecycle of Cornerstone3D synchronizers.

---

## How to Use

1. **Launch**: Select the **Temporal Comparison** mode from the study list for a patient with multiple studies.
2. **Navigate**: Use the mouse wheel or scroll bar in either viewport. Both images will move in unison.
3. **Inspect**: Zoom into a region of interest (e.g., a suspected lesion). Both viewports will zoom to the same level, allowing for direct size and morphology comparison.

## Test dicom link:https://drive.google.com/file/d/1qxfsIvhonsKHQVPP7yH622piK0Yms9-G/view?usp=sharing
