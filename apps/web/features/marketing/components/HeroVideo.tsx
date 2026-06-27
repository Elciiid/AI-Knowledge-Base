"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type VideoDirection = "forward" | "reverse";

const videoSources: Record<VideoDirection, string> = {
  forward: "/videos/jarvis.mp4",
  reverse: "/videos/jarvis-reverse.mp4",
};

function getNextDirection(direction: VideoDirection): VideoDirection {
  return direction === "forward" ? "reverse" : "forward";
}

export function HeroVideo() {
  const forwardVideoRef = useRef<HTMLVideoElement>(null);
  const reverseVideoRef = useRef<HTMLVideoElement>(null);
  const activeDirectionRef = useRef<VideoDirection>("forward");
  const [activeDirection, setActiveDirection] = useState<VideoDirection>("forward");
  const [readyVideos, setReadyVideos] = useState<Record<VideoDirection, boolean>>({
    forward: false,
    reverse: false,
  });

  const getVideoElement = useCallback((direction: VideoDirection) => {
    return direction === "forward" ? forwardVideoRef.current : reverseVideoRef.current;
  }, []);

  const markReady = useCallback((direction: VideoDirection) => {
    setReadyVideos((current) => ({ ...current, [direction]: true }));
  }, []);

  const playDirection = useCallback(
    async (direction: VideoDirection) => {
      const video = getVideoElement(direction);

      if (!video) {
        return;
      }

      video.muted = true;
      video.defaultMuted = true;
      video.playsInline = true;
      video.playbackRate = 0.45;
      video.currentTime = 0;

      try {
        await video.play();
      } catch {
        // Autoplay should be allowed because the video is muted, but keep the hero stable if a browser delays playback.
      }

      activeDirectionRef.current = direction;
      setActiveDirection(direction);
    },
    [getVideoElement],
  );

  const handleEnded = useCallback(
    (direction: VideoDirection) => {
      const nextDirection = getNextDirection(direction);
      void playDirection(nextDirection);
    },
    [playDirection],
  );

  useEffect(() => {
    const preloadLinks = Object.values(videoSources).map((source) => {
      const link = document.createElement("link");
      link.rel = "preload";
      link.as = "video";
      link.href = source;
      document.head.appendChild(link);
      return link;
    });

    [forwardVideoRef.current, reverseVideoRef.current].forEach((video) => {
      if (!video) {
        return;
      }

      video.muted = true;
      video.defaultMuted = true;
      video.playsInline = true;
      video.playbackRate = 0.45;
      video.preload = "auto";
      video.load();
    });

    void playDirection("forward");

    return () => {
      preloadLinks.forEach((link) => link.remove());
    };
  }, [playDirection]);

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#08090A]" aria-hidden="true">
      <video
        ref={forwardVideoRef}
        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
          activeDirection === "forward" && readyVideos.forward ? "opacity-100" : "opacity-0"
        }`}
        autoPlay
        muted
        playsInline
        preload="auto"
        src={videoSources.forward}
        onCanPlay={() => markReady("forward")}
        onEnded={() => handleEnded("forward")}
      />
      <video
        ref={reverseVideoRef}
        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
          activeDirection === "reverse" && readyVideos.reverse ? "opacity-100" : "opacity-0"
        }`}
        muted
        playsInline
        preload="auto"
        src={videoSources.reverse}
        onCanPlay={() => markReady("reverse")}
        onEnded={() => handleEnded("reverse")}
      />
    </div>
  );
}
