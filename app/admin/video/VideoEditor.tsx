"use client";
import { useState } from "react";
import type { Video } from "@/lib/video";

// XMLHttpRequest so the owner can see upload progress on a phone.
function upload(url: string, file: File, progress: (p: number) => void) {
  return new Promise<void>((ok, no) => {
    const x = new XMLHttpRequest();
    x.open("PUT", url);
    x.setRequestHeader("Content-Type", file.type);
    x.upload.onprogress = (e) => e.lengthComputable && progress(Math.round((e.loaded / e.total) * 100));
    x.onload = () => (x.status < 300 ? ok() : no());
    x.onerror = () => no();
    x.send(file);
  });
}

export default function VideoEditor({ initial }: { initial: Video | null }) {
  const [video, setVideo] = useState(initial);
  const [title, setTitle] = useState(initial?.title ?? "See us at work");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");

  const call = async (init: RequestInit) => {
    const res = await fetch("/api/admin/video", init);
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.error ?? "Could not save. Please try again.");
    return data;
  };
  const post = (body: object) => call({ method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

  const run = async (work: () => Promise<Video | null>, done: string) => {
    setMessage("");
    setBusy("Saving…");
    try {
      setVideo(await work());
      setFile(null);
      setMessage(done);
    } catch (e) {
      setMessage(e instanceof Error && e.message ? e.message : "The upload stopped. Check your connection and try again.");
    }
    setBusy("");
  };

  const save = () => run(async () => {
    if (!file) return (await post({ title })).video;
    const { key, upload: url } = await post({ action: "start", type: file.type, size: file.size });
    await upload(url, file, (p) => setBusy(`Uploading ${p}%`));
    return (await post({ key, title })).video;
  }, "Saved. It is now on the home page.");

  return (
    <div className="dash-container">
      <div className="dash-header">
        <div><h1>Home page video</h1><p>Add one video. It shows on the home page under the main picture.</p></div>
        <div className="dash-actions">
          <a className="btn" href="/admin">Bookings</a>
          <a className="btn" href="/admin/team">Edit team</a>
          <a className="btn" href="/#video">View home page</a>
        </div>
      </div>
      {message && <p className="notice" role="status">{message}</p>}
      <form className="admin-card" onSubmit={(e) => { e.preventDefault(); save(); }}>
        {video && <video key={video.key} className="owner-video" src={`/api/video/file?v=${encodeURIComponent(video.key)}#t=0.1`} controls playsInline preload="metadata" />}
        <label className="form-group">
          <span className="label">{video ? "Replace the video" : "Choose your video"} (MP4 works best, up to 200 MB)</span>
          <input type="file" accept="video/mp4,video/quicktime,video/webm" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        </label>
        <label className="form-group">
          <span className="label">Heading above the video</span>
          <input className="input-field" maxLength={80} value={title} onChange={(e) => setTitle(e.target.value)} />
        </label>
        <div className="owner-actions">
          <button className="btn btn-primary" disabled={Boolean(busy) || (!file && !video)}>{busy || "Save"}</button>
          {video && <button type="button" className="btn" disabled={Boolean(busy)} onClick={() => window.confirm("Remove the video from the home page?") && run(async () => (await call({ method: "DELETE" })).video, "Video removed.")}>Remove video</button>}
        </div>
      </form>
    </div>
  );
}
