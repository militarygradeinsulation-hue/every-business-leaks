import { useState } from "react";
import { podcastEpisodes } from "@/site/podcast-episodes";

export function PodcastPlayer() {
  const [selection, setSelection] = useState<string>(podcastEpisodes[0].id);
  const [playing, setPlaying] = useState<string | null>(null);
  const episode = podcastEpisodes.find(item => item.id === selection);
  const playerUrl = playing === "uploads"
    ? "https://www.youtube-nocookie.com/embed/videoseries?list=UUy7MjvdzHf0xLnI06078NAA"
    : "https://www.youtube-nocookie.com/embed/" + playing;
  return <div className="podcast-player">
    <div className="podcast-player-controls">
      <label htmlFor="podcast-episode-select">Watch here</label>
      <select id="podcast-episode-select" value={selection} onChange={event => { setSelection(event.target.value); setPlaying(null); }}>
        {podcastEpisodes.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
        <option value="uploads">All channel uploads (includes new videos)</option>
      </select>
      <button type="button" onClick={() => setPlaying(selection)}>Load video</button>
    </div>
    {playing ? <iframe className="podcast-frame" title={episode?.title || "All channel uploads"} src={playerUrl} allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" /> :
      <button type="button" className="podcast-feature-preview" onClick={() => setPlaying(selection)} aria-label={"Load " + (episode?.title || "channel uploads")}>
        {episode && <img src={"https://i.ytimg.com/vi/" + episode.id + "/hqdefault.jpg"} loading="lazy" alt="" />}
        <span>▶ Play {episode ? "episode" : "channel uploads"}</span>
      </button>}
    <a href={episode ? "https://www.youtube.com/watch?v=" + episode.id : "https://www.youtube.com/@businessforensicarchitect/videos"} target="_blank" rel="noopener noreferrer">Open directly on YouTube ↗</a>
  </div>;
}
