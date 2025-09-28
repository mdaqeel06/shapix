import { useState, useRef } from "react";
import type { ChangeEvent } from "react";
import ReactDOM from "react-dom";
import { Canvas, FabricImage } from "fabric";
import {
  Clapperboard,
  Play,
  Pause,
  Video as VideoIcon,
  Download,
} from "lucide-react";

type VideoProps = {
  canvas: Canvas | null;
  canvasRef: React.RefObject<HTMLCanvasElement>;
};

const Video: React.FC<VideoProps> = ({ canvas, canvasRef }) => {
  const [videoSrc, setVideoSrc] = useState<string | null>(null);
  const [fabricVideo, setFabricVideo] = useState<FabricImage | null>(null);
  const [recordingChunks, setRecordingChunks] = useState<Blob[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordingIntervalRef = useRef<NodeJS.Timer | null>(null);

  const handleVideoUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !canvas) return;

    setVideoSrc(null);
    const url = URL.createObjectURL(file);
    setVideoSrc(url);

    const videoElement = document.createElement("video");
    videoElement.src = url;
    videoElement.crossOrigin = "anonymous";

    videoElement.addEventListener("loadeddata", () => {
      const videoHeight = videoElement.videoHeight;
      const videoWidth = videoElement.videoWidth;
      videoElement.height = videoHeight;
      videoElement.width = videoWidth;

      const canvasHeight = canvas.height ?? 500;
      const canvasWidth = canvas.width ?? 500;

      const scale = Math.min(
        canvasHeight / videoHeight,
        canvasWidth / videoWidth
      );

      const fabricImage = new FabricImage(videoElement as any, {
        top: 0,
        left: 0,
        scaleX: scale,
        scaleY: scale,
      });
      setFabricVideo(fabricImage);
      canvas.add(fabricImage);
      canvas.renderAll();
    });

    videoElement.addEventListener("error", (err) =>
      console.error("Video load error:", err)
    );
    videoRef.current = videoElement;
  };

  const handlePlayPauseVideo = () => {
    if (!videoRef.current || !canvas || !fabricVideo) return;

    if (videoRef.current.paused) {
      videoRef.current.play();
      videoRef.current.addEventListener("timeupdate", () => {
        fabricVideo.setElement(videoRef.current as HTMLVideoElement);
        canvas.renderAll();
      });
      setIsPlaying(true);
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  const handleStopVideo = () => {
    if (!videoRef.current || !canvas) return;

    videoRef.current.pause();
    videoRef.current.currentTime = 0;
    setIsPlaying(false);
    canvas.renderAll();
  };

  const handleStartRecording = () => {
    if (!canvasRef.current) return;

    const stream = canvasRef.current.captureStream();
    mediaRecorderRef.current = new MediaRecorder(stream, {
      mimeType: "video/webm; codecs=vp9",
    });
    mediaRecorderRef.current.ondataavailable = handleDataAvailable;
    mediaRecorderRef.current.start();
    setIsRecording(true);

    canvas.getObjects().forEach((obj) => {
      obj.hasControls = false;
      obj.selectable = true;
    });
    canvas.renderAll();
    setRecordingTime(0);
    recordingIntervalRef.current = setInterval(() => {
      setRecordingTime((prev) => prev + 1);
    }, 1000);
  };

  const handleStopRecording = () => {
    mediaRecorderRef.current?.stop();
    setIsRecording(false);

    if (!canvas) return;
    canvas.getObjects().forEach((obj) => (obj.hasControls = true));
    canvas.renderAll();
    if (recordingIntervalRef.current)
      clearInterval(recordingIntervalRef.current);
  };

  const handleDataAvailable = (event: BlobEvent) => {
    if (event.data.size > 0)
      setRecordingChunks((prev) => [...prev, event.data]);
  };

  const handleVideoDownload = () => {
    if (!recordingChunks.length) return;

    const blob = new Blob(recordingChunks, { type: "video/webm" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.style.display = "none";
    a.href = url;
    a.download = "Shapix-Video.webm";
    document.body.appendChild(a);
    a.click();
    URL.revokeObjectURL(url);
    setRecordingChunks([]);
  };

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        style={{ display: "none" }}
        accept="video/mp4"
        onChange={handleVideoUpload}
      />
      <button onClick={() => fileInputRef.current?.click()}>
        <Clapperboard color="#FFF" />
      </button>

      {videoSrc &&
        ReactDOM.createPortal(
          <>
            <button onClick={handleStopVideo}>Stop</button>
            <button
              onClick={handlePlayPauseVideo}
              style={{
                background: !isPlaying ? "#7fff00" : undefined,
                color: !isPlaying ? "#000" : undefined,
              }}
            >
              {isPlaying ? (
                <>
                  <Pause color="#FFF" /> Pause
                </>
              ) : (
                <>
                  <Play color={isPlaying ? "#FFF" : "#000"} /> Play
                </>
              )}
            </button>

            <button
              onClick={isRecording ? handleStopRecording : handleStartRecording}
              style={{ background: isRecording ? "#f00" : undefined }}
            >
              <span>
                {new Date(recordingTime * 1000).toISOString().substr(11, 8)}
              </span>
              {isRecording ? (
                "End"
              ) : (
                <>
                  <VideoIcon color="#FFF" /> Record
                </>
              )}
            </button>

            <button
              onClick={handleVideoDownload}
              disabled={!recordingChunks.length}
              style={{
                background: recordingChunks.length ? "#17d6f8" : "#606060",
                color: recordingChunks.length ? "#000" : "#333",
              }}
            >
              <Download color={!recordingChunks.length ? "#333" : "#000"} />{" "}
              Download Video
            </button>
          </>,
          document.getElementById("video-control") as HTMLElement
        )}
    </>
  );
};

export default Video;
