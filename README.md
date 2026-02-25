# Progressive DICOM Loading Feature

## Overview

This feature implements a **"Fast-Preview" workflow** for medical imaging. It allows the viewer to load a lightweight, low-resolution version of a study instantly (**Series A**), providing the user with the option to swap to the full-fidelity, high-resolution data (**Series B**) on demand.

This is achieved via a **Series-Swap mechanism** that replaces the active viewport's `DisplaySet` based on DICOM metadata tags.

---

## Technical Workflow

1. **Initial Load**
   The app identifies the `DisplaySet` tagged with:

   ```
   ImageType: ["LOW"]
   ```

   and loads it into the viewport.

2. **Metadata Signaling**
   The `ImageType (0008,0008)` tag is used as the hardcoded differentiator.

3. **User Request**
   The user clicks the **"Load High Quality"** button in the toolbar.

4. **DisplaySet Swap**
   The system:

   * Locates the corresponding **HIGH resolution** series within the same study
   * Swaps it into the active viewport using the `ViewportGridService`

---

## DICOM Tag Requirements

To support this feature, the backend pipeline (Python/pydicom) must prepare the data with the following tags:

| Attribute           | Tag         | Low-Res Value    | High-Res Value   |
| ------------------- | ----------- | ---------------- | ---------------- |
| Image Type          | (0008,0008) | LOW              | HIGH             |
| Series Instance UID | (0020,000E) | Unique ID (A)    | Unique ID (B)    |
| SOP Instance UID    | (0008,0018) | Unique ID (A_1…) | Unique ID (B_1…) |

> **Note:** While UIDs are different, the images must be spatially aligned (same Frame of Reference) to ensure a seamless transition for the user.

---

## Architecture Components

### 1. Metadata Provider (`platform/core`)

A custom provider is registered to check the `ImageType` tag during the initial study parsing.
It flags the `DisplaySet` as either:

* `isLowRes`
* `isHighRes`

---

### 2. Switch Command (`extensions/cornerstone`)

The `switchToHighRes` command handles the logic:

* Identifies the `activeViewportId`
* Finds the companion HIGH series in the `DisplaySetService`
* Calls:

```javascript
viewportGridService.setDisplaySetsForViewports()
```

to perform the swap.

---

### 3. Toolbar Integration (`extensions/cornerstone`)

A new UI button is added to the main toolbar.

* **Visual State:** Only enabled when a LOW resolution series is active
* **Tooltip:**

  > "Load High-Resolution Diagnostic Quality"

---

## Configuration

In your `default.js` or app config, ensure the following is enabled:

```javascript
window.config = {
  // ...
  progressiveLoading: {
    enabled: true,
    tag: 'ImageType',
    lowValue: 'LOW',
    highValue: 'HIGH'
  }
};
```

---

## Future Enhancements

* **Auto-Sync Annotations**
  Implement a bridge to copy `MeasurementService` data from the LOW series to the HIGH series during a swap.

* **Prefetching**
  Automatically pre-cache the HIGH series in the background while the user views the LOW series.

## Test Dicom data link: https://drive.google.com/drive/folders/1rATmnlvgb-wYUGPdR0_M-FhmMW4Zbp0w?usp=drive_link
