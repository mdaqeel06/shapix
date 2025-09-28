import { useState, useEffect } from "react";
import type { ChangeEvent } from "react";
import { Canvas, Rect } from "fabric";

type CropSettingsProps = {
  canvas: Canvas | null;
  refreshKey: number;
};

// Extend Rect so we can safely use `name`
interface FrameRect extends Rect {
  name?: string;
}

const CropSettings: React.FC<CropSettingsProps> = ({ canvas, refreshKey }) => {
  const [frames, setFrames] = useState<FrameRect[]>([]);
  const [selectedFrame, setSelectedFrame] = useState<FrameRect | null>(null);

  const updateFrames = () => {
    if (canvas) {
      const framesFromCanvas = canvas
        .getObjects("rect")
        .filter((obj): obj is FrameRect => {
          return typeof obj.name === "string" && obj.name.startsWith("Shapix");
        });

      setFrames(framesFromCanvas);

      if (framesFromCanvas.length > 0) {
        setSelectedFrame(framesFromCanvas[0]);
      }
    }
  };

  useEffect(() => {
    updateFrames();
  }, [canvas, refreshKey]);

  const handleFrameSelect = (e: ChangeEvent<HTMLSelectElement>) => {
    if (!canvas) return;
    const value = e.target.value;
    const selected = frames.find((frame) => frame.name === value) || null;

    setSelectedFrame(selected);

    if (selected) {
      canvas.setActiveObject(selected);
      canvas.renderAll();
    }
  };

  const handleImageDownload = () => {
    if (!canvas || !selectedFrame) return;

    // hide all frames
    frames.forEach((frame) => {
      frame.set("visible", false);
    });

    selectedFrame.set({
      strokeWidth: 0,
      visible: true,
    });

    const dataURL = canvas.toDataURL({
      left: selectedFrame.left ?? 0,
      top: selectedFrame.top ?? 0,
      width: (selectedFrame.width ?? 0) * (selectedFrame.scaleX ?? 1),
      height: (selectedFrame.height ?? 0) * (selectedFrame.scaleY ?? 1),
      format: "png",
    } as any);

    selectedFrame.set({
      strokeWidth: 1,
    });

    frames.forEach((frame) => {
      frame.set("visible", true);
    });

    canvas.renderAll();

    // trigger download
    const link = document.createElement("a");
    link.href = dataURL;
    link.download = `${selectedFrame.name || "Shapix"}.png`;
    link.click();
  };

  return (
    frames.length > 0 && (
      <>
        <select value={selectedFrame?.name || ""} onChange={handleFrameSelect}>
          {frames.map((frame, index) => (
            <option key={index} value={frame.name}>
              {frame.name}
            </option>
          ))}
        </select>
        <button onClick={handleImageDownload}>Crop &amp; Download</button>
      </>
    )
  );
};

export default CropSettings;
