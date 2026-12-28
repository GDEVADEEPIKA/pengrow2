import React, { useCallback, useEffect, useRef } from 'react';

interface VideoIntroScreenProps {
  onVideoFinished: () => void;
}

/**
 * Port of VideoIntroScreen in MainActivity.kt (lines 204-311):
 * - Plays res/raw/pengronix.mp4 muted with autoplay
 * - Tap/click anywhere skips immediately
 * - Safety timeout of 4000ms max
 * - Completes 250ms before video end or on ended/error events
 */
export const VideoIntroScreen: React.FC<VideoIntroScreenProps> = ({ onVideoFinished }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const finishedRef = useRef(false);

  const triggerFinish = useCallback(() => {
    if (!finishedRef.current) {
      finishedRef.current = true;
      onVideoFinished();
    }
  }, [onVideoFinished]);

  useEffect(() => {
    const video = videoRef.current;
    const startTime = performance.now();

    if (video) {
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // If browser blocks autoplay or codec fails, safety timeout / click handles exit
        });
      }
    }

    const intervalId = window.setInterval(() => {
      if (finishedRef.current) return;
      const elapsed = performance.now() - startTime;
      if (elapsed >= 4000) {
        triggerFinish();
        return;
      }
      if (video && Number.isFinite(video.duration) && video.duration > 0) {
        if (video.currentTime >= video.duration - 0.25) {
          triggerFinish();
          return;
        }
      }
      if (video && video.ended) {
        triggerFinish();
      }
    }, 150);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [triggerFinish]);

  return (
    <div
      className="intro-screen"
      onClick={triggerFinish}
      role="button"
      tabIndex={0}
      aria-label="Skip intro video"
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          triggerFinish();
        }
      }}
    >
      <video
        ref={videoRef}
        className="intro-video"
        src={`${import.meta.env.BASE_URL}android-res/raw/pengronix.mp4`}
        muted
        playsInline
        autoPlay
        preload="auto"
        onEnded={triggerFinish}
        onError={triggerFinish}
      />
      <span className="intro-skip-hint">Tap to skip</span>
    </div>
  );
};
