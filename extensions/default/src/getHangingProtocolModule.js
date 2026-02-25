import { hpMN, hpMN8 } from './hangingprotocols/hpMNGrid';
import hpMNCompare from './hangingprotocols/hpCompare';
import hpMammography from './hangingprotocols/hpMammo';
import hpScale from './hangingprotocols/hpScale';

const defaultProtocol = {
  id: 'default',
  locked: true,
  // Don't store this hanging protocol as it applies to the currently active
  // display set by default
  // cacheId: null,
  name: 'Default',
  createdDate: '2021-02-23T19:22:08.894Z',
  modifiedDate: '2025-03-21',
  availableTo: {},
  editableBy: {},
  protocolMatchingRules: [],
  toolGroupIds: ['default'],
  // -1 would be used to indicate active only, whereas other values are
  // the number of required priors referenced - so 0 means active with
  // 0 or more priors.
  numberOfPriorsReferenced: 0,
  // Default viewport is used to define the viewport when
  // additional viewports are added using the layout tool
  defaultViewport: {
    viewportOptions: {
      viewportType: 'stack',
      toolGroupId: 'default',
      allowUnmatchedView: true,
      syncGroups: [
        {
          type: 'hydrateseg',
          id: 'sameFORId',
          source: true,
          target: true,
          options: {
            matchingRules: ['sameFOR'],
          },
        },
      ],
    },
    displaySets: [
      {
        id: 'defaultDisplaySetId',
        matchedDisplaySetsIndex: -1,
      },
    ],
  },
  displaySetSelectors: {
    defaultDisplaySetId: {
      // Matches displaysets, NOT series
      seriesMatchingRules: [
        // Try to match series with images by default, to prevent weird display
        // on SEG/SR containing studies
        {
          weight: 10,
          attribute: 'numImageFrames',
          constraint: {
            greaterThan: { value: 0 },
          },
        },
        // This display set will select the specified items by preference
        // It has no affect if nothing is specified in the URL.
        {
          attribute: 'isDisplaySetFromUrl',
          weight: 20,
          constraint: {
            equals: true,
          },
        },
        {
          attribute: 'SeriesInstanceUID',
          weight: 5,
          required: false,
        },
      ],
    },
  },
  stages: [
    {
      name: 'default',
      viewportStructure: {
        layoutType: 'grid',
        properties: {
          rows: 3,
          columns: 4,
          layoutOptions: [
            // First row
            {
              x: 0,
              y: 0,
              width: 1/4,
              height: 1/3,
            },
            {
              x: 1/4,
              y: 0,
              width: 1/4,
              height: 1/3,
            },
            {
              x: 2/4,
              y: 0,
              width: 1/4,
              height: 1/3,
            },
            {
              x: 3/4,
              y: 0,
              width: 1/4,
              height: 1/3,
            },
            // Second row
            {
              x: 0,
              y: 1/3,
              width: 1/4,
              height: 1/3,
            },
            {
              x: 1/4,
              y: 1/3,
              width: 1/4,
              height: 1/3,
            },
            {
              x: 2/4,
              y: 1/3,
              width: 1/4,
              height: 1/3,
            },
            {
              x: 3/4,
              y: 1/3,
              width: 1/4,
              height: 1/3,
            },
            // Third row
            {
              x: 0,
              y: 2/3,
              width: 1/4,
              height: 1/3,
            },
            {
              x: 1/4,
              y: 2/3,
              width: 1/4,
              height: 1/3,
            },
            {
              x: 2/4,
              y: 2/3,
              width: 1/4,
              height: 1/3,
            },
            {
              x: 3/4,
              y: 2/3,
              width: 1/4,
              height: 1/3,
            },
          ],
        },
      },
      viewports: [
        // Viewport 0 - Top-left
        {
          viewportOptions: {
            viewportType: 'stack',
            viewportId: 'viewport-0',
            toolGroupId: 'default',
            initialImageOptions: {
              custom: 'sopInstanceLocation',
            },
            syncGroups: [
              
              // Add the same synchronization groups to all viewports
              
              {
                type: 'imageSlice',
                id: 'allViewports',
                source: true,
                target: true,
                
              },
            ],
          },
          displaySets: [
            {
              id: 'defaultDisplaySetId',
              matchedDisplaySetsIndex: 0,
            },
          ],
        },
        // Viewport 1
        {
          viewportOptions: {
            viewportType: 'stack',
            viewportId: 'viewport-1',
            toolGroupId: 'default',
            initialImageOptions: {
              custom: 'sopInstanceLocation',
            },
            syncGroups: [
              
              // Add the same synchronization groups to all viewports
              
              {
                type: 'imageSlice',
                id: 'allViewports',
                source: true,
                target: true,
                
              },
            ],
          },
          displaySets: [
            {
              id: 'defaultDisplaySetId',
              matchedDisplaySetsIndex: 1,
            },
          ],
        },
        // Viewport 2
        {
          viewportOptions: {
            viewportType: 'stack',
            viewportId: 'viewport-2',
            toolGroupId: 'default',
            initialImageOptions: {
              custom: 'sopInstanceLocation',
            },
            syncGroups: [
              
              // Add the same synchronization groups to all viewports
              
              {
                type: 'imageSlice',
                id: 'allViewports',
                source: true,
                target: true,
                
              },
            ],
          },
          displaySets: [
            {
              id: 'defaultDisplaySetId',
              matchedDisplaySetsIndex: 2,
            },
          ],
        },
        // Viewport 3
        {
          viewportOptions: {
            viewportType: 'stack',
            viewportId: 'viewport-3',
            toolGroupId: 'default',
            initialImageOptions: {
              custom: 'sopInstanceLocation',
            },
            syncGroups: [
              
              // Add the same synchronization groups to all viewports
              
              {
                type: 'imageSlice',
                id: 'allViewports',
                source: true,
                target: true,
                
              },
            ],
          },
          displaySets: [
            {
              id: 'defaultDisplaySetId',
              matchedDisplaySetsIndex: 3,
            },
          ],
        },
        // Viewport 4
        {
          viewportOptions: {
            viewportType: 'stack',
            viewportId: 'viewport-4',
            toolGroupId: 'default',
            initialImageOptions: {
              custom: 'sopInstanceLocation',
            },
            syncGroups: [
              
              // Add the same synchronization groups to all viewports
              
              {
                type: 'imageSlice',
                id: 'allViewports',
                source: true,
                target: true,
                
              },
            ],
          },
          displaySets: [
            {
              id: 'defaultDisplaySetId',
              matchedDisplaySetsIndex: 4,
            },
          ],
        },
        // Viewport 5
        {
          viewportOptions: {
            viewportType: 'stack',
            viewportId: 'viewport-5',
            toolGroupId: 'default',
            initialImageOptions: {
              custom: 'sopInstanceLocation',
            },
            syncGroups: [
              
              // Add the same synchronization groups to all viewports
              
              {
                type: 'imageSlice',
                id: 'allViewports',
                source: true,
                target: true,
                
              },
            ],
          },
          displaySets: [
            {
              id: 'defaultDisplaySetId',
              matchedDisplaySetsIndex: 5,
            },
          ],
        },
        // Viewport 6
        {
          viewportOptions: {
            viewportType: 'stack',
            viewportId: 'viewport-6',
            toolGroupId: 'default',
            initialImageOptions: {
              custom: 'sopInstanceLocation',
            },
            syncGroups: [
              
              // Add the same synchronization groups to all viewports
              
              {
                type: 'imageSlice',
                id: 'allViewports',
                source: true,
                target: true,
                
              },
            ],
          },
          displaySets: [
            {
              id: 'defaultDisplaySetId',
              matchedDisplaySetsIndex: 6,
            },
          ],
        },
        // Viewport 7
        {
          viewportOptions: {
            viewportType: 'stack',
            viewportId: 'viewport-7',
            toolGroupId: 'default',
            initialImageOptions: {
              custom: 'sopInstanceLocation',
            },
            syncGroups: [
              
              // Add the same synchronization groups to all viewports
              
              {
                type: 'imageSlice',
                id: 'allViewports',
                source: true,
                target: true,
                
              },
            ],
          },
          displaySets: [
            {
              id: 'defaultDisplaySetId',
              matchedDisplaySetsIndex: 7,
            },
          ],
        },
        // Viewport 8
        {
          viewportOptions: {
            viewportType: 'stack',
            viewportId: 'viewport-8',
            toolGroupId: 'default',
            initialImageOptions: {
              custom: 'sopInstanceLocation',
            },
            syncGroups: [
              
              // Add the same synchronization groups to all viewports
              
              {
                type: 'imageSlice',
                id: 'allViewports',
                source: true,
                target: true,
                
              },
            ],
          },
          displaySets: [
            {
              id: 'defaultDisplaySetId',
              matchedDisplaySetsIndex: 8,
            },
          ],
        },
        // Viewport 9
        {
          viewportOptions: {
            viewportType: 'stack',
            viewportId: 'viewport-9',
            toolGroupId: 'default',
            initialImageOptions: {
              custom: 'sopInstanceLocation',
            },
            syncGroups: [
              
              // Add the same synchronization groups to all viewports
              
              {
                type: 'imageSlice',
                id: 'allViewports',
                source: true,
                target: true,
                
              },
            ],
          },
          displaySets: [
            {
              id: 'defaultDisplaySetId',
              matchedDisplaySetsIndex: 9,
            },
          ],
        },
        // Viewport 10
        {
          viewportOptions: {
            viewportType: 'stack',
            viewportId: 'viewport-10',
            toolGroupId: 'default',
            initialImageOptions: {
              custom: 'sopInstanceLocation',
            },
            syncGroups: [
              
              // Add the same synchronization groups to all viewports
              
              {
                type: 'imageSlice',
                id: 'allViewports',
                source: true,
                target: true,
                
              },
            ],
          },
          displaySets: [
            {
              id: 'defaultDisplaySetId',
              matchedDisplaySetsIndex: 10,
            },
          ],
        },
        // Viewport 11
        {
          viewportOptions: {
            viewportType: 'stack',
            viewportId: 'viewport-11',
            toolGroupId: 'default',
            initialImageOptions: {
              custom: 'sopInstanceLocation',
            },
            syncGroups: [
              
              // Add the same synchronization groups to all viewports
              
              {
                type: 'imageSlice',
                id: 'allViewports',
                source: true,
                target: true,
                
              },
            ],
          },
          displaySets: [
            {
              id: 'defaultDisplaySetId',
              matchedDisplaySetsIndex: 11,
            },
          ],
        },
      ],
      createdDate: '2021-02-23T18:32:42.850Z',
    },
  ],
};

function getHangingProtocolModule() {
  return [
    {
      name: defaultProtocol.id,
      protocol: defaultProtocol,
    },
    // Create a MxN comparison hanging protocol available by default
    {
      name: hpMNCompare.id,
      protocol: hpMNCompare,
    },
    {
      name: hpMammography.id,
      protocol: hpMammography,
    },
    {
      name: hpScale.id,
      protocol: hpScale,
    },
    // Create a MxN hanging protocol available by default
    {
      name: hpMN.id,
      protocol: hpMN,
    },
    {
      name: hpMN8.id,
      protocol: hpMN8,
    },
  ];
}

export default getHangingProtocolModule;