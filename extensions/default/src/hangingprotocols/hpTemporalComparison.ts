import { Types } from '@ohif/core';

/**
 * Scroll synchronization across both viewports.
 *
 * Uses Cornerstone3D's imageSliceSynchronizer which applies two strategies:
 *   - Spatial sync  (same FrameOfReferenceUID): maps via world/voxel coordinates
 *     so the anatomically corresponding slice is shown in both viewports.
 *   - Index sync    (different FrameOfReferenceUID): falls back to matching by
 *     sliceIndex so both viewports stay at the same relative frame position.
 */
const SCROLL_SYNC_GROUP = {
  type: 'imageslice',
  id: 'temporal-scroll',
  source: true,
  target: true,
};

/**
 * Zoom/pan synchronization across both viewports.
 *
 * Uses zoompan (createZoomPanSynchronizer) rather than cameraposition because
 * these viewports may show series with different orientations or pixel spacings.
 * zoompan syncs only the zoom factor and pan offset in viewport space, which is
 * always safe across series. cameraposition syncs the full 3D camera in world
 * space and would cause a black viewport when orientations differ.
 */
const ZOOMPAN_SYNC_GROUP = {
  type: 'zoompan',
  id: 'temporal-zoompan',
  source: true,
  target: true,
};

/**
 * Series selector: only matches display sets that contain image frames.
 * required: true on numImageFrames is critical — it causes the HPService to
 * skip SEG, SR, PMAP and other non-image display sets entirely, so they can
 * never be picked by matchedDisplaySetsIndex and assigned to a stack viewport
 * (which would produce a black viewport).
 */
const seriesWithImagesSelector = {
  seriesMatchingRules: [
    {
      attribute: 'numImageFrames',
      constraint: {
        greaterThan: { value: 0 },
      },
      weight: 1,
      required: true,
    },
    // Prefer series explicitly referenced in the URL when present.
    {
      attribute: 'isDisplaySetFromUrl',
      weight: 20,
      constraint: {
        equals: true,
      },
    },
  ],
};

/**
 * Series comparison hanging protocol.
 *
 * Displays two image series from the same study side-by-side in a 1×2 grid:
 *   - Viewport 1 (left):  first matched image series  (matchedDisplaySetsIndex 0)
 *   - Viewport 2 (right): second matched image series (matchedDisplaySetsIndex 1)
 *
 * Scoring:
 *   - Uses 'numberOfDisplaySetsWithImages' (same custom attribute as hpMNGrid)
 *     with required: true so the protocol is eliminated (score 0) when fewer
 *     than 2 image series are available, letting the default 1×1 protocol win.
 *   - When 2+ image series exist: score 25 vs default's 0 → this protocol wins.
 *
 * Synchronization:
 *   - Scroll : imageslice — spatial (same FrameOfReferenceUID) with world-
 *     coordinate mapping; sliceIndex fallback for different UIDs.
 *   - Zoom/Pan: zoompan — viewport-space zoom and pan, safe across any series.
 *
 * The 'temporal' tool group (defined in initToolGroups.js) makes Stack Scroll
 * the primary left-click tool in both viewports.
 */
const hpTemporalComparison: Types.HangingProtocol.Protocol = {
  id: '@ohif/hpTemporalComparison',
  description:
    'Side-by-side series comparison within a single study: first image series on the ' +
    'left, second on the right, with scroll and zoom/pan synchronization.',
  name: 'Series Comparison',
  // -1 = active study only — no prior studies required.
  numberOfPriorsReferenced: -1,
  protocolMatchingRules: [
    {
      // 'numberOfDisplaySetsWithImages' is the same custom attribute used by
      // hpMNGrid. required: true means a study with < 2 image display sets
      // gets score 0, so the default 1×1 protocol wins automatically.
      id: 'requiresMultipleImageSeries',
      weight: 25,
      attribute: 'numberOfDisplaySetsWithImages',
      constraint: {
        greaterThan: { value: 1 },
      },
      required: true,
    },
  ],
  toolGroupIds: ['temporal'],
  displaySetSelectors: {
    // A single selector referencing any image series. Both viewports pick from
    // this matched list via matchedDisplaySetsIndex (0 = first, 1 = second).
    seriesDisplaySet: seriesWithImagesSelector,
  },
  defaultViewport: {
    viewportOptions: {
      viewportType: 'stack',
      toolGroupId: 'temporal',
      allowUnmatchedView: true,
    },
    displaySets: [
      {
        id: 'seriesDisplaySet',
        matchedDisplaySetsIndex: -1,
      },
    ],
  },
  stages: [
    {
      name: '1x2 series comparison',
      // No stageActivation: the protocol only wins when ≥ 2 image series exist
      // (enforced by the required protocolMatchingRule above), so the stage
      // always has content. allowUnmatchedView: true handles the brief loading gap.
      viewportStructure: {
        layoutType: 'grid',
        properties: {
          rows: 1,
          columns: 2,
        },
      },
      viewports: [
        // Viewport 1 — left: first matched image series
        {
          viewportOptions: {
            viewportId: 'temporal-left',
            viewportType: 'stack',
            toolGroupId: 'temporal',
            allowUnmatchedView: true,
            syncGroups: [SCROLL_SYNC_GROUP, ZOOMPAN_SYNC_GROUP],
          },
          displaySets: [{ id: 'seriesDisplaySet', matchedDisplaySetsIndex: 0 }],
        },
        // Viewport 2 — right: second matched image series
        {
          viewportOptions: {
            viewportId: 'temporal-right',
            viewportType: 'stack',
            toolGroupId: 'temporal',
            allowUnmatchedView: true,
            syncGroups: [SCROLL_SYNC_GROUP, ZOOMPAN_SYNC_GROUP],
          },
          displaySets: [{ id: 'seriesDisplaySet', matchedDisplaySetsIndex: 1 }],
        },
      ],
    },
  ],
};

export default hpTemporalComparison;
