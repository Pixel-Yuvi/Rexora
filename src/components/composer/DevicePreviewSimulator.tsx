'use client';

import React, { useState } from 'react';
import type { SocialPlatform } from '@/types/channels';
import {
  Heart,
  MessageCircle,
  Send,
  Bookmark,
  Share2,
  ThumbsUp,
  MoreHorizontal,
  Music,
  CheckCircle2,
  Play,
  Volume2,
} from 'lucide-react';

interface DevicePreviewSimulatorProps {
  platform: SocialPlatform;
  caption: string;
  mediaUrls: string[];
  mediaType?: 'image' | 'video' | 'audio';
  accountHandle?: string;
  accountName?: string;
  accountAvatar?: string;
}

export const DevicePreviewSimulator: React.FC<DevicePreviewSimulatorProps> = ({
  platform,
  caption,
  mediaUrls,
  mediaType,
  accountHandle = '@summitgear',
  accountName = 'Summit Agency',
  accountAvatar = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
}) => {
  const [subType, setSubType] = useState<'feed' | 'reel'>('reel');
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);

  const displayMedia =
    mediaUrls[0] ||
    'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1200&auto=format&fit=crop&q=80';
  const hasExplicitMedia = mediaUrls.length > 0;
  const isAudioAttachment = hasExplicitMedia && mediaType === 'audio';
  const isVideoAttachment =
    hasExplicitMedia &&
    (mediaType === 'video' || /\.(mp4|webm|mov|m4v)(\?|$)/i.test(displayMedia)) &&
    displayMedia.startsWith('blob:');
  const displayCaption =
    caption.trim() ||
    'Your captivating caption will appear here in real time as you compose... #rexora #socialmarketing';

  return (
    <div className="flex flex-col items-center">
      {/* Platform Switcher & Sub-format selector */}
      <div className="flex items-center justify-between w-full max-w-[340px] mb-3 px-1 text-xs">
        <span className="font-mono text-muted text-[11px] uppercase tracking-wider font-semibold">
          Live Device Simulator
        </span>
        <div className="flex items-center gap-1 bg-surface-elevated p-1 rounded-lg border border-border">
          {platform === 'instagram' && (
            <>
              <button
                type="button"
                onClick={() => setSubType('reel')}
                className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                  subType === 'reel'
                    ? 'bg-primary text-primary-foreground font-semibold'
                    : 'text-muted hover:text-foreground'
                }`}
              >
                9:16 Reel
              </button>
              <button
                type="button"
                onClick={() => setSubType('feed')}
                className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                  subType === 'feed'
                    ? 'bg-primary text-primary-foreground font-semibold'
                    : 'text-muted hover:text-foreground'
                }`}
              >
                1:1 Feed
              </button>
            </>
          )}
          {platform === 'youtube' && (
            <>
              <button
                type="button"
                onClick={() => setSubType('reel')}
                className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                  subType === 'reel'
                    ? 'bg-primary text-primary-foreground font-semibold'
                    : 'text-muted hover:text-foreground'
                }`}
              >
                Shorts
              </button>
              <button
                type="button"
                onClick={() => setSubType('feed')}
                className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                  subType === 'feed'
                    ? 'bg-primary text-primary-foreground font-semibold'
                    : 'text-muted hover:text-foreground'
                }`}
              >
                Video
              </button>
            </>
          )}
          {platform === 'facebook' && (
            <span className="px-2 py-0.5 text-[11px] text-muted font-medium">Page Feed</span>
          )}
        </div>
      </div>

      {/* Phone Chassis Frame */}
      <div className="relative w-[340px] rounded-[44px] p-3 bg-gradient-to-b from-neutral-800 to-neutral-950 border-[3px] border-neutral-700/80 shadow-2xl shadow-black/60 overflow-hidden">
        {/* Dynamic Island / Notch */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 w-24 h-5 bg-black rounded-full z-40 flex items-center justify-center">
          <div className="w-2.5 h-2.5 rounded-full bg-neutral-900 mr-2 border border-neutral-800" />
          <div className="w-2 h-2 rounded-full bg-emerald-500/40" />
        </div>

        {/* Screen Area */}
        <div className="relative w-full rounded-[34px] overflow-hidden bg-black text-white aspect-[9/18.5] flex flex-col font-sans select-none">
          {/* Top Status Bar */}
          <div className="pt-2 px-6 pb-1 flex items-center justify-between text-[11px] font-semibold text-white/90 z-30">
            <span>9:41</span>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px]">5G</span>
              <div className="w-4 h-2 border border-white/80 rounded-sm p-0.5 flex items-center">
                <div className="w-full h-full bg-white rounded-xs" />
              </div>
            </div>
          </div>

          {/* SIMULATED CONTENT VIEWPORT */}
          <div className="relative flex-1 overflow-y-auto no-scrollbar flex flex-col bg-neutral-950">
            {/* 1. INSTAGRAM VIEW */}
            {platform === 'instagram' && (
              <>
                {subType === 'reel' ? (
                  // INSTAGRAM 9:16 REEL
                  <div className="relative flex-1 flex flex-col justify-between overflow-hidden">
                    {/* Media Background */}
                    {isAudioAttachment ? (
                      <div className="absolute inset-0 bg-gradient-to-br from-[#071014] via-[#0e2d32] to-[#071014] flex flex-col items-center justify-center p-6">
                        <Music className="w-10 h-10 text-[#23C7AD] mb-3" />
                        <audio
                          src={displayMedia}
                          controls
                          preload="metadata"
                          className="w-full max-w-[250px] relative z-20"
                        />
                        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/85 pointer-events-none" />
                      </div>
                    ) : isVideoAttachment ? (
                      <div className="absolute inset-0 bg-black">
                        <video
                          src={displayMedia}
                          muted
                          loop
                          autoPlay
                          playsInline
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/85 pointer-events-none" />
                      </div>
                    ) : (
                      <div
                        className="absolute inset-0 bg-cover bg-center"
                        style={{ backgroundImage: `url(${displayMedia})` }}
                      >
                        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/85" />
                      </div>
                    )}

                    {/* Top Header */}
                    <div className="relative z-10 px-4 pt-4 flex items-center justify-between">
                      <span className="text-sm font-bold tracking-tight">Reels</span>
                      <MoreHorizontal className="w-5 h-5 text-white/80" />
                    </div>

                    {/* Middle Play Action Preview */}
                    <div className="relative z-10 mx-auto my-auto opacity-70 hover:opacity-100 transition-opacity">
                      <div className="w-12 h-12 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center border border-white/20">
                        <Play className="w-6 h-6 text-white ml-0.5" fill="white" />
                      </div>
                    </div>

                    {/* Bottom Info & Action Bar */}
                    <div className="relative z-10 p-4 flex items-end justify-between gap-3">
                      {/* Left: Author & Caption */}
                      <div className="flex-1 space-y-2 pr-2">
                        <div className="flex items-center gap-2">
                          <img
                            src={accountAvatar}
                            alt={accountName}
                            className="w-8 h-8 rounded-full border border-white/40 object-cover"
                          />
                          <span className="text-xs font-semibold">{accountHandle}</span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full border border-white/40 font-medium">
                            Follow
                          </span>
                        </div>
                        <p className="text-xs text-white/95 leading-snug line-clamp-3">
                          {displayCaption}
                        </p>
                        <div className="flex items-center gap-1.5 text-[11px] text-white/80">
                          <Music className="w-3 h-3 animate-spin" />
                          <span className="truncate">Original Audio • Summit Ambient Beats</span>
                        </div>
                      </div>

                      {/* Right: Vertical Engagement Rail */}
                      <div className="flex flex-col items-center gap-4 pb-1">
                        <button
                          type="button"
                          onClick={() => setLiked(!liked)}
                          className="flex flex-col items-center text-white"
                        >
                          <Heart
                            className={`w-6 h-6 transition-transform ${
                              liked ? 'text-red-500 fill-red-500 scale-110' : 'text-white'
                            }`}
                          />
                          <span className="text-[10px] font-medium mt-0.5">
                            {liked ? '1.5K' : '1.4K'}
                          </span>
                        </button>
                        <div className="flex flex-col items-center text-white">
                          <MessageCircle className="w-6 h-6" />
                          <span className="text-[10px] font-medium mt-0.5">24</span>
                        </div>
                        <div className="flex flex-col items-center text-white">
                          <Send className="w-6 h-6 -rotate-12" />
                          <span className="text-[10px] font-medium mt-0.5">Share</span>
                        </div>
                        <button type="button" onClick={() => setSaved(!saved)}>
                          <Bookmark
                            className={`w-6 h-6 ${saved ? 'text-white fill-white' : 'text-white'}`}
                          />
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  // INSTAGRAM 1:1 FEED POST
                  <div className="flex-1 flex flex-col bg-black text-white">
                    {/* Header */}
                    <div className="p-3 flex items-center justify-between border-b border-white/10">
                      <div className="flex items-center gap-2">
                        <img
                          src={accountAvatar}
                          alt={accountName}
                          className="w-7 h-7 rounded-full object-cover border border-white/20"
                        />
                        <div>
                          <div className="text-xs font-semibold">{accountHandle}</div>
                          <div className="text-[9px] text-white/60">Sponsored / Original</div>
                        </div>
                      </div>
                      <MoreHorizontal className="w-4 h-4 text-white/80" />
                    </div>

                    {/* Image Container */}
                    <div className="w-full aspect-square bg-neutral-900 relative flex items-center justify-center">
                      {isAudioAttachment ? (
                        <div className="p-4 w-full flex flex-col items-center gap-3 text-center">
                          <Music className="w-8 h-8 text-[#23C7AD]" />
                          <audio
                            src={displayMedia}
                            controls
                            preload="metadata"
                            className="w-full"
                          />
                        </div>
                      ) : isVideoAttachment ? (
                        <video
                          src={displayMedia}
                          controls
                          muted
                          playsInline
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <img
                          src={displayMedia}
                          alt="Post asset"
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>

                    {/* Actions */}
                    <div className="p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Heart
                            onClick={() => setLiked(!liked)}
                            className={`w-5 h-5 cursor-pointer ${
                              liked ? 'text-red-500 fill-red-500' : 'text-white'
                            }`}
                          />
                          <MessageCircle className="w-5 h-5" />
                          <Send className="w-5 h-5 -rotate-12" />
                        </div>
                        <Bookmark
                          onClick={() => setSaved(!saved)}
                          className={`w-5 h-5 cursor-pointer ${saved ? 'fill-white' : ''}`}
                        />
                      </div>
                      <div className="text-xs font-semibold">1,428 likes</div>
                      <div className="text-xs leading-snug">
                        <span className="font-semibold mr-1.5">{accountHandle}</span>
                        <span className="text-white/90">{displayCaption}</span>
                      </div>
                      <div className="text-[10px] text-white/40 uppercase font-mono">
                        12 minutes ago
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* 2. YOUTUBE VIEW */}
            {platform === 'youtube' && (
              <>
                {subType === 'reel' ? (
                  // YOUTUBE SHORTS
                  <div className="relative flex-1 flex flex-col justify-between overflow-hidden">
                    {isAudioAttachment ? (
                      <div className="absolute inset-0 bg-gradient-to-br from-[#071014] via-[#0e2d32] to-[#071014] flex flex-col items-center justify-center p-6">
                        <Music className="w-10 h-10 text-[#23C7AD] mb-3" />
                        <audio
                          src={displayMedia}
                          controls
                          preload="metadata"
                          className="w-full max-w-[250px] relative z-20"
                        />
                        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/90 pointer-events-none" />
                      </div>
                    ) : isVideoAttachment ? (
                      <div className="absolute inset-0 bg-black">
                        <video
                          src={displayMedia}
                          muted
                          loop
                          autoPlay
                          playsInline
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/90 pointer-events-none" />
                      </div>
                    ) : (
                      <div
                        className="absolute inset-0 bg-cover bg-center"
                        style={{ backgroundImage: `url(${displayMedia})` }}
                      >
                        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/90" />
                      </div>
                    )}

                    <div className="relative z-10 px-4 pt-3 flex items-center justify-between text-xs font-bold">
                      <div className="flex items-center gap-1.5">
                        <span className="bg-red-600 px-1.5 py-0.5 rounded text-[10px] font-black uppercase tracking-wider">
                          Shorts
                        </span>
                      </div>
                      <Volume2 className="w-4 h-4 text-white/80" />
                    </div>

                    <div className="relative z-10 p-4 flex items-end justify-between gap-3">
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-2">
                          <img
                            src={accountAvatar}
                            alt={accountName}
                            className="w-7 h-7 rounded-full object-cover"
                          />
                          <span className="text-xs font-bold">@SummitHQ</span>
                          <span className="bg-white text-black px-2.5 py-0.5 rounded-full text-[10px] font-bold">
                            Subscribe
                          </span>
                        </div>
                        <p className="text-xs text-white/95 font-medium line-clamp-2">
                          {displayCaption}
                        </p>
                      </div>

                      {/* Right Shorts Action Rail */}
                      <div className="flex flex-col items-center gap-3.5">
                        <div className="flex flex-col items-center">
                          <ThumbsUp className="w-6 h-6 text-white" />
                          <span className="text-[10px] mt-0.5">18K</span>
                        </div>
                        <div className="flex flex-col items-center">
                          <MessageCircle className="w-6 h-6 text-white" />
                          <span className="text-[10px] mt-0.5">482</span>
                        </div>
                        <div className="flex flex-col items-center">
                          <Share2 className="w-6 h-6 text-white" />
                          <span className="text-[10px] mt-0.5">Share</span>
                        </div>
                        <div className="w-7 h-7 rounded-lg border-2 border-white/60 overflow-hidden bg-neutral-800 flex items-center justify-center">
                          {isAudioAttachment ? (
                            <Music className="w-4 h-4 text-[#23C7AD]" />
                          ) : isVideoAttachment ? (
                            <Play className="w-3.5 h-3.5 text-white" />
                          ) : (
                            <img
                              src={displayMedia}
                              alt="Thumb"
                              className="w-full h-full object-cover"
                            />
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  // YOUTUBE STANDARD VIDEO
                  <div className="flex-1 flex flex-col bg-neutral-900 text-white">
                    <div className="w-full aspect-video bg-black relative flex items-center justify-center">
                      {isAudioAttachment ? (
                        <div className="p-3 w-full flex flex-col items-center gap-2">
                          <Music className="w-6 h-6 text-[#23C7AD]" />
                          <audio
                            src={displayMedia}
                            controls
                            preload="metadata"
                            className="w-full"
                          />
                        </div>
                      ) : isVideoAttachment ? (
                        <video
                          src={displayMedia}
                          controls
                          muted
                          playsInline
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <>
                          <img
                            src={displayMedia}
                            alt="Video preview"
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                            <div className="w-12 h-8 bg-red-600 rounded-lg flex items-center justify-center">
                              <Play className="w-4 h-4 fill-white text-white ml-0.5" />
                            </div>
                          </div>
                        </>
                      )}
                      {/* Video Scrubber */}
                      <div className="absolute bottom-0 inset-x-0 h-1 bg-red-600" />
                    </div>

                    <div className="p-3 space-y-3">
                      <h4 className="text-xs font-semibold leading-snug line-clamp-2">
                        {displayCaption.split('\n')[0]}
                      </h4>
                      <div className="text-[10px] text-white/60">
                        14,280 views • 3 hours ago • #Shorts
                      </div>
                      <div className="flex items-center justify-between pt-1 border-t border-white/10">
                        <div className="flex items-center gap-2">
                          <img
                            src={accountAvatar}
                            alt={accountName}
                            className="w-7 h-7 rounded-full object-cover"
                          />
                          <div>
                            <div className="text-xs font-bold">@SummitHQ</div>
                            <div className="text-[9px] text-white/60">142K subscribers</div>
                          </div>
                        </div>
                        <button className="bg-red-600 text-white px-3 py-1 rounded-full text-xs font-bold">
                          Subscribe
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* 3. FACEBOOK VIEW */}
            {platform === 'facebook' && (
              <div className="flex-1 flex flex-col bg-[#18191a] text-[#e4e6eb] p-3 space-y-3">
                {/* Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <img
                      src={accountAvatar}
                      alt={accountName}
                      className="w-8 h-8 rounded-full object-cover border border-blue-500/30"
                    />
                    <div>
                      <div className="text-xs font-bold flex items-center gap-1">
                        <span>{accountName}</span>
                        <CheckCircle2 className="w-3.5 h-3.5 text-blue-500 fill-blue-500/20" />
                      </div>
                      <div className="text-[9px] text-[#b0b3b8] flex items-center gap-1">
                        <span>Just now</span>
                        <span>•</span>
                        <span>🌐 Public</span>
                      </div>
                    </div>
                  </div>
                  <MoreHorizontal className="w-4 h-4 text-[#b0b3b8]" />
                </div>

                {/* Caption */}
                <p className="text-xs leading-relaxed text-[#e4e6eb] whitespace-pre-wrap">
                  {displayCaption}
                </p>

                {/* Media */}
                {mediaUrls.length > 0 && (
                  <div className="w-full rounded-lg overflow-hidden border border-white/10 bg-black/40">
                    {isAudioAttachment ? (
                      <div className="p-3 flex items-center gap-2">
                        <Music className="w-5 h-5 text-[#23C7AD] shrink-0" />
                        <audio
                          src={displayMedia}
                          controls
                          preload="metadata"
                          className="w-full h-8"
                        />
                      </div>
                    ) : isVideoAttachment ? (
                      <video
                        src={displayMedia}
                        controls
                        muted
                        playsInline
                        className="w-full max-h-48 object-cover"
                      />
                    ) : (
                      <img
                        src={displayMedia}
                        alt="Facebook attachment"
                        className="w-full object-cover max-h-48"
                      />
                    )}
                  </div>
                )}

                {/* Engagements count */}
                <div className="flex items-center justify-between text-[10px] text-[#b0b3b8] pt-1 border-b border-white/10 pb-2">
                  <div className="flex items-center gap-1">
                    <span className="flex -space-x-1">
                      <span className="w-4 h-4 rounded-full bg-blue-600 flex items-center justify-center text-[8px]">
                        👍
                      </span>
                      <span className="w-4 h-4 rounded-full bg-red-600 flex items-center justify-center text-[8px]">
                        ❤️
                      </span>
                    </span>
                    <span className="ml-1">890</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span>52 comments</span>
                    <span>•</span>
                    <span>18 shares</span>
                  </div>
                </div>

                {/* Facebook Action Row */}
                <div className="grid grid-cols-3 text-center text-xs text-[#b0b3b8] font-medium pt-0.5">
                  <button className="py-1 hover:bg-white/5 rounded flex items-center justify-center gap-1">
                    <ThumbsUp className="w-3.5 h-3.5" />
                    <span>Like</span>
                  </button>
                  <button className="py-1 hover:bg-white/5 rounded flex items-center justify-center gap-1">
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Comment</span>
                  </button>
                  <button className="py-1 hover:bg-white/5 rounded flex items-center justify-center gap-1">
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Share</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Home Indicator Bar */}
          <div className="py-2 flex justify-center bg-black">
            <div className="w-28 h-1 bg-white/40 rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
};
