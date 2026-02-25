import React, { useEffect, useMemo, useState } from 'react';

import ViewportImageScrollbar from './ViewportImageScrollbar';
import CustomizableViewportOverlay from './CustomizableViewportOverlay';
import ViewportOrientationMarkers from './ViewportOrientationMarkers';
import ViewportImageSliceLoadingIndicator from './ViewportImageSliceLoadingIndicator';

function CornerstoneOverlays(props: withAppTypes) {
  const { viewportId, element, scrollbarHeight, servicesManager } = props;
  const { cornerstoneViewportService, displaySetService } = servicesManager.services;
  const [imageSliceData, setImageSliceData] = useState({
    imageIndex: 0,
    numberOfSlices: 0,
  });
  const [viewportData, setViewportData] = useState(null);

  useEffect(() => {
    const { unsubscribe } = cornerstoneViewportService.subscribe(
      cornerstoneViewportService.EVENTS.VIEWPORT_DATA_CHANGED,
      props => {
        if (props.viewportId !== viewportId) {
          return;
        }

        setViewportData(props.viewportData);
      }
    );

    return () => {
      unsubscribe();
    };
  }, [viewportId]);

  const isHighRes = useMemo(() => {
    if (!viewportData?.data?.length) {
      return false;
    }
    return viewportData.data.some(datum => {
      const ds = displaySetService.getDisplaySetByUID(datum.displaySetInstanceUID);
      const imageType = ds?.instances?.[0]?.ImageType ?? ds?.instance?.ImageType;
      if (!imageType) {
        return false;
      }
      const values = Array.isArray(imageType) ? imageType : String(imageType).split('\\');
      return values.some(v => v.trim().toUpperCase() === 'HIGH');
    });
  }, [viewportData, displaySetService]);

  if (!element) {
    return null;
  }

  if (viewportData) {
    const viewportInfo = cornerstoneViewportService.getViewportInfo(viewportId);

    if (viewportInfo?.viewportOptions?.customViewportProps?.hideOverlays) {
      return null;
    }
  }

  return (
    <div className="noselect">
      <ViewportImageScrollbar
        viewportId={viewportId}
        viewportData={viewportData}
        element={element}
        imageSliceData={imageSliceData}
        setImageSliceData={setImageSliceData}
        scrollbarHeight={scrollbarHeight}
        servicesManager={servicesManager}
      />

      <CustomizableViewportOverlay
        imageSliceData={imageSliceData}
        viewportData={viewportData}
        viewportId={viewportId}
        servicesManager={servicesManager}
        element={element}
      />

      <ViewportImageSliceLoadingIndicator
        viewportData={viewportData}
        element={element}
      />

      <ViewportOrientationMarkers
        imageSliceData={imageSliceData}
        element={element}
        viewportData={viewportData}
        servicesManager={servicesManager}
        viewportId={viewportId}
      />

      {isHighRes && (
        <div
          className="absolute right-4 top-2 z-10 pointer-events-none select-none rounded px-2 py-0.5 text-xs font-bold uppercase tracking-wide"
          style={{ background: 'rgba(250, 204, 21, 0.85)', color: '#1a1a1a' }}
        >
          High Res
        </div>
      )}
    </div>
  );
}

export default CornerstoneOverlays;
