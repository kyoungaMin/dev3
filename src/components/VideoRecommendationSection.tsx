"use client";

import { Video } from "@/data/mockData";
import Image from "next/image";

interface VideoRecommendationSectionProps {
  videos: Video[];
}

export default function VideoRecommendationSection({
  videos,
}: VideoRecommendationSectionProps) {
  if (videos.length === 0) return null;

  // 정확히 3개만 표시
  const displayVideos = videos.slice(0, 3);

  return (
    <section className="py-20 px-4 bg-[var(--color-bg-warm)]">
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16">
          <p className="text-xs font-bold tracking-widest text-[var(--color-primary)] mb-4 uppercase">
            Video Curation
          </p>
          <h2 className="text-3xl md:text-4xl font-bold text-[var(--color-heading)]">
            이런 영상이 도움이 될 수 있어요
          </h2>
        </div>

        {/* Video Cards - Fixed 3 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {displayVideos.map((video) => (
            <a
              key={video.id}
              href={video.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group block"
            >
              {/* Thumbnail */}
              <div className="relative aspect-video mb-5 rounded-[var(--radius-md)] overflow-hidden bg-[var(--color-surface)] shadow-sm group-hover:shadow-md transition-all duration-300">
                <Image
                  src={video.thumbnail}
                  alt={video.title}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                  unoptimized
                />
                {/* Duration Badge */}
                <span className="absolute bottom-3 right-3 px-2 py-1
                              bg-black/60 backdrop-blur-sm text-white text-xs rounded-[var(--radius-sm)] font-medium">
                  {video.duration}
                </span>
                {/* Play Overlay */}
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-black/20">
                  <div className="w-12 h-12 bg-white/90 rounded-full flex items-center justify-center">
                    <svg className="w-5 h-5 text-[var(--color-primary)] ml-1" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Info */}
              <h3 className="text-lg font-bold text-[var(--color-heading)] mb-2 line-clamp-2
                           group-hover:text-[var(--color-primary)] transition-colors">
                {video.title}
              </h3>
              <p className="text-sm text-[var(--color-ink-faint)] flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[var(--color-bg)] flex items-center justify-center text-[10px] border border-[var(--color-border)]">
                  ▶
                </span>
                {video.channel}
              </p>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
