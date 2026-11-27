// ==========================================================================
// KuniPoly Music Jukebox — Free Queue for YouTube & Spotify Links
// Supports pasting any YouTube URL (with auto-advance via YT IFrame API)
// or Spotify Track / Playlist / Album URL (via official Spotify Embed).
// ==========================================================================

let ytApiPromise = null;

function loadYouTubeApi() {
  if (ytApiPromise) return ytApiPromise;
  ytApiPromise = new Promise((resolve) => {
    if (window.YT && window.YT.Player) {
      resolve(window.YT);
      return;
    }
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prev === 'function') prev();
      resolve(window.YT);
    };
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(tag);
  });
  return ytApiPromise;
}

export function parseMusicUrl(rawUrl) {
  const input = String(rawUrl || '').trim();
  if (!input) return null;

  // 1. YouTube links (watch?v=, youtu.be/, shorts/, embed/, music.youtube.com)
  const ytMatch = input.match(
    /(?:youtube\.com\/(?:watch\?.*v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
  );
  if (ytMatch) {
    return {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      source: 'youtube',
      mediaId: ytMatch[1],
      url: `https://www.youtube.com/watch?v=${ytMatch[1]}`,
      title: `YouTube (${ytMatch[1]})`,
    };
  }

  // 2. Spotify links (track, playlist, album, episode)
  const spMatch = input.match(
    /open\.spotify\.com\/(?:intl-[a-z]+\/)?(track|playlist|album)\/([A-Za-z0-9]+)/
  );
  if (spMatch) {
    const kind = spMatch[1];
    const sid = spMatch[2];
    const kindLabel = kind === 'track' ? 'Lagu' : kind === 'playlist' ? 'Playlist' : 'Album';
    return {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      source: 'spotify',
      spotifyKind: kind,
      mediaId: sid,
      url: `https://open.spotify.com/${kind}/${sid}`,
      title: `Spotify ${kindLabel} (${sid.slice(0, 6)})`,
    };
  }

  return null;
}

export class MusicJukebox {
  constructor({ playerMountEl, onUpdate } = {}) {
    this.playerMountEl = playerMountEl;
    this.onUpdate = onUpdate || (() => {});
    this.queue = [];
    this.currentIndex = -1;
    this.ytPlayer = null;
    this.isPlaying = false;
  }

  getState() {
    return {
      queue: this.queue,
      currentIndex: this.currentIndex,
      currentTrack: this.queue[this.currentIndex] || null,
      isPlaying: this.isPlaying,
    };
  }

  async addUrl(rawUrl, customTitle = '') {
    const parsed = parseMusicUrl(rawUrl);
    if (!parsed) {
      throw new Error('Link tidak dikenali. Tempel link YouTube atau Spotify yang valid.');
    }
    if (customTitle) parsed.title = customTitle;

    this.queue.push(parsed);
    const addedIndex = this.queue.length - 1;
    this._notify();

    // Fetch human-friendly title asynchronously via noembed (no API key needed)
    if (!customTitle) {
      fetch(`https://noembed.com/embed?url=${encodeURIComponent(parsed.url)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data?.title) {
            parsed.title = data.title.slice(0, 48);
            this._notify();
          }
        })
        .catch(() => {});
    }

    // Auto-start if nothing is playing yet
    if (this.currentIndex === -1) {
      await this.playIndex(addedIndex);
    }

    return parsed;
  }

  removeAt(index) {
    if (index < 0 || index >= this.queue.length) return;
    const wasCurrent = index === this.currentIndex;
    this.queue.splice(index, 1);

    if (this.queue.length === 0) {
      this._clearEmbed();
      this.currentIndex = -1;
      this.isPlaying = false;
      this._notify();
      return;
    }

    if (wasCurrent) {
      const nextIdx = Math.min(index, this.queue.length - 1);
      this.playIndex(nextIdx);
    } else if (index < this.currentIndex) {
      this.currentIndex -= 1;
      this._notify();
    } else {
      this._notify();
    }
  }

  async playIndex(index) {
    if (index < 0 || index >= this.queue.length) return;
    this.currentIndex = index;
    const track = this.queue[index];
    this.isPlaying = true;
    this._notify();

    if (track.source === 'youtube') {
      await this._mountYouTube(track.mediaId);
    } else if (track.source === 'spotify') {
      this._mountSpotify(track.spotifyKind, track.mediaId);
    }
  }

  next() {
    if (this.queue.length === 0) return;
    const nextIdx = (this.currentIndex + 1) % this.queue.length;
    this.playIndex(nextIdx);
  }

  prev() {
    if (this.queue.length === 0) return;
    const prevIdx = (this.currentIndex - 1 + this.queue.length) % this.queue.length;
    this.playIndex(prevIdx);
  }

  togglePlayPause() {
    const track = this.queue[this.currentIndex];
    if (!track) {
      if (this.queue.length > 0) this.playIndex(0);
      return;
    }
    if (track.source === 'youtube' && this.ytPlayer) {
      const state = this.ytPlayer.getPlayerState?.();
      if (state === 1) {
        this.ytPlayer.pauseVideo();
        this.isPlaying = false;
      } else {
        this.ytPlayer.playVideo();
        this.isPlaying = true;
      }
      this._notify();
    }
  }

  _clearEmbed() {
    if (this.ytPlayer) {
      try { this.ytPlayer.destroy(); } catch (_) {}
      this.ytPlayer = null;
    }
    if (this.playerMountEl) {
      this.playerMountEl.innerHTML = '';
    }
  }

  async _mountYouTube(videoId) {
    this._clearEmbed();
    if (!this.playerMountEl) return;

    const div = document.createElement('div');
    div.id = 'yt-player-host';
    this.playerMountEl.appendChild(div);

    const YT = await loadYouTubeApi();
    this.ytPlayer = new YT.Player(div, {
      width: '100%',
      height: '152',
      videoId,
      playerVars: {
        autoplay: 1,
        rel: 0,
        modestbranding: 1,
      },
      events: {
        onStateChange: (ev) => {
          if (ev.data === YT.PlayerState.ENDED) {
            if (this.queue.length > 1) {
              this.next();
            } else {
              this.isPlaying = false;
              this._notify();
            }
          } else if (ev.data === YT.PlayerState.PLAYING) {
            this.isPlaying = true;
            this._notify();
          } else if (ev.data === YT.PlayerState.PAUSED) {
            this.isPlaying = false;
            this._notify();
          }
        },
      },
    });
  }

  _mountSpotify(kind, mediaId) {
    this._clearEmbed();
    if (!this.playerMountEl) return;
    const iframe = document.createElement('iframe');
    iframe.src = `https://open.spotify.com/embed/${kind}/${mediaId}?utm_source=generator&theme=0`;
    iframe.width = '100%';
    iframe.height = '152';
    iframe.style.border = '0';
    iframe.style.borderRadius = '12px';
    iframe.allow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
    iframe.loading = 'lazy';
    this.playerMountEl.appendChild(iframe);
  }

  _notify() {
    this.onUpdate(this.getState());
  }
}
